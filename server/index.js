import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
// Database connection
import { connectDB } from './db/connection.js';

// Import routes
import routes from './routes/index.js';

// Import error handling middleware
import { errorHandler, notFound } from './middleware/errorHandler.js';
// Database connection
connectDB();

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Apply routes
app.use('/api', routes);

// Root route
app.get('/', (req, res) => {
  res.send('Social Media Search API is running!');
});


// Apply error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app; 