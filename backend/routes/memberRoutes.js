import express from "express";
import {
  getProjectMembers,
  addProjectMember,
  removeProjectMember,
} from "../controllers/memberController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/:projectId/members", getProjectMembers);
router.post("/:projectId/members", addProjectMember);
router.delete("/:projectId/members/:memberId", removeProjectMember);

export default router;
