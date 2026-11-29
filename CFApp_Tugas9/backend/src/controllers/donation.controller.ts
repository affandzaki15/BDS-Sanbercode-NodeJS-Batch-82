import mongoose from 'mongoose';
import type { RequestHandler } from 'express';
import Donation from '../models/donation.model.js';
import Campaign from '../models/campaign.model.js';
import User from '../models/user.model.js';

export const createDonation: RequestHandler = async (req, res, next) => {
  try {
    const { invoice, campaign, donor, amount, message, status, snapToken, transactionId, paymentMethod } = req.body;

    const required = { invoice, campaign, donor, amount, snapToken, transactionId, paymentMethod };
    const missing = Object.entries(required).filter(([, value]) => value === undefined || value === null || value === '');
    if (missing.length) {
      res.status(400).json({
        success: false,
        message: `Field wajib diisi: ${missing.map(([key]) => key).join(', ')}`
      });
      return;
    }
    if (!mongoose.isValidObjectId(campaign) || !mongoose.isValidObjectId(donor)) {
      res.status(400).json({ success: false, message: 'Campaign dan donor harus berupa ObjectId yang valid' });
      return;
    }
    if (!Number.isFinite(Number(amount)) || Number(amount) < 1) {
      res.status(400).json({ success: false, message: 'Amount harus berupa angka positif' });
      return;
    }
    if (status !== undefined && !['pending', 'success', 'failed'].includes(status)) {
      res.status(400).json({ success: false, message: 'Status donation tidak valid' });
      return;
    }

    const [existingInvoice, campaignExists, donorExists] = await Promise.all([
      Donation.exists({ invoice: String(invoice).trim() }),
      Campaign.exists({ _id: campaign }),
      User.exists({ _id: donor })
    ]);

    if (existingInvoice) {
      res.status(409).json({ success: false, message: 'Invoice sudah digunakan' });
      return;
    }
    if (!campaignExists) {
      res.status(404).json({ success: false, message: 'Campaign tidak ditemukan' });
      return;
    }
    if (!donorExists) {
      res.status(404).json({ success: false, message: 'Donor tidak ditemukan' });
      return;
    }

    const donation = await Donation.create({
      invoice, campaign, donor, amount: Number(amount), message,
      status: status ?? 'pending', snapToken, transactionId, paymentMethod
    });

    res.status(201).json({ success: true, message: 'Donasi berhasil dibuat', data: donation });
  } catch (error) {
    next(error);
  }
};
