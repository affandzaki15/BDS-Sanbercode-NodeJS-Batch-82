# CFApp Backend - Tugas 8

REST API Crowd Funding menggunakan Express.js, MongoDB, Mongoose, BcryptJS, Multer, dan Dotenv. Seluruh project menggunakan ES Modules (`import` / `export`).

## Struktur penting

- `server.js`: koneksi database dan menjalankan HTTP server.
- `src/app.js`: konfigurasi Express dan registrasi route.
- `src/routes/`: definisi endpoint.
- `src/controllers/`: logika validasi dan proses request.
- `src/models/`: schema Mongoose.
- `src/config/db.js`: koneksi MongoDB.
- `src/middleware/`: upload file dan error handler.
- `uploads/`: penyimpanan avatar dan gambar campaign.

## Endpoint sesuai instruksi tugas

1. `POST /api/v1/auth/register`
2. `POST /api/v1/campaigns`
3. `POST /api/v1/donations`

**Tidak ada endpoint login**, karena tidak diminta pada instruksi Tugas 8. BcryptJS tetap digunakan untuk melakukan hashing password ketika registrasi.

## Instalasi dan menjalankan

1. Pastikan Node.js dan MongoDB sudah terpasang dan MongoDB sedang berjalan.
2. Buka terminal di folder `backend`.
3. Jalankan `npm install`.
4. Pastikan `.env` berisi konfigurasi MongoDB yang sesuai.
5. Jalankan `npm run dev` atau `npm start`.

Server default: `http://localhost:5000`.

## Contoh request Postman

### 1. Register User

`POST http://localhost:5000/api/v1/auth/register`

Body → raw → JSON:

```json
{
  "name": "Rezky Putra",
  "email": "rezky@example.com",
  "password": "rahasia123",
  "role": "user",
  "phone": "081234567890"
}
```

Untuk upload avatar, gunakan Body → form-data. Isi field `name`, `email`, `password`, `role`, `phone` sebagai Text dan `avatar` sebagai File.

### 2. Create Campaign

`POST http://localhost:5000/api/v1/campaigns`

```json
{
  "creator": "ISI_OBJECT_ID_USER",
  "title": "Bantuan Pendidikan Anak",
  "description": "Penggalangan dana untuk membantu pendidikan anak kurang mampu.",
  "goal": 10000000,
  "endDate": "2027-12-30"
}
```

Ganti `creator` dengan `_id` user dari hasil register. Untuk upload gambar, gunakan form-data dengan field `image` bertipe File dan field lainnya bertipe Text.

### 3. Create Donation

`POST http://localhost:5000/api/v1/donations`

```json
{
  "invoice": "INV-001",
  "campaign": "ISI_OBJECT_ID_CAMPAIGN",
  "donor": "ISI_OBJECT_ID_USER",
  "amount": 100000,
  "message": "Semoga bermanfaat.",
  "snapToken": "TOKEN-001",
  "transactionId": "TRX-001",
  "paymentMethod": "bank_transfer"
}
```

Ganti `campaign` dan `donor` dengan ObjectId yang benar. Nilai snapToken, transactionId, dan paymentMethod pada contoh adalah data dummy; belum ada integrasi payment gateway.

## Validasi dan default

- User: name minimal 3 karakter, email valid dan unik, password minimal 6 karakter, role `admin` atau `user` (default `user`).
- Campaign: creator harus merujuk User yang ada, title minimal 6 karakter, description minimal 10 karakter, goal positif, collected default `0`, status default `active`, endDate harus tanggal masa depan.
- Donation: invoice unik, campaign dan donor harus merujuk data yang ada, amount positif, status default `pending`. invoice, snapToken, transactionId, dan paymentMethod wajib diisi.
- Upload: JPG/JPEG, PNG, WEBP maksimal 2 MB.
- Password disimpan dalam bentuk hash bcrypt, bukan plaintext.

Jangan membagikan file `.env` yang berisi kredensial database.
