import { Response } from "express";
import { pool } from "../config/db";
import { AuthRequest } from "../types/express";

// CREATE TASK
export const createTask = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description, task_date, priority } = req.body;

        const result = await pool.query(
            `INSERT INTO tasks (user_id, title, description, task_date, priority)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
            [req.user!.id, title, description, task_date, priority]
        );

        res.json(result.rows[0]);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const getAllTasks = async (req: AuthRequest, res: Response) => {
    try {
        const result = await pool.query(
            `SELECT 
                t.*,
                u.name AS user_name
            FROM tasks t
                JOIN users u ON t.user_id = u.id
            ORDER BY t.created_at DESC`,
        );
        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

// GET TASK BY DAY
export const getTasksByDate = async (req: AuthRequest, res: Response) => {
    try {
        const { date } = req.query;

        const result = await pool.query(
            `SELECT * FROM tasks
       WHERE user_id = $1 AND task_date = $2
       ORDER BY created_at DESC`,
            [req.user!.id, date]
        );
        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const updateTask = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { title, description, priority } = req.body;

        const result = await pool.query(
            `UPDATE tasks
             SET title = COALESCE($1, title),
                 description = COALESCE($2, description),
                 priority = COALESCE($3, priority),
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $4 AND user_id = $5
             RETURNING *`,
            [
                title ?? null,
                description ?? null,
                priority ?? null,
                id,
                req.user!.id
            ]
        );
        

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Task not found" });
        }

        res.json(result.rows[0]);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

// UPDATE STATUS
export const updateTaskStatus = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const result = await pool.query(
            `UPDATE tasks
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2 AND user_id = $3
       RETURNING *`,
            [status, id, req.user!.id]
        );

        res.json(result.rows[0]);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

//DELETE
export const deleteTask = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM tasks
         WHERE id = $1 AND user_id = $2
         RETURNING *`,
            [id, req.user!.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Task not found" });
        }

        res.json({ message: "Deleted successfully" });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};
