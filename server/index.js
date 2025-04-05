// Load environment variables first
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { connectDB } from './db/connection.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { initializeCronJobs } from './cron/index.js';

// Initialize environment
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
connectDB();

// Apply routes
app.use('/api', routes);

// Root route
app.get('/', (req, res) => {
  res.send('Social Media Search API is running!');
});

// Apply error handling middleware
app.use(notFound);
app.use(errorHandler);

// Initialize cron jobs
initializeCronJobs();

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app; 