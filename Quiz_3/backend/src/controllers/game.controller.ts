import mongoose from 'mongoose';
import type { RequestHandler } from 'express';
import Game from '../models/game.model.js';

export const allGames: RequestHandler = async (_req, res, next) => {
  try {
    const games = await Game.find().sort({ createdAt: -1 });

    res.status(200).json(games);
  } catch (error) {
    next(error);
  }
};

export const createGame: RequestHandler = async (req, res, next) => {
  try {
    const { title, gameplay, genre, publisher } = req.body as {
      title?: string;
      gameplay?: string;
      genre?: string;
      publisher?: string;
    };

    const missingFields = [
      ['title', title],
      ['gameplay', gameplay],
      ['genre', genre],
      ['publisher', publisher]
    ]
      .filter(([, value]) => typeof value !== 'string' || !value.trim())
      .map(([field]) => field);

    if (missingFields.length > 0) {
      res.status(400).json({
        message: 'Semua field wajib diisi',
        fields: missingFields
      });
      return;
    }

    const game = await Game.create({
      title: title!.trim(),
      gameplay: gameplay!.trim(),
      genre: genre!.trim(),
      publisher: publisher!.trim()
    });

    res.status(201).json(game);
  } catch (error) {
    next(error);
  }
};

export const detailGame: RequestHandler = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({ message: 'ID game tidak valid' });
      return;
    }

    const game = await Game.findById(req.params.id);

    if (!game) {
      res.status(404).json({ message: 'Game tidak ditemukan' });
      return;
    }

    res.status(200).json(game);
  } catch (error) {
    next(error);
  }
};

export const updateGame: RequestHandler = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({ message: 'ID game tidak valid' });
      return;
    }

    const allowedFields = ['title', 'gameplay', 'genre', 'publisher'] as const;
    const body = req.body as Record<string, unknown>;
    const updates: Record<string, string> = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        if (typeof body[field] !== 'string' || !body[field].trim()) {
          res.status(400).json({
            message: `${field} wajib berupa teks dan tidak boleh kosong`
          });
          return;
        }
        updates[field] = body[field].trim();
      }
    }

    if (Object.keys(updates).length === 0) {
      res.status(400).json({
        message: 'Kirim minimal satu field untuk diperbarui'
      });
      return;
    }

    const game = await Game.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!game) {
      res.status(404).json({ message: 'Game tidak ditemukan' });
      return;
    }

    res.status(200).json(game);
  } catch (error) {
    next(error);
  }
};

export const deleteGame: RequestHandler = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      res.status(400).json({ message: 'ID game tidak valid' });
      return;
    }

    const game = await Game.findByIdAndDelete(req.params.id);

    if (!game) {
      res.status(404).json({ message: 'Game tidak ditemukan' });
      return;
    }

    res.status(200).json({
      message: 'Game berhasil dihapus',
      data: game
    });
  } catch (error) {
    next(error);
  }
};
