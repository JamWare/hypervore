import express from 'express';
import type { Router, Request, Response, NextFunction } from 'express';
import { userInteractionRepository } from '../repositories/UserInteractionRepository.js';
import { videoRepository } from '../repositories/VideoRepository.js';
import { interactionsController } from '../controllers/interactions.controller.js';

const router: Router = express.Router();

/**
 * @route   POST /api/interactions/:videoId
 * @desc    Record a user interaction with a video
 * @access  Public
 */
router.post('/:videoId', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { videoId } = req.params;
    const { action } = req.body;
    
    // Validate action
    if (!action || !['like', 'dislike', 'skip', 'view'].includes(action)) {
      res.status(400).json({
        success: false,
        message: 'Invalid action. Must be one of: like, dislike, skip, view',
      });
      return;
    }
    
    // Validate that video exists
    const video = await videoRepository.findById(videoId);
    if (!video) {
      res.status(404).json({
        success: false,
        message: 'Video not found',
      });
      return;
    }
    
    // Get user identifiers
    const userId = req.body.userId || undefined; // Would come from auth middleware in the future
    const ipAddress = req.ip || req.socket.remoteAddress || undefined;
    
    if (!userId && !ipAddress) {
      res.status(400).json({
        success: false,
        message: 'Could not identify user',
      });
      return;
    }
    
    // Record the interaction
    const interaction = await userInteractionRepository.recordInteraction(
      videoId,
      action as 'like' | 'dislike' | 'skip' | 'view',
      userId,
      ipAddress
    );
    
    res.json({
      success: true,
      message: `${action} recorded successfully`,
      interaction: {
        id: interaction.id,
        videoId: interaction.videoId,
        action: interaction.action,
        createdAt: interaction.createdAt,
      },
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/interactions/:videoId/stats
 * @desc    Get interaction statistics for a video
 * @access  Public
 */
router.get('/:videoId/stats', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { videoId } = req.params;
    
    // Validate that video exists
    const video = await videoRepository.findById(videoId);
    if (!video) {
      res.status(404).json({
        success: false,
        message: 'Video not found',
      });
      return;
    }
    
    // Get interaction stats
    const stats = await userInteractionRepository.getInteractionsForVideo(videoId);
    
    res.json({
      success: true,
      videoId,
      stats,
    });
    
  } catch (error) {
    next(error);
  }
});

/**
 * @route   GET /api/interactions/:videoId/user
 * @desc    Get a user's interactions with a video
 * @access  Public (would be private with auth in the future)
 */
router.get('/:videoId/user', async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { videoId } = req.params;
    const userId = req.query.userId as string;
    
    // For now, require userId in query params; in future this would come from auth
    if (!userId) {
      res.status(400).json({
        success: false,
        message: 'userId is required',
      });
      return;
    }
    
    // Validate that video exists
    const video = await videoRepository.findById(videoId);
    if (!video) {
      res.status(404).json({
        success: false,
        message: 'Video not found',
      });
      return;
    }
    
    // Get user's interactions with this video
    const interactions = await userInteractionRepository.getUserInteractions(videoId, userId);
    
    res.json({
      success: true,
      videoId,
      userId,
      interactions,
    });
    
  } catch (error) {
    next(error);
  }
});

// POST /api/interactions - Record a like/dislike interaction
router.post('/', interactionsController.recordInteraction);

// GET /api/interactions - Get user's interaction history
router.get('/', interactionsController.getUserInteractions);

// GET /api/interactions/stats - Get interaction statistics
router.get('/stats', interactionsController.getInteractionStats);

export default router; 