import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  let token;

  // Read token from Authorization header
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Not authorized. Please log in.",
    });
  }

  // Verify token signature and expiration
  const decoded = jwt.verify(token, process.env.JWT_SECRET);

  // Find user associated with token
  const user = await User.findById(decoded.id).select("_id name email");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "User no longer exists",
    });
  }

  // Attach authenticated user to request
  req.user = {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };

  next();
};
