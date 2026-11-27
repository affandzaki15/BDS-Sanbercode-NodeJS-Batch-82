import express from 'express';
import { register } from '../controllers/auth.controller.js';
import upload from '../middleware/upload.middleware.js';

const router = express.Router();

// POST /api/v1/auth/register
router.post('/register', upload.single('avatar'), register);

export default router;
