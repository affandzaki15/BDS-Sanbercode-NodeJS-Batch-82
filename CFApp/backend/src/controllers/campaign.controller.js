import mongoose from 'mongoose';
import Campaign from '../models/campaign.model.js';
import User from '../models/user.model.js';

export const createCampaign = async (req, res, next) => {
  try {
    const { creator, title, description, goal, collected, status, endDate } = req.body;

    if (!creator || !title || !description || goal === undefined || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Creator, title, description, goal, dan endDate wajib diisi'
      });
    }

    if (!mongoose.isValidObjectId(creator)) {
      return res.status(400).json({
        success: false,
        message: 'Creator harus berupa ObjectId yang valid'
      });
    }

    if (typeof title !== 'string' || title.trim().length < 6) {
      return res.status(400).json({ success: false, message: 'Title minimal 6 karakter' });
    }

    if (typeof description !== 'string' || description.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Description minimal 10 karakter' });
    }

    if (!Number.isFinite(Number(goal)) || Number(goal) < 1) {
      return res.status(400).json({ success: false, message: 'Goal harus berupa angka positif' });
    }

    if (collected !== undefined && (!Number.isFinite(Number(collected)) || Number(collected) < 0)) {
      return res.status(400).json({ success: false, message: 'Collected tidak boleh negatif' });
    }

    if (status !== undefined && !['active', 'completed', 'canceled'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status campaign tidak valid' });
    }

    const parsedEndDate = new Date(endDate);
    if (Number.isNaN(parsedEndDate.getTime()) || parsedEndDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'End date harus berupa tanggal di masa depan'
      });
    }

    const creatorExists = await User.exists({ _id: creator });
    if (!creatorExists) {
      return res.status(404).json({ success: false, message: 'User creator tidak ditemukan' });
    }

    const campaign = await Campaign.create({
      creator,
      title: title.trim(),
      description: description.trim(),
      goal: Number(goal),
      collected: collected === undefined ? 0 : Number(collected),
      status: status || 'active',
      image: req.file ? `/uploads/${req.file.filename}` : undefined,
      endDate: parsedEndDate
    });

    return res.status(201).json({
      success: true,
      message: 'Campaign berhasil dibuat',
      data: campaign
    });
  } catch (error) {
    next(error);
  }
};
