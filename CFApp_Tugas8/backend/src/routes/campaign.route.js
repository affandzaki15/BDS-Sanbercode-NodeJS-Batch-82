import express from 'express';
import { createCampaign } from '../controllers/campaign.controller.js';
import upload from '../middleware/upload.middleware.js';

const router = express.Router();

// POST /api/v1/campaigns
router.post('/', upload.single('image'), createCampaign);

export default router;
