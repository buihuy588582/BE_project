import { pool } from "../config/db";
import { AuthRequest } from "../types/express";
import { Request, Response } from "express";

export const createIssue = async (req: AuthRequest, res: Response) => {
    try {
        const { title, description, module, severity, task_id } = req.body;

        const result = await pool.query(
            `INSERT INTO issues (user_id, task_id, title, description, module, severity)
         VALUES ($1,$2,$3,$4,$5,$6)
         RETURNING *`,
            [req.user!.id, task_id, title, description, module, severity]
        );

        res.json(result.rows[0]);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};
export const deleteIssue = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `DELETE FROM issues WHERE id = $1 AND user_id = $2 RETURNING *`,
            [id, req.user!.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Issue not found" });
        }

        res.json({ message: "Deleted successfully" });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};


export const uploadMultipleAttachments = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const { issueId } = req.params;

        const files = req.files as Express.Multer.File[];

        if (!files || files.length === 0) {
            return res.status(400).json({ error: "No files uploaded" });
        }

        const results = [];

        for (const file of files) {
            const result = await pool.query(
                `INSERT INTO attachments (issue_id, file_name, file_path, file_type)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
                [issueId, file.originalname, file.path, file.mimetype]
            );

            results.push(result.rows[0]);
        }

        res.json(results);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const updateIssue = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { title, description, module, severity, status, root_cause, solution } = req.body;

        const result = await pool.query(
            `UPDATE issues
         SET title = COALESCE($1, title),
             description = COALESCE($2, description),
             module = COALESCE($3, module),
             severity = COALESCE($4, severity),
             status = COALESCE($5, status),
             root_cause = COALESCE($6, root_cause),
             solution = COALESCE($7, solution),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $8 AND user_id = $9
         RETURNING *`,
            [
                title ?? null,
                description ?? null,
                module ?? null,
                severity ?? null, 
                status ?? null,
                root_cause ?? null, 
                solution ?? null, 
                id, 
                req.user!.id
            ]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "Issue not found" });
        }

        res.json(result.rows[0]);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};


export const getAllIssues = async (req: AuthRequest, res: Response) => {
    try {
        const result = await pool.query(
            `SELECT 
            i.*,
            COALESCE(
              json_agg(
                json_build_object(
                  'id', a.id,
                  'file_path', a.file_path,
                  'file_name', a.file_name
                )
              ) FILTER (WHERE a.id IS NOT NULL),
              '[]'
            ) AS attachments
          FROM issues i
          LEFT JOIN attachments a ON i.id = a.issue_id
          GROUP BY i.id
          ORDER BY i.created_at DESC
        `,
        );
        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const getAttachments = async (req: AuthRequest, res: Response) => {
    const { issueId } = req.params;

    const result = await pool.query(
        `SELECT * FROM attachments WHERE issue_id = $1`,
        [issueId]
    );

    res.json(result.rows);
};


export const getIssuesByDate = async (req: AuthRequest, res: Response) => {
    try {
        const { date } = req.query;

        const result = await pool.query(
            `SELECT * FROM issues
         WHERE user_id = $1
         AND DATE(created_at) = $2`,
            [req.user!.id, date]
        );

        res.json(result.rows);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const getIssueDetail = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;

        // 1. Lấy issue
        const issueResult = await pool.query(
            `SELECT * FROM issues WHERE id = $1`,
            [id]
        );

        if (issueResult.rows.length === 0) {
            return res.status(404).json({ error: "Issue not found" });
        }

        // 2. Lấy attachments
        const attachResult = await pool.query(
            `SELECT * FROM attachments WHERE issue_id = $1`,
            [id]
        );

        // 3. Map URL
        const attachments = attachResult.rows.map((file) => ({
            ...file,
            url: `http://localhost:3000/${file.file_path}`
        }));

        res.json({
            ...issueResult.rows[0],
            attachments
        });

    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};


//statistical - thống kê
export const statsByDay = async (req: AuthRequest, res: Response) => {
    const result = await pool.query(
        `SELECT DATE(created_at) as day, COUNT(*) as total
       FROM issues
       WHERE user_id = $1
       GROUP BY day
       ORDER BY day DESC`,
        [req.user!.id]
    );

    res.json(result.rows);
};

export const statsByWeek = async (req: AuthRequest, res: Response) => {
    const result = await pool.query(
        `SELECT DATE_TRUNC('week', created_at) as week,
              COUNT(*) as total
       FROM issues
       WHERE user_id = $1
       GROUP BY week
       ORDER BY week DESC`,
        [req.user!.id]
    );

    res.json(result.rows);
};

export const statsByMonth = async (req: AuthRequest, res: Response) => {
    const result = await pool.query(
        `SELECT DATE_TRUNC('month', created_at) as month,
              COUNT(*) as total
       FROM issues
       WHERE user_id = $1
       GROUP BY month
       ORDER BY month DESC`,
        [req.user!.id]
    );

    res.json(result.rows);
};

export const statsByModule = async (req: AuthRequest, res: Response) => {
    const result = await pool.query(
        `SELECT module, COUNT(*) as total
       FROM issues
       GROUP BY module
       ORDER BY total DESC`
    );

    res.json(result.rows);
};
