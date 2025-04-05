import express from 'express';
import youtubeService from '../services/youtube.service.js';

const router = express.Router();

/**
 * @route   GET /api/youtube/trending
 * @desc    Get trending videos from YouTube
 * @access  Public
 */
router.get('/trending', async (req, res, next) => {
  try {
    const { maxResults = 10, regionCode = 'US' } = req.query;
    
    const videos = await youtubeService.fetchTrendingVideos({
      maxResults: parseInt(maxResults, 10),
      regionCode
    });
    
    res.json({
      success: true,
      count: videos.length,
      data: videos
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/youtube/search
 * @desc    Search videos on YouTube
 * @access  Public
 */
router.get('/search', async (req, res, next) => {
  try {
    const { query, maxResults = 10, regionCode = 'US' } = req.query;
    
    if (!query) {
      return res.status(400).json({
        success: false,
        error: 'Search query is required'
      });
    }
    
    const videos = await youtubeService.searchVideos({
      query,
      maxResults: parseInt(maxResults, 10),
      regionCode
    });
    
    res.json({
      success: true,
      count: videos.length,
      data: videos
    });
  } catch (error) {
    next(error);
  }
});

export default router; 