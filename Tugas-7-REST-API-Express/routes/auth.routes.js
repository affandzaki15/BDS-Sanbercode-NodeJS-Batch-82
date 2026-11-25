import express from 'express';
import { addSiswa, register, karyawan, login } from '../controllers/auth.controllers.js';
const router = express.Router()

router.get('/karyawan', karyawan)
router.post('/register', register)
router.post('/login', login)
router.post('/karyawan/:name/siswa', addSiswa)


export default router