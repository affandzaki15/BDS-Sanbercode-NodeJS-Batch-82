import mongoose from 'mongoose';

const campaignSchema = new mongoose.Schema({
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Creator wajib diisi']
  },
  title: {
    type: String,
    required: [true, 'Title wajib diisi'],
    trim: true,
    minlength: [6, 'Title minimal 6 karakter']
  },
  description: {
    type: String,
    required: [true, 'Description wajib diisi'],
    trim: true,
    minlength: [10, 'Description minimal 10 karakter']
  },
  goal: {
    type: Number,
    required: [true, 'Goal wajib diisi'],
    min: [1, 'Goal harus lebih dari 0']
  },
  collected: {
    type: Number,
    default: 0,
    min: [0, 'Collected tidak boleh negatif']
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'canceled'],
    default: 'active'
  },
  image: {
    type: String,
    trim: true
  },
  endDate: {
    type: Date,
    required: [true, 'End date wajib diisi'],
    validate: {
      validator: value => value instanceof Date && value.getTime() > Date.now(),
      message: 'End date harus berupa tanggal di masa depan'
    }
  }
}, { timestamps: true });

const Campaign = mongoose.model('Campaign', campaignSchema);
export default Campaign;
