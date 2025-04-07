// Load environment variables first
import dotenv from 'dotenv';
import express from 'express';
// Use 'import type' for types used only in type annotations
import type { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
// Add .js extensions for NodeNext module resolution
import { connectDB, isConnected } from './db/connection.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './utils/errorHandler.js';
import { initializeCronJobs } from './cron/index.js';
import videosRoutes from './routes/videos.routes.js';
import interactionsRoutes from './routes/interactions.routes.js';
import type http from 'http';

// Initialize environment
dotenv.config();

// Initialize Express app
const app: Express = express();
const PORT: number = parseInt(process.env.API_PORT || '3001', 10);
const FRONTEND_URL: string = process.env.FRONTEND_URL || 'http://localhost:3000';

// Middleware
app.use(cors({
  origin: FRONTEND_URL,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let runningServerInstance: http.Server | null = null;

const startServer = async () => {
  try {
    // Only connect if we're not already connected
    if (!isConnected()) {
      await connectDB();
    }
    initializeCronJobs();

    const port = process.env.API_PORT || 3001;
    runningServerInstance = app.listen(port, () => {
      console.log(`🚀 API Server listening on port ${port}`);
    });
    return runningServerInstance;
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1); // Only exit in non-test environments
    } else {
      throw error; // Re-throw error in test environment
    }
  }
};

// Function to get the current server instance (for testing)
const getServerInstance = () => runningServerInstance;

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

// Root route with API information
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'Social Media Search API',
    version: '1.0.0',
    description: 'API for fetching and interacting with social media content',
    endpoints: {
      health: '/api/health',
      youtube: '/api/youtube/trending',
      cron: '/api/cron/fetch/trending',
      videos: '/api/videos',
      interactions: '/api/interactions/:videoId'
    },
    frontend: FRONTEND_URL
  });
});

// API routes
app.use('/api', routes);
app.use('/api/videos', videosRoutes);
app.use('/api/interactions', interactionsRoutes);

// API health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'success',
    message: 'API is healthy',
    timestamp: new Date().toISOString(),
    port: PORT
  });
});

// Apply error handling middleware
// Use specific types for middleware
app.use(notFound as (req: Request, res: Response, next: NextFunction) => void);
// Type the error parameter as Error or unknown for better type safety
app.use(errorHandler as (err: Error, req: Request, res: Response, next: NextFunction) => void);

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Handle unhandled promise rejections
// Use 'unknown' for reason and promise types
process.on('unhandledRejection', (reason: unknown, promise: Promise<unknown>) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

export { app, startServer, getServerInstance }; 