import express from "express";
import {
  getTaskComments,
  addTaskComment,
  deleteComment,
} from "../controllers/commentController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/tasks/:taskId/comments", getTaskComments);
router.post("/tasks/:taskId/comments", addTaskComment);
router.delete("/comments/:commentId", deleteComment);

export default router;
