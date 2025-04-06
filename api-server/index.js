// Load environment variables first
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { connectDB } from './db/connection.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './utils/errorHandler.js';
import { initializeCronJobs } from './cron/index.js';

// Initialize environment
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.API_PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Middleware
app.use(cors({
  origin: FRONTEND_URL,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
connectDB();

// Root route with API information
app.get('/', (req, res) => {
  res.json({
    name: 'Social Media Search API',
    version: '1.0.0',
    description: 'API for fetching and interacting with social media content',
    endpoints: {
      health: '/api/health',
      youtube: '/api/youtube/trending',
      cron: '/api/cron/fetch/trending'
    },
    frontend: FRONTEND_URL
  });
});

// API routes
app.use('/api', routes);

// API health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'API is healthy',
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

// Apply error handling middleware
app.use(notFound);
app.use(errorHandler);

// Initialize cron jobs
initializeCronJobs();

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Start server
const server = app.listen(PORT, () => {
  console.log(`Express API server running on http://localhost:${PORT}`);
  console.log(`Accepting requests from frontend at ${FRONTEND_URL}`);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received. Closing HTTP server...');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
}); 