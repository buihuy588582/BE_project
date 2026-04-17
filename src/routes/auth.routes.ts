import { Router } from "express";
import { register, login } from "../controllers/auth.controller";
import { authMiddleware, requireRole } from "../middleware/auth.middleware";

const router = Router();

router.post("/register", register);
router.post("/login", login);

router.get("/profile", authMiddleware, (req, res) => {
    res.json({ user: (req as any).user });
});

router.get("/admin", authMiddleware, requireRole("admin"), (req, res) => {
    res.json({ message: "Admin only" });
});

export default router;