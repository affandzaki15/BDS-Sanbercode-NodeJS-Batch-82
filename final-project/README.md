
# CFApp - CrowdFunding REST API

Final Project Sanbercode Node.js Backend Development.

CFApp merupakan aplikasi backend crowdfunding yang
memungkinkan pengguna membuat campaign penggalangan dana,
melakukan donasi, dan memproses pembayaran menggunakan
Midtrans Payment Gateway dalam environment Sandbox.

## Features

- User Registration and Login
- JWT Authentication
- Password Hashing with Bcrypt
- Campaign CRUD
- Campaign Image Upload
- Owner and Admin Authorization
- Create Donation
- Midtrans Snap Integration
- Payment Status Synchronization
- Payment Verification
- Midtrans Webhook Notification
- Donation History
- API Documentation

## Tech Stack

- Node.js
- TypeScript
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Bcrypt
- Multer
- Midtrans Sandbox
- Postman

## Project Structure

    final-project/
    ├── src/
    │   ├── config/
    │   │   └── midtrans.ts
    │   ├── controllers/
    │   │   ├── authController.ts
    │   │   ├── campaignController.ts
    │   │   └── donationController.ts
    │   ├── middleware/
    │   │   ├── authMiddleware.ts
    │   │   ├── ownerMiddleware.ts
    │   │   └── uploadMiddleware.ts
    │   ├── models/
    │   │   ├── User.ts
    │   │   ├── Campaign.ts
    │   │   └── Donation.ts
    │   ├── routes/
    │   │   ├── authRouter.ts
    │   │   ├── campaignRouter.ts
    │   │   └── donationRouter.ts
    │   ├── types/
    │   │   └── midtrans-client.d.ts
    │   └── app.ts
    ├── uploads/
    ├── .env
    ├── .gitignore
    ├── package.json
    ├── tsconfig.json
    ├── CFApp_API_Documentation.pdf
    └── README.md

## Installation

Masuk ke folder final-project:

    cd final-project

Install dependencies:

    npm install

## Environment Variables

Buat file .env pada folder final-project.

    PORT=5000
    MONGO_URI=mongodb://127.0.0.1:27017/cfapp_final_project
    JWT_SECRET=your_jwt_secret
    NODE_ENV=development
    MIDTRANS_SERVER_KEY=your_sandbox_server_key
    MIDTRANS_CLIENT_KEY=your_sandbox_client_key

Pastikan MongoDB berjalan dan konfigurasi Midtrans
menggunakan environment Sandbox.

## Running the Application

    npm run dev

TypeScript checking:

    npx tsc --noEmit

## Base URL

    http://localhost:5000/api/v1

## API Endpoints

### Root

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /api/v1 | Public |

### Authentication

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | /api/v1/auth/register | Public |
| POST | /api/v1/auth/login | Public |

### Campaign

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /api/v1/campaign | Public |
| GET | /api/v1/campaign/:id | Public |
| POST | /api/v1/campaign | JWT |
| PUT | /api/v1/campaign/:id | Owner/Admin |
| DELETE | /api/v1/campaign/:id | Owner/Admin |

### Donation

| Method | Endpoint | Access |
|--------|----------|--------|
| GET | /api/v1/donation | Public |
| GET | /api/v1/donation/my | JWT |
| POST | /api/v1/donation | JWT |
| GET | /api/v1/donation/status/:orderId | Donor |
| POST | /api/v1/donation/sync/:invoice | JWT |
| POST | /api/v1/donation/verify/:invoice | Public |
| POST | /api/v1/donation/notification | Webhook |

## Authentication

Endpoint yang membutuhkan autentikasi menggunakan
JWT Bearer Token.

    Authorization: Bearer <token>

Token diperoleh melalui endpoint login.

## Payment Flow

1. Register a new user.
2. Login and obtain JWT token.
3. Create a campaign.
4. Create a donation.
5. Receive Snap Token and Redirect URL.
6. Open Midtrans Sandbox payment page.
7. Complete payment using Midtrans Simulator.
8. Synchronize payment status.
9. Update donation status to success.
10. Update campaign collected amount.

## Payment Status

| Midtrans Status | Donation Status |
|-----------------|-----------------|
| Settlement | Success |
| Capture (Accepted) | Success |
| Pending | Pending |
| Cancel | Failed |
| Expire | Failed |
| Deny | Failed |

## Midtrans Sandbox

Project ini menggunakan Midtrans Sandbox untuk
melakukan simulasi pembayaran tanpa transaksi uang asli.

Midtrans Dashboard:
https://dashboard.sandbox.midtrans.com/

Midtrans Payment Simulator:
https://simulator.sandbox.midtrans.com/

Karena aplikasi berjalan di localhost, sinkronisasi
pembayaran dilakukan menggunakan endpoint:

    POST /api/v1/donation/sync/:invoice

Endpoint tersebut mengambil status transaksi
langsung dari Midtrans Core API.

## API Documentation

Dokumentasi lengkap endpoint, request, response,
authentication dan simulasi pengujian tersedia di:

https://docs.google.com/document/d/16BcqEhM2Tq5PVt1FtPqzr4HYgurtk0Jg/edit?usp=sharing&ouid=105301768307099034113&rtpof=true&sd=true 

Screenshot pada dokumentasi merupakan ilustrasi
request dan expected response.

## Security

- Password hashing using Bcrypt.
- JWT-based authentication.
- Campaign owner authorization.
- Request validation.
- Payment status verification through Midtrans API.
- Conditional updates to prevent duplicate donation counting.
- Environment variables for sensitive credentials.

## Development Notes

This project runs locally using Midtrans Sandbox.

Automatic webhook delivery requires a publicly
accessible backend URL.

Refund and chargeback handling are not implemented.
Production deployment requires additional security
and atomic database transaction handling.

## Author

Sanbercode Node.js Backend Development
Final Project
