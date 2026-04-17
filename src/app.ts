import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
import taskRoutes from "./routes/task.routes";
import issueRoutes from "./routes/issue.routes";
import kbRoutes from "./routes/kb.routes";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));
app.use((err: any, req: any, res: any, next: any) => {
    if (err instanceof Error) {
        return res.status(400).json({ error: err.message });
    }
    next();
});

app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/issues", issueRoutes);
app.use("/api/kb", kbRoutes);


app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});

/*
    các vấn đề tòn tại:
        - limit thời gian token
        - get date chưa được tối ưu
*/