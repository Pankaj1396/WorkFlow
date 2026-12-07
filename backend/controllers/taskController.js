import mongoose from "mongoose";

import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import createNotification from "../utils/createNotification.js";

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// Check whether the user owns or belongs to a project
const findOwnedProject = async (projectId, userId) => {
  return Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }],
  });
};

// Check project membership
const isProjectMember = (project, userId) => {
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

  if (task.assignedTo) {
    await createNotification({
      recipient: task.assignedTo,
      sender: req.user.id,
      type: "task_assigned",
      title: "New task assigned",
      message: `You were assigned to "${task.title}".`,
      project: task.project,
      task: task._id,
      io: req.app.get("io"),
    });
  }

  const io = req.app.get("io");

  io.to(`project:${projectId}`).emit("task:created", {
    projectId,
    taskId: task._id.toString(),
  });

  return res.status(201).json({
    success: true,
    message: "Task created successfully",
    data: task,
  });
};

//Get all task from project
export const getProjectAllTasks = async (req, res) => {
  try {
    const { projectId } = req.params;
    const ownerId = req.user.id;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID.",
      });
    }

    const project = await Project.findOne({
      _id: projectId,
      $or: [{ owner: ownerId }, { members: ownerId }],
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 50),
    );
    const skip = (page - 1) * limit;

    const { search = "", status = "", priority = "" } = req.query;

    const filter = { project: projectId };

    if (search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    if (status && ["todo", "in-progress", "completed"].includes(status)) {
      filter.status = status;
    }

    if (priority && ["low", "medium", "high"].includes(priority)) {
      filter.priority = priority;
    }

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Task.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: tasks,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get project tasks error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch project tasks.",
    });
  }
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

  if (!task || !task.project) {
    return res.status(404).json({
      success: false,
      message: "Task not found.",
    });
  }

  if (!isProjectMember(task.project, ownerId)) {
    return res.status(403).json({
      success: false,
      message: "Not authorized to access this task.",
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

  if (!task || !task.project || !isProjectMember(task.project, ownerId)) {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to update this task.",
    });
  }

  const previousStatus = task.status;
  const previousAssignee = task.assignedTo?.toString() || null;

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

  const currentAssignee = task.assignedTo?.toString() || null;

  // Notify the newly assigned user
  if (currentAssignee && currentAssignee !== previousAssignee) {
    await createNotification({
      recipient: currentAssignee,
      sender: req.user.id,
      type: "task_assigned",
      title: "New task assigned",
      message: `You were assigned to "${task.title}".`,
      project: task.project,
      task: task._id,
      io: req.app.get("io"),
    });
  }

  // Notify task creator and current assignee about status changes
  if (previousStatus !== task.status) {
    const recipients = [task.createdBy?.toString(), currentAssignee].filter(
      Boolean,
    );

    const uniqueRecipients = [...new Set(recipients)];

    await Promise.all(
      uniqueRecipients.map((recipient) =>
        createNotification({
          recipient,
          sender: req.user.id,
          type: "task_status_changed",
          title: "Task status updated",
          message: `"${task.title}" status changed to ${task.status}.`,
          project: task.project,
          task: task._id,
          io: req.app.get("io"),
        }),
      ),
    );
  }

  const io = req.app.get("io");

  io.to(`project:${task.project._id}`).emit("task:updated", {
    projectId: task.project._id.toString(),
    taskId: task._id.toString(),
  });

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

  if (!task || !task.project || !isProjectMember(task.project, ownerId)) {
    return res.status(403).json({
      success: false,
      message: "You are not authorized to update this task.",
    });
  }

  await task.deleteOne();

  const io = req.app.get("io");

  io.to(`project:${task.project._id}`).emit("task:deleted", {
    projectId: task.project._id.toString(),
    taskId: task._id.toString(),
  });

  return res.status(200).json({
    success: true,
    message: "Task deleted successfully",
  });
};
