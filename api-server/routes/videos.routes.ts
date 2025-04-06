import express from 'express';
import type { Router, Request, Response, NextFunction } from 'express';
import { videoRepository, type VideoFilterOptions, type VideoPaginationOptions } from '../repositories/VideoRepository.js';
import { videosController } from '../controllers/videos.controller.js';

const router: Router = express.Router();

/**
 * @route   GET /api/videos
 * @desc    Get videos with filtering and pagination
 * @access  Public
 */
router.get('/', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Parse filter options from query parameters
    const filters: VideoFilterOptions = {};
    
    if (req.query.source) filters.source = req.query.source as string;
    if (req.query.categoryId) filters.categoryId = req.query.categoryId as string;
    if (req.query.channelId) filters.channelId = req.query.channelId as string;
    if (req.query.search) filters.search = req.query.search as string;
    
    // Parse date filters
    if (req.query.fromDate) {
      filters.fromDate = new Date(req.query.fromDate as string);
    }
    if (req.query.toDate) {
      filters.toDate = new Date(req.query.toDate as string);
    }
    
    // Parse numeric filters
    if (req.query.minViews) {
      filters.minViews = parseInt(req.query.minViews as string, 10);
    }
    if (req.query.minLikes) {
      filters.minLikes = parseInt(req.query.minLikes as string, 10);
    }
    
    // Parse pagination options
    const paginationOptions: VideoPaginationOptions = {};
    
    if (req.query.page) {
      paginationOptions.page = parseInt(req.query.page as string, 10);
    }
    if (req.query.limit) {
      paginationOptions.limit = parseInt(req.query.limit as string, 10);
    }
    if (req.query.sortBy) {
      paginationOptions.sortBy = req.query.sortBy as string;
    }
    if (req.query.sortDirection) {
      paginationOptions.sortDirection = (req.query.sortDirection as string).toLowerCase() === 'asc' ? 'asc' : 'desc';
    }
    
    // Get videos with filters and pagination
    const result = await videoRepository.getVideos(filters, paginationOptions);
    
    res.json({
      success: true,
      ...result,
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/videos/trending
 * @desc    Get trending videos
 * @access  Public
 */
router.get('/trending', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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
router.get('/category/:categoryId', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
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

/**
 * @route   GET /api/videos/:id
 * @desc    Get a single video by ID
 * @access  Public
 */
router.get('/:id', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Get video ID from path parameter
    const videoId = req.params.id;
    
    // Find video by ID
    const video = await videoRepository.findById(videoId);
    
    if (!video) {
      res.status(404).json({
        success: false,
        message: 'Video not found',
      });
      return;
    }
    
    res.json({
      success: true,
      video,
    });
    
  } catch (error) {
    next(error);
  }
});

// GET /api/videos/stats - Get video statistics
router.get('/stats', videosController.getVideoStats);

export default router; 