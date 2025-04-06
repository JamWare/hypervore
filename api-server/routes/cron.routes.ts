import express from 'express';
import type { Router, Request, Response, NextFunction } from 'express';

import { fetchTrendingVideosForStorage, fetchVideosByCategories } from '../cron/youtube-fetcher.js';
import type { FormattedVideo } from '../cron/youtube-fetcher.js';

const router: Router = express.Router();

/**
 * @route   POST /api/cron/fetch/trending
 * @desc    Manually trigger trending videos fetch
 * @access  Private (TODO: Add authentication in future)
 */
router.post('/fetch/trending', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Type request body, provide default if needed
    const maxResults = (req.body.maxResults as number | undefined) || 50;
    
    console.log('[Manual Trigger] Fetching trending videos...');
    const videos: FormattedVideo[] = await fetchTrendingVideosForStorage({
      maxResults: maxResults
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
router.post('/fetch/categories', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    console.log('[Manual Trigger] Fetching videos by categories...');
    const videos: FormattedVideo[] = await fetchVideosByCategories();
    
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