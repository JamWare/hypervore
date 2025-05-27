import express from "express";
import type { Router, Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { userInteractionRepository } from "../repositories/UserInteractionRepository.js";
import { videoRepository } from "../repositories/VideoRepository.js";
import { interactionsController } from "../controllers/interactions.controller.js";
import rateLimit from "express-rate-limit";

const router: Router = express.Router();

// Define rate limiter options
const interactionsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each session to 100 requests per windowMs
  message:
    "Too many requests from this session, please try again after 15 minutes",
  headers: true, // Send rate limit headers with response
  // Use x-session-id as the key for rate limiting, fallback to IP if header missing
  keyGenerator: (req: Request): string => {
    const sessionId = req.headers["x-session-id"] as string;
    // Fallback to IP (ensure it exists and is a string, provide default if necessary)
    const ip = req.ip || "unknown-ip";
    return sessionId ? sessionId : ip;
  },
  // Skip rate limiting if session ID is not present (it will be caught by validation later)
  skip: (req: Request) => !req.headers["x-session-id"],
});

// Apply the rate limiter to all interaction routes
router.use(interactionsLimiter);

/**
 * @route   POST /api/interactions/:videoId
 * @desc    Record a user interaction with a video
 * @access  Public
 */
router.post(
  "/:videoId",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { videoId } = req.params;
      const { action, sessionId } = req.body;

      console.log("🔍 Backend received interaction request:", {
        videoId,
        action,
        sessionId,
        isValidObjectId: mongoose.Types.ObjectId.isValid(videoId),
      });

      // Validate action
      if (!action || !["underhyped", "overhyped"].includes(action)) {
        console.log("❌ Invalid action:", action);
        res.status(400).json({
          success: false,
          message: "Invalid action. Must be one of: underhyped, overhyped",
        });
        return;
      }

      // Validate sessionId
      if (!sessionId) {
        console.log("❌ Missing sessionId");
        res.status(400).json({
          success: false,
          message: "Session ID is required",
        });
        return;
      }

      // Validate videoId format
      if (!mongoose.Types.ObjectId.isValid(videoId)) {
        console.log("❌ Invalid videoId format:", videoId);
        res.status(400).json({
          success: false,
          message: "Invalid video ID format. Must be a valid MongoDB ObjectId",
        });
        return;
      }

      // Validate that video exists
      const video = await videoRepository.findById(videoId);
      if (!video) {
        console.log("❌ Video not found:", videoId);
        res.status(404).json({
          success: false,
          message: "Video not found",
        });
        return;
      }

      // Record the interaction
      const interaction = await userInteractionRepository.recordInteraction(
        videoId,
        action as "underhyped" | "overhyped",
        sessionId
      );

      res.json({
        success: true,
        message: `${action} recorded successfully`,
        interaction: {
          videoId: interaction.videoId,
          interactionType: interaction.interactionType,
          sessionId: interaction.sessionId,
          createdAt: interaction.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/interactions/:videoId/stats
 * @desc    Get interaction statistics for a video
 * @access  Public
 */
router.get(
  "/:videoId/stats",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { videoId } = req.params;

      // Validate that video exists
      const video = await videoRepository.findById(videoId);
      if (!video) {
        res.status(404).json({
          success: false,
          message: "Video not found",
        });
        return;
      }

      // Get interaction stats
      const stats = await userInteractionRepository.getInteractionsForVideo(
        videoId
      );

      res.json({
        success: true,
        videoId,
        stats,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/interactions/:videoId/user
 * @desc    Get a user's interactions with a video
 * @access  Public (would be private with auth in the future)
 */
router.get(
  "/:videoId/user",
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { videoId } = req.params;
      const userId = req.query.userId as string;

      // For now, require userId in query params; in future this would come from auth
      if (!userId) {
        res.status(400).json({
          success: false,
          message: "userId is required",
        });
        return;
      }

      // Validate that video exists
      const video = await videoRepository.findById(videoId);
      if (!video) {
        res.status(404).json({
          success: false,
          message: "Video not found",
        });
        return;
      }

      // Get user's interactions with this video
      const interactions = await userInteractionRepository.getUserInteractions(
        videoId,
        userId
      );

      res.json({
        success: true,
        videoId,
        userId,
        interactions,
      });
    } catch (error) {
      next(error);
    }
  }
);

// POST /api/interactions - Record a new interaction (like/dislike)
router.post(
  "/",
  async (
    req: Request<
      Record<string, never>,
      unknown,
      { videoId: string; interactionType: "like" | "dislike" }
    >,
    res: Response
  ) => {
    await interactionsController.recordInteraction(req, res);
  }
);

// GET /api/interactions - Get interaction history for the current session
router.get("/", async (req: Request, res: Response) => {
  await interactionsController.getUserInteractions(req, res);
});

// GET /api/interactions/stats - Get aggregated interaction statistics
router.get("/stats", async (req: Request, res: Response) => {
  await interactionsController.getInteractionStats(req, res);
});

export default router;
