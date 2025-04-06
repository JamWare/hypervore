import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Define the type for the API key
export const YOUTUBE_API_KEY: string | undefined = process.env.YOUTUBE_API_KEY;

// Validate that required API keys are present
if (!YOUTUBE_API_KEY) {
  console.error('FATAL ERROR: Missing YOUTUBE_API_KEY in environment variables. Please check your .env file.');
  process.exit(1); // Exit if the key is missing
}

// We can now assert that YOUTUBE_API_KEY is a string after the check
export const config = {
  YOUTUBE_API_KEY: YOUTUBE_API_KEY as string
};

// Default export might not be needed if you import named exports
// export default config; 