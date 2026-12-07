import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const socketAuth = async (socket, next) => {
  try {
    // Get token from Socket.IO handshake
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Not authorized. Please log in."));
    }

    // Verify JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Find authenticated user
    const user = await User.findById(decoded.id).select("_id name email");

    if (!user) {
      return next(new Error("User no longer exists."));
    }

    // Attach user to socket
    socket.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };

    next();
  } catch (error) {
    next(new Error("Invalid or expired authentication token."));
  }
};
