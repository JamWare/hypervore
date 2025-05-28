import type { Request, Response } from "express";
import mongoose from "mongoose";
import UserInteraction from "../models/UserInteraction.js";
import { Video } from "../models/Video.js";

interface InteractionBody {
  videoId: string;
  interactionType: "underhyped" | "overhyped";
}

export const interactionsController = {
  async recordInteraction(
    req: Request<Record<string, never>, unknown, InteractionBody>,
    res: Response
  ) {
    try {
      const { videoId, interactionType } = req.body;
      const sessionId = req.headers["x-session-id"] as string;

      if (!sessionId) {
        return res.status(400).json({ error: "Session ID is required" });
      }

      if (!mongoose.Types.ObjectId.isValid(videoId)) {
        return res.status(400).json({ error: "Invalid video ID" });
      }

      // Check if video exists
      const video = await Video.findById(videoId);
      if (!video) {
        return res.status(404).json({ error: "Video not found" });
      }

      // Create or update the interaction
      const interaction = await UserInteraction.findOneAndUpdate(
        { sessionId, videoId: new mongoose.Types.ObjectId(videoId) },
        { interactionType },
        { upsert: true, new: true }
      );

      res.json({ data: interaction });
    } catch (err) {
      console.error("Failed to record interaction:", err);
      if (err instanceof mongoose.Error.ValidationError) {
        return res.status(400).json({ error: "Invalid interaction data" });
      }
      res.status(500).json({ error: "Failed to record interaction" });
    }
  },

  async getUserInteractions(req: Request, res: Response) {
    try {
      const sessionId = req.headers["x-session-id"] as string;

      if (!sessionId) {
        return res.status(400).json({ error: "Session ID is required" });
      }

      const interactions = await UserInteraction.find({ sessionId })
        .sort({ createdAt: -1 })
        .populate("videoId", "title thumbnail source sourceId")
        .lean();

      res.json({ data: interactions });
    } catch (err) {
      console.error("Failed to fetch user interactions:", err);
      res.status(500).json({ error: "Failed to fetch user interactions" });
    }
  },

  async getInteractionStats(req: Request, res: Response) {
    try {
      const stats = await UserInteraction.aggregate([
        {
          $group: {
            _id: "$interactionType",
            count: { $sum: 1 },
            uniqueUsers: { $addToSet: "$sessionId" },
          },
        },
        {
          $project: {
            _id: 0,
            type: "$_id",
            count: 1,
            uniqueUsers: { $size: "$uniqueUsers" },
          },
        },
      ]);

      res.json({ data: stats });
    } catch (err) {
      console.error("Failed to fetch interaction statistics:", err);
      res.status(500).json({ error: "Failed to fetch interaction statistics" });
    }
  },
};
