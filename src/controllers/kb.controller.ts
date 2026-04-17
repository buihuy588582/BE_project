import { pool } from "../config/db";
import { AuthRequest } from "../types/express";
import { Request, Response } from "express";

export const createKB = async (req: AuthRequest, res: Response) => {
    try {
        const { title, error, solution, tags } = req.body;

        const result = await pool.query(
            `INSERT INTO knowledge_base (user_id, title, error, solution, tags)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [req.user!.id, title, error, solution, tags || []]
        );

        res.status(201).json(result.rows[0]);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};


export const searchKB = async (req: AuthRequest, res: Response) => {
    try {
        const { q } = req.query;

        const result = await pool.query(
            `SELECT *
             FROM knowledge_base
             WHERE
                title ILIKE $1 OR
                error ILIKE $1 OR
                solution ILIKE $1 OR
                EXISTS (
                    SELECT 1 FROM unnest(tags) tag
                    WHERE tag ILIKE $1
                )
             ORDER BY updated_at DESC`,
            [`%${q}%`]
       
        );

        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};


export const updateKB = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const fields = [];
        const values = [];
        let index = 1;

        for (const key of ["title", "error", "solution", "tags"]) {
            if (req.body[key] !== undefined) {
                fields.push(`${key} = $${index++}`);
                values.push(req.body[key]);
            }
        }

        if (fields.length === 0) {
            return res.status(400).json({ error: "No fields to update" });
        }

        values.push(id, req.user!.id);

        const result = await pool.query(
            `UPDATE knowledge_base
             SET ${fields.join(", ")},
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $${index++} AND user_id = $${index}
             RETURNING *`,
            values
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Not found" });
        }

        res.json(result.rows[0]);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};


export const deleteKB = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM knowledge_base
             WHERE id = $1 AND user_id = $2
             RETURNING *`,
            [id, req.user!.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Not found" });
        }

        res.json({ message: "Deleted successfully" });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};