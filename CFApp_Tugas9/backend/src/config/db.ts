import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error('MONGO_URI belum diatur di file .env');
  }

  await mongoose.connect(mongoUri);
  console.log('MongoDB connected successfully');
};

export default connectDB;
