import type { RequestHandler } from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/user.model.js';

const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const register: RequestHandler = async (req, res, next) => {
  try {
    const { name, email, password, role, phone } = req.body as {
      name?: string; email?: string; password?: string;
      role?: 'admin' | 'user'; phone?: string;
    };

    if (!name || !email || !password) {
      res.status(400).json({ success: false, message: 'Name, email, dan password wajib diisi' });
      return;
    }
    if (typeof name !== 'string' || name.trim().length < 3) {
      res.status(400).json({ success: false, message: 'Name minimal 3 karakter' });
      return;
    }
    if (typeof email !== 'string' || !isValidEmail(email)) {
      res.status(400).json({ success: false, message: 'Format email tidak valid' });
      return;
    }
    if (typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ success: false, message: 'Password minimal 6 karakter' });
      return;
    }
    if (role !== undefined && !['admin', 'user'].includes(role)) {
      res.status(400).json({ success: false, message: 'Role harus admin atau user' });
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();
    if (await User.exists({ email: normalizedEmail })) {
      res.status(409).json({ success: false, message: 'Email sudah terdaftar' });
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: role ?? 'user',
      phone,
      avatar: req.file ? `/uploads/${req.file.filename}` : undefined
    });

    res.status(201).json({
      success: true,
      message: 'User berhasil didaftarkan',
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar
      }
    });
  } catch (error) {
    next(error);
  }
};
