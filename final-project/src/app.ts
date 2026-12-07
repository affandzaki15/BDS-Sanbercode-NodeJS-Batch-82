import "dotenv/config";
import express, { type Request, type Response, type NextFunction } from "express";
import mongoose from "mongoose";
import { getSnap } from "./config/midtrans.js";
import { randomUUID } from "node:crypto";
import "./models/User.js";
import "./models/Campaign.js";
import "./models/Donation.js";
import authRouter from "./routes/authRouter.js";
import campaignRouter from "./routes/campaignRouter.js";
import donationRouter from "./routes/donationRouter.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use("/api/v1/auth", authRouter);
app.use("/uploads", express.static("uploads"));

app.use("/api/v1/campaign", campaignRouter);
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/campaign", campaignRouter);
app.use("/api/v1/donation", donationRouter);
// Root API
app.get("/api/v1", (req: Request, res: Response) => {
  res.status(200).json({
    status: "success",
    message: "API CrowdFunding sukses",
    version: "1.0.0",
  });
});


app.use((
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    res.status(400).json({
        status: "failed",
        message: error.message
    });
});

// Database dan server
const startServer = async () => {
  try {
    const mongoURI = process.env.MONGO_URI;
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is required");
    }

    if (!mongoURI) {
      throw new Error("MONGO_URI is required");
    }

    await mongoose.connect(mongoURI);

    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Connection failed:", error);
  }
};

startServer();
