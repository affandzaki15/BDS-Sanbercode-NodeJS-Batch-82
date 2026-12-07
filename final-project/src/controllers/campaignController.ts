import { type Request, type Response } from "express";
import { isValidObjectId } from "mongoose";
import fs from "node:fs/promises";
import path from "node:path";

import Campaign from "../models/Campaign.js";
import Donation from "../models/Donation.js";

import {
    type AuthRequest
} from "../middleware/authMiddleware.js";

// Helper untuk menghapus file gambar
const deleteImage = async (filename?: string | null) => {
    if (!filename) return;

    try {
        await fs.unlink(
            path.join("uploads", path.basename(filename))
        );
    } catch (error) {
        console.error("Gagal menghapus gambar:", error);
    }
};

export const getCampaigns = async (
    req: Request,
    res: Response
) => {
    try {
        const campaigns = await Campaign.find()
            .populate("creator", "name email");

        res.status(200).json({
            status: "success",
            message: "Berhasil get data campaigns",
            data: campaigns
        });

    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: "Internal server error"
        });
    }
};

export const getCampaignById = async (
    req: Request,
    res: Response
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

        const campaign = await Campaign.findById(id)
            .populate("creator", "name email");

        if (!campaign) {
            res.status(400).json({
                status: "failed",
                message: "data campaign tidak ada"
            });
            return;
        }

        res.status(200).json({
            status: "success",
            message: "Berhasil get data campaign",
            data: campaign
        });

    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: "Internal server error"
        });
    }
};

export const createCampaign = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const {
            title,
            description,
            goal,
            endDate
        } = req.body ?? {};

        const target = Number(goal);
        const date = new Date(endDate);

        // Validasi input
        if (
            typeof title !== "string" ||
            title.trim().length < 3 ||
            typeof description !== "string" ||
            description.trim().length < 6 ||
            !Number.isSafeInteger(target) ||
            target <= 0 ||
            !Number.isFinite(date.getTime()) ||
            date.getTime() <= Date.now()
        ) {
            await deleteImage(req.file?.filename);

            res.status(400).json({
                status: "failed",
                message: "Data campaign tidak valid"
            });
            return;
        }

        // Simpan campaign
        const campaign = await Campaign.create({
            title,
            description,
            goal: target,
            endDate: date,
            image: req.file?.filename,
            creator: req.user!.id
        });

        res.status(201).json({
            status: "success",
            message: "Berhasil buat campaign",
            data: campaign
        });

    } catch (error) {
        await deleteImage(req.file?.filename);

        res.status(500).json({
            status: "failed",
            message: "Gagal membuat campaign"
        });
    }
};

// Update
export const updateCampaign = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const id = req.params.id;

        const campaign = await Campaign.findById(id);

        if (!campaign) {
            await deleteImage(req.file?.filename);

            res.status(400).json({
                status: "failed",
                message: "data campaign tidak ada"
            });
            return;
        }

        const {
            title,
            description,
            goal,
            endDate
        } = req.body ?? {};

        // Validasi field yang dikirim
        if (
            (title !== undefined &&
                (typeof title !== "string" ||
                 title.trim().length < 3)) ||

            (description !== undefined &&
                (typeof description !== "string" ||
                 description.trim().length < 6)) ||

            (goal !== undefined &&
                (!Number.isSafeInteger(Number(goal)) ||
                 Number(goal) <= 0 ||
                 Number(goal) < campaign.collected)) ||

            (endDate !== undefined &&
                (!Number.isFinite(new Date(endDate).getTime()) ||
                 new Date(endDate).getTime() <= Date.now()))
        ) {
            await deleteImage(req.file?.filename);

            res.status(400).json({
                status: "failed",
                message: "Data update tidak valid"
            });
            return;
        }

        const oldImage = campaign.image;

        // Update hanya field yang dikirim
        if (title !== undefined) {
            campaign.title = title;
        }

        if (description !== undefined) {
            campaign.description = description;
        }

        if (goal !== undefined) {
            campaign.goal = Number(goal);
        }

        if (endDate !== undefined) {
            campaign.endDate = new Date(endDate);
        }

        if (req.file) {
            campaign.image = req.file.filename;
        }

        // Simpan perubahan
        await campaign.save();

        // Hapus gambar lama setelah update berhasil
        if (req.file && oldImage) {
            await deleteImage(oldImage);
        }

        res.status(200).json({
            status: "success",
            message: "Campaign berhasil diupdate",
            data: campaign
        });

    } catch (error) {
        await deleteImage(req.file?.filename);

        res.status(500).json({
            status: "failed",
            message: "Gagal update campaign"
        });
    }
};

export const deleteCampaign = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const id = req.params.id;

        const campaign = await Campaign.findById(id);

        if (!campaign) {
            res.status(400).json({
                status: "failed",
                message: "data campaign tidak ada"
            });
            return;
        }

        // Cegah penghapusan campaign yang memiliki donasi
        const hasDonation = await Donation.exists({
            campaign: campaign._id
        });

        if (hasDonation) {
            res.status(409).json({
                status: "failed",
                message: "Campaign yang memiliki donasi tidak dapat dihapus"
            });
            return;
        }

        // Hapus data dari MongoDB
        await campaign.deleteOne();

        // Hapus file gambar
        await deleteImage(campaign.image);

        res.status(200).json({
            status: "success",
            message: "Campaign berhasil dihapus"
        });

    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: "Gagal menghapus campaign"
        });
    }
};