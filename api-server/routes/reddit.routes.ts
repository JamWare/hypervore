import { Router } from 'express';
import { redditController } from '../controllers/reddit.controller';

const router = Router();

// Reddit post fetching routes
router.get('/posts/trending', redditController.fetchTrendingPosts);
router.get('/posts/search', redditController.searchPosts);

// AI content routes
router.post('/ai-content', redditController.createAIContent);
router.get('/ai-content', redditController.getAIContent);
router.put('/ai-content/:contentId/predict', redditController.updatePrediction);

export default router;