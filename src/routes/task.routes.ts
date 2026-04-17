import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import {
    createTask,
    deleteTask,
    getAllTasks,
    getTasksByDate,
    updateTask,
    updateTaskStatus,
} from "../controllers/task.controller";

const router = Router();

router.post("/", authMiddleware, createTask);
router.get("/all", authMiddleware, getAllTasks);
router.get("/", authMiddleware, getTasksByDate);
router.put("/:id", authMiddleware, updateTask);          // edit
router.put("/:id/status", authMiddleware, updateTaskStatus);
router.delete("/:id", authMiddleware, deleteTask);       // delete

export default router;