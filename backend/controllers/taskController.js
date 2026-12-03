import mongoose from "mongoose";

import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

//Check project ownership
const findOwnedProject = async (projectId, ownerId) => {
  return Project.findOne({
    _id: projectId,
    owner: ownerId,
  });
};

const isProjectMember = async (project, userId) => {
  const isOwner = project.owner?.toString() === userId?.toString();

  const isMember = project.members.some(
    (member) => member.toString() === userId?.toString(),
  );

  return isOwner || isMember;
};

//Create project task
export const createTask = async (req, res) => {
  const { projectId } = req.params;

  const { title, description, assignedTo, status, priority, dueDate } =
    req.body;

  const ownerId = req?.user?.id;

  if (!isValidId(projectId) || !ownerId || !isValidId(ownerId)) {
    return res.status(400).json({
      success: false,
      message: "Valid projectId and ownerId are required",
    });
  }

  if (!title || !title.trim()) {
    return res.status(400).json({
      success: false,
      message: "Task title is required",
    });
  }

  const project = await findOwnedProject(projectId, ownerId);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  if (assignedTo) {
    if (!isValidId(assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignedTo ID",
      });
    }

    const userExists = await User.findById(assignedTo);

    if (!userExists || !isProjectMember(project, assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "Assigned user must be a project owner or member",
      });
    }
  }

  const task = await Task.create({
    title,
    description,
    project: projectId,
    createdBy: ownerId,
    assignedTo: assignedTo || null,
    status,
    priority,
    dueDate,
  });

  return res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: task,
  });
};

//Get all task from project
export const getProjectAllTasks = async (req, res) => {
  const { projectId } = req.params;
  const ownerId = req?.user?.id;

  if (!isValidId(projectId) || !ownerId || !isValidId(ownerId)) {
    return res.status(400).json({
      success: false,
      message: "Valid projectId and ownerId are required",
    });
  }

  const project = findOwnedProject(projectId, ownerId);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found",
    });
  }

  const tasks = await Task.find({ project: projectId })
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });

  return res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks,
  });
};

//Get one task from project
export const getTaskById = async (req, res) => {
  const { id } = req.params;
  const ownerId = req?.user?.id;

  if (!isValidId(id) || !ownerId || !isValidId(ownerId)) {
    return res.status(400).json({
      success: false,
      message: "Valid task ID and ownerId are required",
    });
  }

  const task = await Task.findById(id)
    .populate("project")
    .populate("assignedTo", "name email")
    .populate("createdBy", "name email");

  if (!task || task.project.owner.toString() !== ownerId) {
    return res.status(404).json({
      success: false,
      message: "Task not found",
    });
  }

  return res.status(200).json({
    success: true,
    data: task,
  });
};

///Update task by Id
export const updateTaskById = async (req, res) => {
  const { id } = req.params;
  const { title, description, assignedTo, status, priority, dueDate } =
    req.body;
  const ownerId = req?.user?.id;

  if (!isValidId(id) || !ownerId || !isValidId(ownerId)) {
    return res.status(400).json({
      success: false,
      message: "Valid task ID and ownerId are required",
    });
  }

  const task = await Task.findById(id).populate("project");

  if (!task || task.project.owner.toString() !== ownerId) {
    return res.status(404).json({
      success: false,
      message: "Task not found",
    });
  }

  const updates = {};

  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (status !== undefined) updates.status = status;
  if (priority !== undefined) updates.priority = priority;
  if (dueDate !== undefined) updates.dueDate = dueDate;

  if (assignedTo !== undefined) {
    if (assignedTo === null || assignedTo === "") {
      updates.assignedTo = null;
    } else {
      if (!isValidId(assignedTo)) {
        return res.status(400).json({
          success: false,
          message: "Invalid assignedTo ID",
        });
      }

      const userExists = await User.findById(assignedTo);

      if (!userExists || !isProjectMember(task.project, assignedTo)) {
        return res.status(400).json({
          success: false,
          message: "Assigned user must be a project owner or member",
        });
      }
      updates.assignedTo = assignedTo;
    }
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Please provide at least one field to update",
    });
  }

  Object.assign(task, updates);
  await task.save();

  return res.status(200).json({
    success: true,
    message: "Task updated successfully",
    data: task,
  });
};

//Delete task by Id
export const deleteTaskById = async (req, res) => {
  const { id } = req.params;
  const ownerId = req?.user?.id;

  if (!isValidId(id) || !ownerId || !isValidId(ownerId)) {
    return res.status(400).json({
      success: false,
      message: "Valid task ID and ownerId are required",
    });
  }

  const task = await Task.findById(id).populate("project");

  if (!task || task.project.owner.toString() !== ownerId) {
    return res.status(404).json({
      success: false,
      message: "Task not found",
    });
  }

  await task.deleteOne();

  return res.status(200).json({
    success: true,
    message: "Task deleted successfully",
  });
};
