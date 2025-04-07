import mongoose from 'mongoose';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const isConnected = () => mongoose.connection.readyState === 1;

export const connectDB = async (): Promise<void> => {
  // If we're already connected, don't try to connect again
  if (isConnected()) {
    return;
  }

  // Define the variable name clearly
  const mongoConnectionString = process.env.MONGO_URI;

  if (!mongoConnectionString) {
    console.error('MONGO_URI is not defined in the environment variables');
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    } else {
      // In tests, setup.ts should set process.env.MONGO_URI from mongodb-memory-server
      throw new Error('MONGO_URI is not defined. Check test setup (setup.ts).');
    }
  }

  try {
    // Use the defined variable here
    await mongoose.connect(mongoConnectionString);
    if (process.env.NODE_ENV !== 'test') {
      console.log('MongoDB connected successfully');
    }
  } catch (error) {
    console.error('MongoDB connection error:', error as unknown);
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    } else {
      throw error;
    }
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