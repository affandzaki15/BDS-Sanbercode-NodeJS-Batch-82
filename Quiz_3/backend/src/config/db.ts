import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error('MONGO_URI belum diatur pada file .env');
  }

  await mongoose.connect(uri);
  console.log('MongoDB connected successfully');
};

export default connectDB;
