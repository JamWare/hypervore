import express from 'express';
import type { Router, Request, Response } from 'express';
import { videoRepository } from '../repositories/VideoRepository.js';
import { videosController } from '../controllers/videos.controller.js';

const router: Router = express.Router();

// GET /api/videos - Get paginated videos with filtering
router.get('/', (req: Request, res: Response) => {
  videosController.getTopVideos(req, res);
});

// GET /api/videos/stats - Get video statistics
// Important: This needs to be before /:id route to avoid path conflict
router.get('/stats', (req: Request, res: Response) => {
  videosController.getVideoStats(req, res);
});

/**
 * @route   GET /api/videos/trending
 * @desc    Get trending videos
 * @access  Public
 */
router.get('/trending', async (req, res, next) => {
  try {
    // Parse limit from query parameter
    const limit = req.query.limit 
      ? parseInt(req.query.limit as string, 10) 
      : 20;
    
    // Get trending videos
    const videos = await videoRepository.getTrendingVideos(limit);
    
    res.json({
      success: true,
      count: videos.length,
      videos,
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/videos/category/:categoryId
 * @desc    Get videos by category
 * @access  Public
 */
router.get('/category/:categoryId', async (req, res, next) => {
  try {
    // Get category ID from path parameter
    const categoryId = req.params.categoryId;
    
    // Parse limit from query parameter
    const limit = req.query.limit 
      ? parseInt(req.query.limit as string, 10) 
      : 20;
    
    // Get videos by category
    const videos = await videoRepository.getVideosByCategory(categoryId, limit);
    
    res.json({
      success: true,
      count: videos.length,
      videos,
    });
    
  } catch (error) {
    next(error);
  }
});

// GET /api/videos/:id - Get a video by ID
// This must be the last route to avoid conflicts with other paths
router.get('/:id', (req: Request<{ id: string }>, res: Response) => {
  videosController.getVideoById(req as Request<{ id: string }>, res);
});

export default router; 