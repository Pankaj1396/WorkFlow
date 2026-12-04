import mongoose from "mongoose";
import Comment from "../models/Comment.js";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import createNotification from "../utils/createNotification.js";

// Check whether the logged-in user can access this project
const findAccessibleProject = async (projectId, userId) => {
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    return null;
  }

  return Project.findOne({
    _id: projectId,
    $or: [{ owner: userId }, { members: userId }],
  });
};

// Fetch comments for a task
export const getTaskComments = async (req, res) => {
  const { taskId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID.",
    });
  }

  const task = await Task.findById(taskId);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: "Task not found.",
    });
  }

  const project = await findAccessibleProject(task.project, req.user.id);

  if (!project) {
    return res.status(403).json({
      success: false,
      message: "You do not have access to this project.",
    });
  }

  const comments = await Comment.find({ task: taskId })
    .populate("user", "name email profileImage")
    .sort({ createdAt: 1 });

  return res.status(200).json({
    success: true,
    count: comments.length,
    data: comments,
  });
};

//Add a comment to a task
export const addTaskComment = async (req, res) => {
  const { taskId } = req.params;
  const { text } = req.body;

  if (!mongoose.Types.ObjectId.isValid(taskId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID.",
    });
  }

  if (!text || !text.trim()) {
    return res.status(400).json({
      success: false,
      message: "Comment cannot be empty.",
    });
  }

  if (text.trim().length > 2000) {
    return res.status(400).json({
      success: false,
      message: "Comment cannot exceed 2000 characters.",
    });
  }

  const task = await Task.findById(taskId);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: "Task not found.",
    });
  }

  const project = await findAccessibleProject(task.project, req.user.id);

  if (!project) {
    return res.status(403).json({
      success: false,
      message: "You do not have access to this project.",
    });
  }

  const comment = await Comment.create({
    task: task._id,
    project: project._id,
    user: req.user.id,
    text: text.trim(),
  });

  const recipients = [task.createdBy?.toString(), task.assignedTo?.toString()];

  const uniqueRecipients = [...new Set(recipients.filter(Boolean))];

  await Promise.all(
    uniqueRecipients.map((recipient) =>
      createNotification({
        recipient,
        sender: req.user.id,
        type: "new_comment",
        title: "New task comment",
        message: `A new comment was added to "${task.title}".`,
        project: project._id,
        task: task._id,
      }),
    ),
  );

  await comment.populate("user", "name email profileImage");

  return res.status(201).json({
    success: true,
    message: "Comment added successfully.",
    data: comment,
  });
};

//Delete a comment
export const deleteComment = async (req, res) => {
  const { commentId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(commentId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid comment ID.",
    });
  }

  const comment = await Comment.findById(commentId);

  if (!comment) {
    return res.status(404).json({
      success: false,
      message: "Comment not found.",
    });
  }

  const project = await Project.findById(comment.project);

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found.",
    });
  }

  const isOwner = project.owner.toString() === req.user.id;

  const isCommentAuthor = comment.user.toString() === req.user.id;

  if (!isOwner && !isCommentAuthor) {
    return res.status(403).json({
      success: false,
      message: "You are not allowed to delete this comment.",
    });
  }

  await comment.deleteOne();

  return res.status(200).json({
    success: true,
    message: "Comment deleted successfully.",
  });
};
