import { Router } from "express";
import { authMiddleware } from "../middleware/auth.middleware";
import { createKB, deleteKB, searchKB, updateKB } from "../controllers/kb.controller";

const router = Router();

router.post("/", authMiddleware, createKB);
router.get("/search", authMiddleware, searchKB);
router.put("/:id", authMiddleware, updateKB);
router.delete("/:id", authMiddleware, deleteKB);

export default router;
