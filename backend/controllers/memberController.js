import mongoose from "mongoose";
import Project from "../models/Project.js";
import User from "../models/User.js";
const Task = (await import("../models/Task.js")).default;
import createNotification from "../utils/createNotification.js";

// Get project and verify that the logged-in user owns it
const findOwnedProject = async (projectId, ownerId) => {
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return null;
  }

  return Project.findOne({
    _id: projectId,
    owner: ownerId,
  });
};

// GET: List project members
export const getProjectMembers = async (req, res) => {
  try {
    const project = await findOwnedProject(req.params.projectId, req.user.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not the owner.",
      });
    }

    const members = await User.find({
      _id: { $in: project.members },
    }).select("_id name email profileImage");

    return res.status(200).json({
      success: true,
      count: members.length,
      data: members,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch project members.",
    });
  }
};

// POST: Add a member using their registered email
export const addProjectMember = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Email is required.",
      });
    }

    const project = await findOwnedProject(req.params.projectId, req.user.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not the owner.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const member = await User.findOne({
      email: normalizedEmail,
    }).select("_id name email profileImage");

    if (!member) {
      return res.status(404).json({
        success: false,
        message: "No WorkFlow user found with this email.",
      });
    }

    // A project owner is already part of their project
    if (member._id.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You are already the project owner.",
      });
    }

    const alreadyMember = project.members.some(
      (id) => id.toString() === member._id.toString(),
    );

    if (alreadyMember) {
      return res.status(409).json({
        success: false,
        message: "This user is already a project member.",
      });
    }

    project.members.push(member._id);
    await project.save();

    await createNotification({
      recipient: member._id,
      sender: req.user.id,
      type: "project_added",
      title: "Added to a project",
      message: `You were added to ${project.name}.`,
      project: project._id,
    });

    return res.status(200).json({
      success: true,
      message: "Team member added successfully.",
      data: member,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to add team member.",
    });
  }
};

// DELETE: Remove a member from a project
export const removeProjectMember = async (req, res) => {
  try {
    const { memberId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid member ID.",
      });
    }

    const project = await findOwnedProject(req.params.projectId, req.user.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found or you are not the owner.",
      });
    }

    const isMember = project.members.some((id) => id.toString() === memberId);

    if (!isMember) {
      return res.status(404).json({
        success: false,
        message: "Team member not found in this project.",
      });
    }

    project.members = project.members.filter(
      (id) => id.toString() !== memberId,
    );

    await project.save();

    // Unassign this user from tasks in this project
    // so tasks do not retain an invalid project assignment.
    // const Task = (await import("../models/Task.js")).default;

    await Task.updateMany(
      {
        project: project._id,
        assignedTo: memberId,
      },
      {
        $set: { assignedTo: null },
      },
    );

    return res.status(200).json({
      success: true,
      message: "Team member removed successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to remove team member.",
    });
  }
};
