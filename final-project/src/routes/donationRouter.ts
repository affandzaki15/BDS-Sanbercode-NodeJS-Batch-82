import { Router } from "express";

import {
    createDonation,
    getDonations,
    getMyDonations,
    getDonationStatus,
    syncStatus,
    verify,
    notification
} from "../controllers/donationController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = Router();

// Public
router.get("/", getDonations);

// Protected
router.get("/my", protect, getMyDonations);

router.post("/", protect, createDonation);

router.get(
    "/status/:orderId",
    protect,
    getDonationStatus
);

// Sync pembayaran
router.post(
    "/sync/:invoice",
    protect,
    syncStatus
);

// Verify pembayaran
router.post(
    "/verify/:invoice",
    verify
);

// Midtrans webhook
router.post(
    "/notification",
    notification
);


export default router;