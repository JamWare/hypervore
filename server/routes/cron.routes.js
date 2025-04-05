import express from 'express';
import youtubeFetcher from '../cron/youtube-fetcher.js';

const router = express.Router();

/**
 * @route   POST /api/cron/fetch/trending
 * @desc    Manually trigger trending videos fetch
 * @access  Private (TODO: Add authentication in future)
 */
router.post('/fetch/trending', async (req, res, next) => {
  try {
    const { maxResults = 50 } = req.body;
    
    console.log('[Manual Trigger] Fetching trending videos...');
    const videos = await youtubeFetcher.fetchTrendingVideosForStorage({
      maxResults: parseInt(maxResults, 10)
    });
    
    // TODO: Store videos in database (will be implemented in step #6)
    
    res.json({
      success: true,
      message: 'Trending videos fetch completed',
      count: videos.length
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   POST /api/cron/fetch/categories
 * @desc    Manually trigger category videos fetch
 * @access  Private (TODO: Add authentication in future)
 */
router.post('/fetch/categories', async (req, res, next) => {
  try {
    console.log('[Manual Trigger] Fetching videos by categories...');
    const videos = await youtubeFetcher.fetchVideosByCategories();
    
    // TODO: Store videos in database (will be implemented in step #6)
    
    res.json({
      success: true,
      message: 'Category videos fetch completed',
      count: videos.length
    });
  } catch (error) {
    next(error);
  }
});

export default router; 