import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

import authRoutes from './routes/auth.route.js';
import campaignRoutes from './routes/campaign.route.js';
import donationRoutes from './routes/donation.route.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';

const app = express();

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const uploadsDir = path.resolve(currentDir, '../uploads');

// Middleware bawaan Express
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Agar file gambar di folder uploads dapat diakses
app.use('/uploads', express.static(uploadsDir));

// Route utama
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Crowd Funding API is running'
  });
});

// Daftar route API
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/campaigns', campaignRoutes);
app.use('/api/v1/donations', donationRoutes);

// Handler 404 dan error harus diletakkan setelah semua route
app.use(notFound);
app.use(errorHandler);

export default app;
