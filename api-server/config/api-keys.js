import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

export const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY;

// Validate that required API keys are present
if (!YOUTUBE_API_KEY) {
  console.error('ERROR: Missing YOUTUBE_API_KEY in environment variables');
  process.exit(1);
}

export default {
  YOUTUBE_API_KEY
}; 