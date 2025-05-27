import UserInteraction, {
  type IUserInteraction,
} from "../models/UserInteraction.js";
import type { FilterQuery } from "mongoose";

export class UserInteractionRepository {
  /**
   * Record a user interaction with a video
   * @param videoId - The MongoDB ID of the video
   * @param interactionType - The interaction type
   * @param sessionId - Session ID for tracking anonymous users
   * @returns The created interaction document
   */
  async recordInteraction(
    videoId: string,
    interactionType: "underhyped" | "overhyped",
    sessionId: string
  ): Promise<IUserInteraction> {
    // Create interaction data
    const interactionData = {
      videoId,
      interactionType,
      sessionId,
    };

    // For underhyped/overhyped actions, we want to ensure a user can only perform one action
    // This means removing any existing underhyped/overhyped before adding a new one
    // Create a filter to find existing contradictory interactions
    const filter: FilterQuery<IUserInteraction> = {
      videoId,
      sessionId,
      interactionType: { $in: ["underhyped", "overhyped"] },
    };

    // Remove existing contradictory interactions
    await UserInteraction.deleteMany(filter);

    // Create the new interaction
    const interaction = new UserInteraction(interactionData);
    return interaction.save();
  }

  /**
   * Get interactions for a specific video
   * @param videoId - The MongoDB ID of the video
   * @returns Object with counts of each interaction type
   */
  async getInteractionsForVideo(videoId: string): Promise<{
    underhypeds: number;
    overhypeds: number;
    views: number;
    skips: number;
  }> {
    // Use aggregation to count interactions by type
    const aggregationResult = await UserInteraction.aggregate([
      { $match: { videoId: videoId } },
      { $group: { _id: "$interactionType", count: { $sum: 1 } } },
    ]);

    // Initialize counts
    const result = {
      underhypeds: 0,
      overhypeds: 0,
      views: 0,
      skips: 0,
    };

    // Populate counts from aggregation result
    aggregationResult.forEach((item) => {
      if (item._id === "underhyped") result.underhypeds = item.count;
      else if (item._id === "overhyped") result.overhypeds = item.count;
      else if (item._id === "view") result.views = item.count;
      else if (item._id === "skip") result.skips = item.count;
    });

    return result;
  }

  /**
   * Get session interactions with a specific video
   * @param videoId - The MongoDB ID of the video
   * @param sessionId - The session ID
   * @returns Object with session's interactions
   */
  async getSessionInteractions(
    videoId: string,
    sessionId: string
  ): Promise<{
    underhypedd: boolean;
    overhypedd: boolean;
    viewed: boolean;
  }> {
    // Find all interactions for this session and video
    const interactions = await UserInteraction.find({
      videoId,
      sessionId,
    });

    // Initialize result
    const result = {
      underhypedd: false,
      overhypedd: false,
      viewed: false,
    };

    // Populate result from interactions
    interactions.forEach((interaction) => {
      if (interaction.interactionType === "underhyped")
        result.underhypedd = true;
      else if (interaction.interactionType === "overhyped")
        result.overhypedd = true;
    });

    return result;
  }

  /**
   * Delete all interactions for a specific video
   * @param videoId - The MongoDB ID of the video
   * @returns Number of interactions deleted
   */
  async deleteInteractionsForVideo(videoId: string): Promise<number> {
    const result = await UserInteraction.deleteMany({ videoId });
    return result.deletedCount;
  }

  /**
   * Find videos most underhypedd by a specific session
   * @param sessionId - The session ID
   * @param limit - Maximum number of interactions to return
   * @returns Array of interaction documents
   */
  async findSessionUnderhypedVideos(
    sessionId: string,
    limit = 20
  ): Promise<IUserInteraction[]> {
    return UserInteraction.find({
      sessionId,
      interactionType: "underhyped",
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("videoId"); // This will populate the video details
  }

  /**
   * Find sessions that underhyped a specific video
   * @param videoId - The MongoDB ID of the video
   * @param limit - Maximum number of interactions to return
   * @returns Array of interaction documents
   */
  async findSessionsWhoUnderhypedVideo(
    videoId: string,
    limit = 20
  ): Promise<IUserInteraction[]> {
    return UserInteraction.find({
      videoId,
      interactionType: "underhyped",
    })
      .sort({ createdAt: -1 })
      .limit(limit);
  }
}

// Export singleton instance
export const userInteractionRepository = new UserInteractionRepository();
