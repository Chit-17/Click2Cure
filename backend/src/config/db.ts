import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/click2cure';

export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB database connected successfully');
    
    // Seed default shifts if none exist
    const { Shift } = await import('../models/Shift.js');
    const shiftCount = await Shift.countDocuments({});
    if (shiftCount === 0) {
      await Shift.create([
        { name: 'First Shift (Morning)', startTime: '07:00', endTime: '15:00', departmentId: null },
        { name: 'Second Shift (Evening)', startTime: '15:00', endTime: '23:00', departmentId: null },
        { name: 'Third Shift (Night)', startTime: '23:00', endTime: '07:00', departmentId: null }
      ]);
      console.log('Default shifts initialized successfully');
    }
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
};
