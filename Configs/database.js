import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export const connectMongoDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ ********Backend Server Connected******************');
  } catch (error) {
    console.error('❌ ********MongoDB Connection Failed:********', error.message);
  }
};
