import {
    type Response,
    type NextFunction
} from "express";

import { isValidObjectId } from "mongoose";

import Campaign from "../models/Campaign.js";

import {
    type AuthRequest
} from "./authMiddleware.js";

export const checkOwner = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = req.params.id;

        if (!isValidObjectId(id)) {
            res.status(400).json({
                status: "failed",
                message: "Invalid campaign ID"
            });
            return;
        }

        const campaign = await Campaign.findById(id);

        if (!campaign) {
            res.status(400).json({
                status: "failed",
                message: "data campaign tidak ada"
            });
            return;
        }

        const isOwner =
            campaign.creator.toString() === req.user?.id;

        const isAdmin =
            req.user?.role === "admin";

        if (!isOwner && !isAdmin) {
            res.status(403).json({
                status: "failed",
                message: "Anda tidak memiliki akses ke campaign ini"
            });
            return;
        }

        next();

    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: "Internal server error"
        });
    }
};