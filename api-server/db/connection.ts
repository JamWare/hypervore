import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const MONGODB_URI: string = process.env.MONGODB_URI || 'mongodb://localhost:27017/social-media-search';

export const connectDB = async (): Promise<void> => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    // It's good practice to type the error, 'unknown' is safe
    console.error('MongoDB connection error:', error as unknown);
    process.exit(1); // Exit with failure
  }
};

mongoose.connection.on('disconnected', () => {
  console.log('MongoDB disconnected');
});

// Type the error parameter for the event handler
mongoose.connection.on('error', (err: Error) => {
  console.error('MongoDB connection error:', err);
});

export default mongoose; 