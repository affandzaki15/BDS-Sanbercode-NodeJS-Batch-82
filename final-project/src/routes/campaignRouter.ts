import { Router } from "express";

import {
    getCampaigns,
    getCampaignById,
    createCampaign,
    updateCampaign,
    deleteCampaign
} from "../controllers/campaignController.js";

import { protect } from "../middleware/authMiddleware.js";

import { checkOwner } from "../middleware/ownerMiddleware.js";

import { upload } from "../middleware/uploadMiddleware.js";

const router = Router();

// Public routes
router.get("/", getCampaigns);

router.get("/:id", getCampaignById);

// Protected routes
router.post(
    "/",
    protect,
    upload.single("image"),
    createCampaign
);

router.put(
    "/:id",
    protect,
    checkOwner,
    upload.single("image"),
    updateCampaign
);

router.delete(
    "/:id",
    protect,
    checkOwner,
    deleteCampaign
);

export default router;