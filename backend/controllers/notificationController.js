import mongoose from "mongoose";
import Notification from "../models/Notification.js";

// Get logged-in user's notifications
export const getNotifications = async (req, res) => {
  const notifications = await Notification.find({
    recipient: req?.user?.id,
  })
    .populate("sender", "name profileImage")
    .populate("project", "name")
    .populate("task", "title")
    .sort({ createdAt: -1 })
    .limit(50);

  const unreadCount = await Notification.countDocuments({
    recipient: req.user.id,
    isRead: false,
  });

  return res.status(200).json({
    success: true,
    count: notifications.length,
    unreadCount,
    data: notifications,
  });
};

//Mark one notification as read
export const markNotificationRead = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid notification ID.",
    });
  }

  const notification = await Notification.findOneAndUpdate(
    {
      _id: id,
      recipient: req.user.id,
    },
    { isRead: true },
    { new: true },
  );

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: "Notification not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Notification marked as read.",
    data: notification,
  });
};

// Mark all notifications as read
export const markAllNotificationsRead = async (req, res) => {
  await Notification.updateMany(
    {
      recipient: req.user.id,
      isRead: false,
    },
    { isRead: true },
  );

  return res.status(200).json({
    success: true,
    message: "All notifications marked as read.",
  });
};

//Delete one notification
export const deleteNotification = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid notification ID.",
    });
  }

  const notification = await Notification.findOneAndDelete({
    _id: id,
    recipient: req.user.id,
  });

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: "Notification not found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Notification deleted successfully.",
  });
};
