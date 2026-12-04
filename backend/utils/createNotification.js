import Notification from "../models/Notification.js";

const createNotification = async ({
  recipient,
  sender = null,
  type,
  title,
  message,
  project = null,
  task = null,
}) => {
  try {
    if (!recipient || recipient.toString() === sender?.toString()) {
      return null;
    }

    return await Notification.create({
      recipient,
      sender,
      type,
      title,
      message,
      project,
      task,
    });
  } catch (error) {
    // Notification failure must not break the main operation
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

export default createNotification;
