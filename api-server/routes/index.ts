import express from 'express';
import type { Router, Request, Response } from 'express';

// Ensure .js extension is present
import youtubeRoutes from './youtube.routes.js';
import cronRoutes from './cron.routes.js';
import videosRoutes from './videos.routes.js';
import interactionsRoutes from './interactions.routes.js';
import redditRoutes from './reddit.routes.js';

const router: Router = express.Router();

router.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'API is healthy',
    timestamp: new Date().toISOString()
  });
});

// Apply YouTube routes
router.use('/youtube', youtubeRoutes);

// Apply Cron routes
router.use('/cron', cronRoutes);

// Apply Videos routes
router.use('/videos', videosRoutes);

// Apply Interactions routes
router.use('/interactions', interactionsRoutes);

// Apply Reddit routes
router.use('/reddit', redditRoutes);

export default router; 