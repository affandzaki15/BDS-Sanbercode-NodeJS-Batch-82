import mongoose from 'mongoose';
import Donation from '../models/donation.model.js';
import Campaign from '../models/campaign.model.js';
import User from '../models/user.model.js';

export const createDonation = async (req, res, next) => {
  try {
    const {
      invoice, campaign, donor, amount, message,
      status, snapToken, transactionId, paymentMethod
    } = req.body;

    const requiredFields = {
      invoice, campaign, donor, amount, snapToken, transactionId, paymentMethod
    };

    const missingFields = Object.entries(requiredFields)
      .filter(([, value]) => value === undefined || value === null || value === '');

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Field wajib diisi: ${missingFields.map(([key]) => key).join(', ')}`
      });
    }

    if (typeof invoice !== 'string' || !invoice.trim()) {
      return res.status(400).json({ success: false, message: 'Invoice harus berupa string' });
    }

    if (!mongoose.isValidObjectId(campaign) || !mongoose.isValidObjectId(donor)) {
      return res.status(400).json({
        success: false,
        message: 'Campaign dan donor harus berupa ObjectId yang valid'
      });
    }

    if (!Number.isFinite(Number(amount)) || Number(amount) < 1) {
      return res.status(400).json({
        success: false,
        message: 'Amount harus berupa angka positif'
      });
    }

    if (status !== undefined && !['pending', 'success', 'failed'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status donation tidak valid' });
    }

    const [existingInvoice, campaignExists, donorExists] = await Promise.all([
      Donation.exists({ invoice: invoice.trim() }),
      Campaign.exists({ _id: campaign }),
      User.exists({ _id: donor })
    ]);

    if (existingInvoice) {
      return res.status(409).json({ success: false, message: 'Invoice sudah digunakan' });
    }

    if (!campaignExists) {
      return res.status(404).json({ success: false, message: 'Campaign tidak ditemukan' });
    }

    if (!donorExists) {
      return res.status(404).json({ success: false, message: 'Donor tidak ditemukan' });
    }

    const donation = await Donation.create({
      invoice: invoice.trim(),
      campaign,
      donor,
      amount: Number(amount),
      message,
      status: status || 'pending',
      snapToken,
      transactionId,
      paymentMethod
    });

    return res.status(201).json({
      success: true,
      message: 'Donasi berhasil dibuat',
      data: donation
    });
  } catch (error) {
    next(error);
  }
};
