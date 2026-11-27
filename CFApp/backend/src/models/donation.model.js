import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema({
  invoice: {
    type: String,
    required: [true, 'Invoice wajib diisi'],
    unique: true,
    trim: true
  },
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: [true, 'Campaign wajib diisi']
  },
  donor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Donor wajib diisi']
  },
  amount: {
    type: Number,
    required: [true, 'Amount wajib diisi'],
    min: [1, 'Amount harus lebih dari 0']
  },
  message: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'success', 'failed'],
    default: 'pending'
  },
  snapToken: {
    type: String,
    required: [true, 'SnapToken wajib diisi'],
    trim: true
  },
  transactionId: {
    type: String,
    required: [true, 'TransactionId wajib diisi'],
    trim: true
  },
  paymentMethod: {
    type: String,
    required: [true, 'PaymentMethod wajib diisi'],
    trim: true
  }
}, { timestamps: true });

const Donation = mongoose.model('Donation', donationSchema);
export default Donation;
