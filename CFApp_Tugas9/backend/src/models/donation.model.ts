import mongoose, { type Document, type Model, type Types } from 'mongoose';

export type DonationStatus = 'pending' | 'success' | 'failed';

export interface IDonation {
  invoice: string;
  campaign: Types.ObjectId;
  donor: Types.ObjectId;
  amount: number;
  message?: string;
  status: DonationStatus;
  snapToken: string;
  transactionId: string;
  paymentMethod: string;
}

export interface IDonationDocument extends IDonation, Document {}

const donationSchema = new mongoose.Schema<IDonationDocument>({
  invoice: { type: String, required: true, unique: true, trim: true },
  campaign: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true },
  donor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true, min: 1 },
  message: { type: String, trim: true },
  status: { type: String, enum: ['pending', 'success', 'failed'], default: 'pending' },
  snapToken: { type: String, required: true, trim: true },
  transactionId: { type: String, required: true, trim: true },
  paymentMethod: { type: String, required: true, trim: true }
}, { timestamps: true });

const Donation: Model<IDonationDocument> =
  mongoose.model<IDonationDocument>('Donation', donationSchema);

export default Donation;
