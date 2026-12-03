import express from "express";

import {
  getTaskById,
  updateTaskById,
  deleteTaskById,
} from "../controllers/taskController.js";

const router = express.Router();

router.get("/:id", getTaskById);
router.put("/:id", updateTaskById);
router.delete("/:id", deleteTaskById);

export default router;
