import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../config/db";
import { AuthRequest } from "../types/express";

export const register = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;

        const hashed = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users(name, email, password)
       VALUES ($1, $2, $3)
       RETURNING id, email`,
            [name, email, hashed]
        );

        res.json({ user: result.rows[0] });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        const result = await pool.query(
            `SELECT * FROM users WHERE email = $1`,
            [email]
        );

        if (result.rows.length === 0)
            return res.status(400).json({ error: "User not found" });

        const user = result.rows[0];

        const match = await bcrypt.compare(password, user.password);
        if (!match)
            return res.status(400).json({ error: "Wrong password" });

        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET as string,
            { expiresIn: "1d" }
        );

        res.json({ token });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
};


