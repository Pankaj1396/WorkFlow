import mongoose from "mongoose";
import Project from "../models/Project.js";

const getProjectRoom = (projectId) => `project:${projectId}`;

export const registerSocketHandlers = (io) => {
  io.on("connection", (socket) => {
    const userId = socket.user.id;

    // Join a private room for this user.
    // Useful later for personal notifications and forced room removal.
    socket.join(`user:${userId}`);

    console.log(`Socket connected: ${socket.user.name}`);

    // Join a project room
    socket.on("project:join", async (data, callback) => {
      try {
        const projectId = data?.projectId;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
          return callback?.({
            success: false,
            message: "Invalid project ID.",
          });
        }

        // Verify that the user owns or belongs to this project
        const project = await Project.findOne({
          _id: projectId,
          $or: [{ owner: userId }, { members: userId }],
        }).select("_id");

        if (!project) {
          return callback?.({
            success: false,
            message: "You are not authorized to join this project.",
          });
        }

        // Join the authorized project room
        const room = getProjectRoom(projectId);

        await socket.join(room);

        console.log(`${socket.user.name} joined ${room}`);

        return callback?.({
          success: true,
          message: "Joined project room successfully.",
          projectId,
        });
      } catch (error) {
        console.error("Project room join error:", error);

        return callback?.({
          success: false,
          message: "Failed to join project room.",
        });
      }
    });

    // Leave a project room
    socket.on("project:leave", async (data, callback) => {
      try {
        const projectId = data?.projectId;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
          return callback?.({
            success: false,
            message: "Invalid project ID.",
          });
        }

        const room = getProjectRoom(projectId);

        await socket.leave(room);

        console.log(`${socket.user.name} left ${room}`);

        return callback?.({
          success: true,
          message: "Left project room successfully.",
        });
      } catch (error) {
        console.error("Project room leave error:", error);

        return callback?.({
          success: false,
          message: "Failed to leave project room.",
        });
      }
    });

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.user.name}`);
    });
  });
};
