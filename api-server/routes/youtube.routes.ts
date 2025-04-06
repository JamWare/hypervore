import express from 'express';
import type { Router, Request, Response, NextFunction } from 'express';

// Import service functions and the specific video type
import * as youtubeService from '../services/youtube.service.js';
import type { TransformedVideo } from '../services/youtube.service.js';

const router: Router = express.Router();

/**
 * @route   GET /api/youtube/trending
 * @desc    Get trending videos from YouTube
 * @access  Public
 */
router.get('/trending', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Type query parameters. Assert as string or provide defaults.
    const maxResultsStr = (req.query.maxResults as string) || '10';
    const regionCode = (req.query.regionCode as string) || 'US';
    
    // Use the specific TransformedVideo type
    const videos: TransformedVideo[] = await youtubeService.fetchTrendingVideos({
      maxResults: parseInt(maxResultsStr, 10),
      regionCode
    });
    
    res.json({
      success: true,
      count: videos.length,
      data: videos
    });
  } catch (error) {
    next(error); // Let the central error handler manage it
  }
});

/**
 * @route   GET /api/youtube/search
 * @desc    Search videos on YouTube
 * @access  Public
 */
router.get('/search', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Type query parameters
    const query = req.query.query as string | undefined;
    const maxResultsStr = (req.query.maxResults as string) || '10';
    const regionCode = (req.query.regionCode as string) || 'US';
    
    if (!query) {
      // Use return to prevent further execution
      res.status(400).json({
        success: false,
        error: 'Search query is required'
      });
      return; // Explicit return after sending response
    }
    
    // Use the specific TransformedVideo type
    const videos: TransformedVideo[] = await youtubeService.searchVideos({
      query,
      maxResults: parseInt(maxResultsStr, 10),
      regionCode
    });
    
    res.json({
      success: true,
      count: videos.length,
      data: videos
    });
  } catch (error) {
    next(error); // Central error handling
  }
});

export default router; 