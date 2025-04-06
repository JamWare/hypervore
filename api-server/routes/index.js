import express from 'express';
import youtubeRoutes from './youtube.routes.js';
import cronRoutes from './cron.routes.js';

const router = express.Router();

router.get('/health', (req, res) => {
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