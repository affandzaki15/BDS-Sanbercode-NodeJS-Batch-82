import { Router } from 'express';
import {
  getAllCampaigns,
  createCampaign,
  getCampaignById,
  updateCampaign,
  deleteCampaign
} from '../controllers/campaign.controller.js';
import upload from '../middleware/upload.middleware.js';

const router = Router();

router.get('/', getAllCampaigns);
router.post('/', upload.single('image'), createCampaign);
router.get('/:id', getCampaignById);
router.put('/:id', upload.single('image'), updateCampaign);
router.delete('/:id', deleteCampaign);

export default router;
