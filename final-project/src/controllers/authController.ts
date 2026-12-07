import { type Request, type Response } from "express";
import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const registerUser = async (
    req: Request,
    res: Response
) => {
    try {
        const { name, email, password, phone } = req.body ?? {};

        // Validasi input
        if (
            typeof name !== "string" ||
            name.trim().length < 3 ||
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            typeof password !== "string" ||
            password.length < 6 ||
            Buffer.byteLength(password, "utf8") > 72 ||
            (phone !== undefined && typeof phone !== "string")
        ) {
            res.status(400).json({
                status: "failed",
                message: "Data register tidak valid"
            });
            return;
        }

        // Cek email
        const existingUser = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (existingUser) {
            res.status(400).json({
                status: "failed",
                message: "Email sudah teregister"
            });
            return;
        }

        // Simpan user ke database
        const newUser = await User.create({
            name,
            email: email.trim().toLowerCase(),
            password,
            phone
        });

        res.status(201).json({
            status: "success",
            message: "Register berhasil",
            data: {
                _id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                phone: newUser.phone,
                createdAt: newUser.createdAt
            }
        });

    } catch (error: any) {
        if (error.code === 11000) {
            res.status(400).json({
                status: "failed",
                message: "Email sudah teregister"
            });
            return;
        }

        res.status(500).json({
            status: "failed",
            message: "Internal server error"
        });
    }
};


// LOGIN
export const loginUser = async (
    req: Request,
    res: Response
) => {
    try {
        const { email, password } = req.body ?? {};

        if (
            typeof email !== "string" ||
            !email.trim() ||
            typeof password !== "string" ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            res.status(400).json({
                status: "failed",
                message: "Email dan password harus diisi"
            });
            return;
        }

        // Cari user berdasarkan email
        const user = await User.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!user) {
            res.status(401).json({
                status: "failed",
                message: "Invalid email or password"
            });
            return;
        }

        // Membandingkan password
        const matched = await bcrypt.compare(
            password,
            user.password
        );

        if (!matched) {
            res.status(401).json({
                status: "failed",
                message: "Invalid email or password"
            });
            return;
        }

        // Membuat JWT
        const token = jwt.sign(
            { id: user._id.toString() },
            process.env.JWT_SECRET!,
            {
                expiresIn: "1d",
                algorithm: "HS256"
            }
        );

        res.status(200).json({
            status: "success",
            message: "Login berhasil",
            data: {
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    phone: user.phone
                },
                token
            }
        });

    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: "Internal server error"
        });
    }
};