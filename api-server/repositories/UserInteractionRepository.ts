import UserInteraction, { type UserInteractionDocument } from '../models/UserInteraction.js';
import type { FilterQuery } from 'mongoose';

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
    action: 'like' | 'dislike' | 'skip' | 'view',
    userId?: string,
    ipAddress?: string
  ): Promise<UserInteractionDocument> {
    // Create interaction data
    const interactionData = {
      videoId,
      action,
      userId,
      ipAddress,
    };

    // For like/dislike actions, we want to ensure a user can only perform one action
    // This means removing any existing like/dislike before adding a new one
    if (action === 'like' || action === 'dislike') {
      // Create a filter to find existing contradictory interactions
      const filter: FilterQuery<UserInteractionDocument> = {
        videoId,
        action: { $in: ['like', 'dislike'] },
      };

      // Add user identifier to filter
      if (userId) {
        filter.userId = userId;
      } else if (ipAddress) {
        filter.ipAddress = ipAddress;
      } else {
        throw new Error('Either userId or ipAddress must be provided');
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
    likes: number;
    dislikes: number;
    views: number;
    skips: number;
  }> {
    // Use aggregation to count interactions by type
    const aggregationResult = await UserInteraction.aggregate([
      { $match: { videoId: videoId } },
      { $group: { _id: '$action', count: { $sum: 1 } } },
    ]);

    // Initialize counts
    const result = {
      likes: 0,
      dislikes: 0,
      views: 0,
      skips: 0,
    };

    // Populate counts from aggregation result
    aggregationResult.forEach((item) => {
      if (item._id === 'like') result.likes = item.count;
      else if (item._id === 'dislike') result.dislikes = item.count;
      else if (item._id === 'view') result.views = item.count;
      else if (item._id === 'skip') result.skips = item.count;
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
    liked: boolean;
    disliked: boolean;
    viewed: boolean;
  }> {
    // Find all interactions for this user and video
    const interactions = await UserInteraction.find({
      videoId,
      userId,
    });

    // Initialize result
    const result = {
      liked: false,
      disliked: false,
      viewed: false,
    };

    // Populate result from interactions
    interactions.forEach((interaction) => {
      if (interaction.action === 'like') result.liked = true;
      else if (interaction.action === 'dislike') result.disliked = true;
      else if (interaction.action === 'view') result.viewed = true;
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
   * Find videos most liked by a specific user
   * @param userId - The user ID
   * @param limit - Maximum number of interactions to return
   * @returns Array of interaction documents
   */
  async findUserLikedVideos(userId: string, limit = 20): Promise<UserInteractionDocument[]> {
    return UserInteraction.find({
      userId,
      action: 'like',
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('videoId'); // This will populate the video details
  }

  /**
   * Find users who liked a specific video
   * @param videoId - The MongoDB ID of the video
   * @param limit - Maximum number of interactions to return
   * @returns Array of interaction documents
   */
  async findUsersWhoLikedVideo(videoId: string, limit = 20): Promise<UserInteractionDocument[]> {
    return UserInteraction.find({
      videoId,
      action: 'like',
    })
      .sort({ createdAt: -1 })
      .limit(limit);
  }
}

// Export singleton instance
export const userInteractionRepository = new UserInteractionRepository(); 