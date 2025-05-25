import UserInteraction, {
  type IUserInteraction,
} from "../models/UserInteraction.js";
import type { FilterQuery } from "mongoose";

export class UserInteractionRepository {
  /**
   * Record a user interaction with a video
   * @param videoId - The MongoDB ID of the video
   * @param action - The interaction type
   * @param userId - Optional user ID for authenticated users
   * @param ipAddress - Optional IP address for tracking anonymous users
   * @returns The created interaction document
   */
  async recordInteraction(
    videoId: string,
    action: "underhyped" | "overhyped" | "skip" | "view",
    userId?: string,
    ipAddress?: string
  ): Promise<IUserInteraction> {
    // Create interaction data
    const interactionData = {
      videoId,
      action,
      userId,
      ipAddress,
    };

    // For underhyped/overhyped actions, we want to ensure a user can only perform one action
    // This means removing any existing underhyped/overhyped before adding a new one
    if (action === "underhyped" || action === "overhyped") {
      // Create a filter to find existing contradictory interactions
      const filter: FilterQuery<IUserInteraction> = {
        videoId,
        action: { $in: ["underhyped", "overhyped"] },
      };

      // Add user identifier to filter
      if (userId) {
        filter.userId = userId;
      } else if (ipAddress) {
        filter.ipAddress = ipAddress;
      } else {
        throw new Error("Either userId or ipAddress must be provided");
      }

      // Remove existing contradictory interactions
      await UserInteraction.deleteMany(filter);
    }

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
      { $group: { _id: "$action", count: { $sum: 1 } } },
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
   * Get user interactions with a specific video
   * @param videoId - The MongoDB ID of the video
   * @param userId - The user ID
   * @returns Object with user's interactions
   */
  async getUserInteractions(
    videoId: string,
    userId: string
  ): Promise<{
    underhypedd: boolean;
    overhypedd: boolean;
    viewed: boolean;
  }> {
    // Find all interactions for this user and video
    const interactions = await UserInteraction.find({
      videoId,
      userId,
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
   * Find videos most underhypedd by a specific user
   * @param userId - The user ID
   * @param limit - Maximum number of interactions to return
   * @returns Array of interaction documents
   */
  async findUserunderhypeddVideos(
    userId: string,
    limit = 20
  ): Promise<IUserInteraction[]> {
    return UserInteraction.find({
      userId,
      action: "underhyped",
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate("videoId"); // This will populate the video details
  }

  /**
   * Find users who underhypedd a specific video
   * @param videoId - The MongoDB ID of the video
   * @param limit - Maximum number of interactions to return
   * @returns Array of interaction documents
   */
  async findUsersWhounderhypeddVideo(
    videoId: string,
    limit = 20
  ): Promise<IUserInteraction[]> {
    return UserInteraction.find({
      videoId,
      action: "underhyped",
    })
      .sort({ createdAt: -1 })
      .limit(limit);
  }
}

// Export singleton instance
export const userInteractionRepository = new UserInteractionRepository();
