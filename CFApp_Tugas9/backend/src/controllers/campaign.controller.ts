import mongoose from 'mongoose';
import type { RequestHandler } from 'express';
import Campaign from '../models/campaign.model.js';
import User from '../models/user.model.js';
import type { CampaignStatus } from '../models/campaign.model.js';

export const getAllCampaigns: RequestHandler = async (_req, res, next) => {
  try {
    const campaigns = await Campaign.find()
      .populate('creator', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: 'Berhasil mengambil semua campaign',
      data: campaigns
    });
  } catch (error) {
    next(error);
  }
};

export const createCampaign: RequestHandler = async (req, res, next) => {
  try {
    const { creator, title, description, goal, collected, status, endDate } = req.body as {
      creator?: string; title?: string; description?: string;
      goal?: number; collected?: number; status?: CampaignStatus; endDate?: string;
    };

    if (!creator || !title || !description || goal === undefined || !endDate) {
      res.status(400).json({
        success: false,
        message: 'Creator, title, description, goal, dan endDate wajib diisi'
      });
      return;
    }
    if (!mongoose.isValidObjectId(creator)) {
      res.status(400).json({ success: false, message: 'Creator harus berupa ObjectId yang valid' });
      return;
    }
    if (title.trim().length < 6) {
      res.status(400).json({ success: false, message: 'Title minimal 6 karakter' });
      return;
    }
    if (description.trim().length < 10) {
      res.status(400).json({ success: false, message: 'Description minimal 10 karakter' });
      return;
    }
    if (!Number.isFinite(Number(goal)) || Number(goal) < 1) {
      res.status(400).json({ success: false, message: 'Goal harus berupa angka positif' });
      return;
    }
    if (collected !== undefined && (!Number.isFinite(Number(collected)) || Number(collected) < 0)) {
      res.status(400).json({ success: false, message: 'Collected tidak boleh negatif' });
      return;
    }
    if (status !== undefined && !['active', 'completed', 'canceled'].includes(status)) {
      res.status(400).json({ success: false, message: 'Status campaign tidak valid' });
      return;
    }

    const parsedEndDate = new Date(endDate);
    if (Number.isNaN(parsedEndDate.getTime()) || parsedEndDate <= new Date()) {
      res.status(400).json({ success: false, message: 'End date harus berupa tanggal di masa depan' });
      return;
    }

    if (!(await User.exists({ _id: creator }))) {
      res.status(404).json({ success: false, message: 'User creator tidak ditemukan' });
      return;
    }

    const campaign = await Campaign.create({
      creator,
      title: title.trim(),
      description: description.trim(),
      goal: Number(goal),
      collected: collected === undefined ? 0 : Number(collected),
      status: status ?? 'active',
      image: req.file ? `/uploads/${req.file.filename}` : undefined,
      endDate: parsedEndDate
    });

    res.status(201).json({
      success: true,
      message: 'Campaign berhasil dibuat',
      data: campaign
    });
  } catch (error) {
    next(error);
  }
};

export const getCampaignById: RequestHandler = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({ success: false, message: 'ID campaign tidak valid' });
      return;
    }

    const campaign = await Campaign.findById(req.params.id)
      .populate('creator', 'name email');

    if (!campaign) {
      res.status(404).json({ success: false, message: 'Campaign tidak ditemukan' });
      return;
    }

    res.status(200).json({ success: true, data: campaign });
  } catch (error) {
    next(error);
  }
};

export const updateCampaign: RequestHandler = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({ success: false, message: 'ID campaign tidak valid' });
      return;
    }

    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      res.status(404).json({ success: false, message: 'Campaign tidak ditemukan' });
      return;
    }

    const body = req.body as Record<string, unknown>;
    const allowedFields = ['title', 'description', 'goal', 'collected', 'status', 'endDate'] as const;

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        (campaign as any)[field] = body[field];
      }
    }

    if (req.file) campaign.image = `/uploads/${req.file.filename}`;

    await campaign.save();

    res.status(200).json({
      success: true,
      message: 'Campaign berhasil diperbarui',
      data: campaign
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCampaign: RequestHandler = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({ success: false, message: 'ID campaign tidak valid' });
      return;
    }

    const campaign = await Campaign.findByIdAndDelete(req.params.id);
    if (!campaign) {
      res.status(404).json({ success: false, message: 'Campaign tidak ditemukan' });
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Campaign berhasil dihapus'
    });
  } catch (error) {
    next(error);
  }
};
