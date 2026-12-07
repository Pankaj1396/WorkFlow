import Notification from "../models/Notification.js";

const createNotification = async ({
  recipient,
  sender = null,
  type,
  title,
  message,
  project = null,
  task = null,
  io = null,
}) => {
  try {
    if (!recipient || recipient.toString() === sender?.toString()) {
      return null;
    }

    const notification = await Notification.create({
      recipient,
      sender,
      type,
      title,
      message,
      project,
      task,
    });

    // Send real-time notification to the recipient
    if (io) {
      io.to(`user:${recipient.toString()}`).emit(
        "notification:new",
        notification,
      );
    }

    return notification;
  } catch (error) {
    // Notification failure must not break the main operation
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

export default createNotification;
