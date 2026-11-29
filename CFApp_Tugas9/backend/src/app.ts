import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import authRoutes from './routes/auth.route.js';
import campaignRoutes from './routes/campaign.route.js';
import donationRoutes from './routes/donation.route.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';

const app = express();

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);
const uploadsDir = path.resolve(currentDir, '../uploads');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadsDir));

app.get('/', (_req, res) => {
  res.status(200).json({ success: true, message: 'CFApp Tugas 9 API is running' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/campaigns', campaignRoutes);
app.use('/api/v1/donations', donationRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
