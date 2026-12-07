import { Router } from "express";
import {
    protect,
    type AuthRequest
} from "../middleware/authMiddleware.js";

import {
    registerUser,
    loginUser
} from "../controllers/authController.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, (req: AuthRequest, res) => {
    res.status(200).json({
        status: "success",
        data: req.user
    });
});

export default router;