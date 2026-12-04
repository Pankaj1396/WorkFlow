import mongoose from "mongoose";
import Project from "../models/Project.js";
import User from "../models/User.js";
import Task from "../models/Task.js";

//Create New Project
export const createProject = async (req, res) => {
  const { name, description } = req.body;
  const ownerId = req?.user?.id;

  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Project name is required",
    });
  }

  if (!mongoose.Types.ObjectId.isValid(ownerId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid owner ID",
    });
  }

  const userExists = await User.findById(ownerId);

  if (!userExists) {
    return res.status(404).json({
      success: false,
      message: "Project owner not found",
    });
  }

  const project = await Project.create({
    name,
    description,
    owner: ownerId,
  });

  res.status(201).json({
    success: true,
    message: "Project created successfully",
    data: project,
  });
};

//Get All Projects
export const getAllProjects = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 50),
    );
    const skip = (page - 1) * limit;

    const { search = "", status = "" } = req.query;

    const filter = {
      $or: [{ owner: ownerId }, { members: ownerId }],
    };

    if (search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    if (status && ["active", "completed", "archived"].includes(status)) {
      filter.status = status;
    }

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate("owner", "name email")
        .populate("members", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Project.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: projects,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects.",
    });
  }
};

//Get Single Project
export const getProjectById = async (req, res) => {
  const { id } = req.params;
  const ownerId = req?.user?.id;
  if (
    !mongoose.Types.ObjectId.isValid(id) ||
    !ownerId ||
    !mongoose.Types.ObjectId.isValid(ownerId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid project ID and ownerId are required",
    });
  }

  const project = await Project.findOne({
    _id: id,
    $or: [{ owner: ownerId }, { members: ownerId }],
  })
    .populate("owner", "name email")
    .populate("members", "name email");

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  res.status(200).json({
    success: true,
    data: project,
  });
};

// Update Project By Id
export const updateProject = async (req, res) => {
  const { id } = req.params;
  const { name, description, status } = req.body;
  const ownerId = req?.user?.id;

  if (
    !mongoose.Types.ObjectId.isValid(id) ||
    !ownerId ||
    !mongoose.Types.ObjectId.isValid(ownerId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid project ID and ownerId are required",
    });
  }

  const updates = {};

  if (name !== undefined) updates.name = name;
  if (description !== undefined) updates.description = description;
  if (status !== undefined) updates.status = status;

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Please provide at least one field to update",
    });
  }

  const project = await Project.findOneAndUpdate(
    { _id: id, owner: ownerId },
    { $set: updates },
    { new: true, runValidators: true },
  );

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  res.status(200).json({
    success: true,
    message: "Project updated successfully",
    data: project,
  });
};

// Delete Project By Id
export const deleteProject = async (req, res) => {
  const { id } = req.params;
  const ownerId = req?.user?.id;

  if (
    !mongoose.Types.ObjectId.isValid(id) ||
    !ownerId ||
    !mongoose.Types.ObjectId.isValid(ownerId)
  ) {
    return res.status(400).json({
      success: false,
      message: "Valid project ID and ownerId are required",
    });
  }

  const project = await Project.findOneAndDelete({
    _id: id,
    owner: ownerId,
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  await Task.deleteMany({ project: project._id });

  res.status(200).json({
    success: true,
    message: "Project deleted successfully",
  });
};
