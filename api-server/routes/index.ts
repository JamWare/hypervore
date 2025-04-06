import express from 'express';
import type { Router, Request, Response } from 'express';

// Ensure .js extension is present
import youtubeRoutes from './youtube.routes.js';
import cronRoutes from './cron.routes.js';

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

export default router; 