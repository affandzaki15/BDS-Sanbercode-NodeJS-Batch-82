import {
    type Request,
    type Response,
    type NextFunction
} from "express";

import jwt, { type JwtPayload } from "jsonwebtoken";
import User from "../models/User.js";

// Menambahkan property user pada Request
export interface AuthRequest extends Request {
    user?: {
        id: string;
        name: string;
        email: string;
        role: string;
    };
}

export const protect = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    // Cek apakah token tersedia
    if (!authHeader?.startsWith("Bearer ")) {
        res.status(401).json({
            message: "Not authorized, no token"
        });
        return;
    }

    // Ambil token
    const token = authHeader.split(" ")[1];

    let payload: JwtPayload;

    try {
        // Verifikasi token
        payload = jwt.verify(
            token,
            process.env.JWT_SECRET!,
            { algorithms: ["HS256"] }
        ) as JwtPayload;

        if (typeof payload.id !== "string" ||
            !/^[a-fA-F0-9]{24}$/.test(payload.id)) {
            throw new Error("Invalid payload");
        }

    } catch {
        res.status(401).json({
            message: "Invalid or expired token"
        });
        return;
    }

    try {
        // Cari user dari database
        const user = await User.findById(payload.id);

        if (!user) {
            res.status(401).json({
                message: "User not found"
            });
            return;
        }

        // Simpan identitas user ke request
        req.user = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role
        };

        next();

    } catch (error) {
        res.status(500).json({
            message: "Internal server error"
        });
    }
};