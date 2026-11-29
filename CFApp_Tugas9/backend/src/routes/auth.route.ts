import { Router } from 'express';
import { register } from '../controllers/auth.controller.js';
import upload from '../middleware/upload.middleware.js';

const router = Router();

router.post('/register', upload.single('avatar'), register);

export default router;
