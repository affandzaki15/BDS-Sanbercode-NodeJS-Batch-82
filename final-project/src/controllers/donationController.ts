import { type Request, type Response } from "express";
import { isValidObjectId } from "mongoose";
import { randomUUID } from "node:crypto";

import Donation from "../models/Donation.js";
import Campaign from "../models/Campaign.js";

import {
    type AuthRequest
} from "../middleware/authMiddleware.js";

import { getSnap, getCore } from "../config/midtrans.js";

export const createDonation = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const { campaign, amount, message } = req.body ?? {};

        // 1. Validasi input
        if (
            typeof campaign !== "string" ||
            !isValidObjectId(campaign) ||
            !Number.isSafeInteger(amount) ||
            amount <= 0 ||
            (message !== undefined &&
                typeof message !== "string")
        ) {
            res.status(400).json({
                status: "failed",
                message: "Data donasi tidak valid"
            });
            return;
        }

        // 2. Cari campaign
        const campaignData = await Campaign.findById(campaign);

        if (
            !campaignData ||
            campaignData.status !== "active" ||
            campaignData.endDate <= new Date()
        ) {
            res.status(400).json({
                status: "failed",
                message: "Campaign is not active"
            });
            return;
        }

        // 3. Membuat invoice unik
        const invoice = `INV-${randomUUID()}`;

        // 4. Simpan donation ke MongoDB
        const donation = await Donation.create({
            invoice,
            campaign: campaignData._id,
            donor: req.user!.id,
            amount,
            message,
            status: "pending"
        });

        // 5. Parameter pembayaran Midtrans
        const parameter = {
            transaction_details: {
                order_id: invoice,
                gross_amount: amount
            },
            customer_details: {
                first_name: req.user!.name,
                email: req.user!.email
            }
        };

        // 6. Membuat transaksi Midtrans
        const transaction = await getSnap()
            .createTransaction(parameter);

        // 7. Simpan hasil transaksi
        donation.snapToken = transaction.token;
        donation.redirectUrl = transaction.redirect_url;

        await donation.save();

        // 8. Kirim response
        res.status(201).json({
            status: "success",
            data: {
                donation,
                snapToken: transaction.token,
                redirectUrl: transaction.redirect_url
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "failed",
            message: "Gagal membuat donasi"
        });
    }
};

export const getDonations = async (
    req: Request,
    res: Response
) => {
    try {
        const filter: Record<string, string> = {};

        // Filter berdasarkan campaign
        if (typeof req.query.campaign === "string") {
            if (!isValidObjectId(req.query.campaign)) {
                res.status(400).json({
                    status: "failed",
                    message: "Invalid campaign ID"
                });
                return;
            }

            filter.campaign = req.query.campaign;
        }

        // Filter berdasarkan status
        if (req.query.status !== undefined) {
            if (
                typeof req.query.status !== "string" ||
                !["pending", "success", "failed"]
                    .includes(req.query.status)
            ) {
                res.status(400).json({
                    status: "failed",
                    message: "Invalid donation status"
                });
                return;
            }

            filter.status = req.query.status;
        }

        const donations = await Donation.find(filter)
            .populate("campaign", "title")
            .populate("donor", "name")
            .select("-snapToken -redirectUrl -transactionId")
            .sort({ createdAt: -1 });

        res.status(200).json({
            status: "success",
            data: donations
        });

    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: "Gagal mengambil data donasi"
        });
    }
};

export const getMyDonations = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const donations = await Donation.find({
            donor: req.user!.id
        })
            .populate("campaign", "title image")
            .sort({ createdAt: -1 });

        res.status(200).json({
            status: "success",
            data: donations
        });

    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: "Gagal mengambil data donasi"
        });
    }
};

export const getDonationStatus = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const orderId = req.params.orderId;

        const donation = await Donation.findOne({
            invoice: orderId,
            donor: req.user!.id
        }).select("invoice amount status paymentMethod");

        if (!donation) {
            res.status(404).json({
                status: "failed",
                message: "Donation not found"
            });
            return;
        }

        res.status(200).json({
            status: "success",
            data: donation
        });

    } catch (error) {
        res.status(500).json({
            status: "failed",
            message: "Gagal mengambil status donasi"
        });
    }
};

const syncPayment = async (invoice: string) => {

    // 1. Cari donation di MongoDB
    const donation = await Donation.findOne({ invoice });

    if (!donation) {
        return null;
    }

    // 2. Cek apakah sudah pernah success
    if (donation.status === "success") {
        return {
            status: "success",
            invoice,
            alreadySynced: true
        };
    }

    // 3. Cek status langsung ke Midtrans
    let transaction;

    try {
        transaction = await getCore()
            .transaction.status(invoice);

    } catch (error: any) {

        if (Number(error?.httpStatusCode) === 404) {
            return {
                status: "pending",
                invoice,
                note: "Transaksi belum ditemukan di Midtrans"
            };
        }

        throw error;
    }

    // 4. Validasi invoice dan nominal
    if (
        transaction.order_id !== donation.invoice ||
        Number(transaction.gross_amount) !== donation.amount
    ) {
        throw new Error("Transaction data mismatch");
    }

    // 5. Ambil status pembayaran Midtrans
    const midtransStatus = transaction.transaction_status;
    const fraudStatus = transaction.fraud_status;

    let newStatus: "pending" | "success" | "failed" =
        "pending";

    if (
        String(transaction.status_code) === "200" &&
        (
            midtransStatus === "settlement" ||
            midtransStatus === "capture"
        ) &&
        (
            fraudStatus === "accept" ||
            fraudStatus === undefined ||
            fraudStatus === null
        )
    ) {
        newStatus = "success";

    } else if (
        ["cancel", "expire", "deny"]
            .includes(midtransStatus)
    ) {
        newStatus = "failed";
    }

    // 6. Update status donation
    const updatedDonation = await Donation.findOneAndUpdate(
        {
            _id: donation._id,
            status: { $ne: "success" }
        },
        {
            $set: {
                status: newStatus,
                transactionId: transaction.transaction_id,
                paymentMethod: transaction.payment_type
            }
        },
        { new: true }
    );

    // 7. Tambahkan collected jika pembayaran success
    if (updatedDonation && newStatus === "success") {

        await Campaign.findByIdAndUpdate(
            donation.campaign,
            {
                $inc: {
                    collected: donation.amount
                }
            }
        );
    }

    // 8. Kembalikan hasil
    return {
        status: updatedDonation?.status ?? "success",
        invoice,
        alreadySynced: !updatedDonation
    };
};

export const syncStatus = async (
    req: AuthRequest,
    res: Response
) => {
    try {
        const invoice = req.params.invoice;

        if (typeof invoice !== "string" || !invoice) {
            res.status(400).json({
                status: "failed",
                message: "Invalid invoice"
            });
            return;
        }

        const result = await syncPayment(invoice);

        if (!result) {
            res.status(404).json({
                status: "failed",
                message: "Donation not found"
            });
            return;
        }

        res.status(200).json({
            status: result.status,
            data: result
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "failed",
            message: "Gagal melakukan sync pembayaran"
        });
    }
};

export const verify = async (
    req: Request,
    res: Response
) => {
    try {
        const invoice = req.params.invoice;

        if (typeof invoice !== "string" || !invoice) {
            res.status(400).json({
                status: "failed",
                message: "Invalid invoice"
            });
            return;
        }

        const result = await syncPayment(invoice);

        if (!result) {
            res.status(404).json({
                status: "failed",
                message: "Donation not found"
            });
            return;
        }

        const donation = await Donation.findOne({
            invoice
        }).select("invoice status amount");

        res.status(200).json({
            status: result.status,
            data: donation
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            status: "failed",
            message: "Gagal verifikasi pembayaran"
        });
    }
};

export const notification = async (
    req: Request,
    res: Response
) => {
    try {
        const { order_id } = req.body ?? {};

        if (typeof order_id !== "string" || !order_id) {
            res.status(400).json({
                message: "Invalid order ID"
            });
            return;
        }

        // Cek langsung ke Midtrans
        const result = await syncPayment(order_id);

        if (!result) {
            res.status(404).json({
                message: "Donation not found"
            });
            return;
        }

        res.status(200).json({
            message: "OK"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Notification error"
        });
    }
};