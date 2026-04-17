import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import {
    createIssue,
    updateIssue,
    getIssuesByDate,
    statsByDay,
    statsByWeek,
    statsByMonth,
    statsByModule,
    uploadMultipleAttachments,
    getIssueDetail,
    getAllIssues,
    deleteIssue
} from "../controllers/issue.controller";
import { upload } from "../config/upload";

const router = Router();

router.post("/", authMiddleware, createIssue);
router.put("/:id", authMiddleware, updateIssue);
router.patch("/:id", authMiddleware, updateIssue);
router.get("/", authMiddleware, getIssuesByDate);
router.get("/all", authMiddleware, getAllIssues);
router.get("/:id", authMiddleware, getIssueDetail);
router.delete("/:id", authMiddleware, deleteIssue);
router.post(
    "/:issueId/upload",
    authMiddleware,
    upload.array("files", 5), //upload tối đa 5 ảnh
    uploadMultipleAttachments
);

// stats
router.get("/stats/day", authMiddleware, statsByDay);
router.get("/stats/week", authMiddleware, statsByWeek);
router.get("/stats/month", authMiddleware, statsByMonth);
router.get("/stats/module", authMiddleware, statsByModule);

export default router;