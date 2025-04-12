import { Video, type VideoDocument } from '../models/Video.js';
import type { FormattedVideo } from '../cron/youtube-fetcher.js';
import type { FilterQuery } from 'mongoose';

// Type for video query filters
export interface VideoFilterOptions {
  source?: string;
  categoryId?: string;
  fromDate?: Date;
  toDate?: Date;
  channelId?: string;
  search?: string;
  minViews?: number;
  minLikes?: number;
}

// Type for pagination options
export interface VideoPaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

// Type for response with pagination info
export interface PaginatedVideosResponse {
  videos: VideoDocument[];
  page: number;
  limit: number;
  totalVideos: number;
  totalPages: number;
}

export class VideoRepository {
  /**
   * Create a new video or update if it already exists
   * @param videoData - The video data to create or update
   * @returns The created or updated video document
   */
  async createOrUpdate(videoData: FormattedVideo): Promise<VideoDocument | null> {
    // Try to find an existing video with the same source and sourceId
    const filter = {
      source: videoData.source,
      sourceId: videoData.sourceId,
    };

    // Transform video data into the format expected by our schema
    const updateData = {
      ...videoData,
      // Format any fields that need special handling
      publishedAt: new Date(videoData.publishedAt),
      // Add categories array if it exists
      categories: videoData.category ? [videoData.category.name] : [],
      // Other field transformations as needed
    };

    // Use findOneAndUpdate with upsert to create or update
    const options = {
      new: true, // Return the updated document
      upsert: true, // Create if it doesn't exist
      setDefaultsOnInsert: true, // Use schema defaults for new documents
    };

    return Video.findOneAndUpdate(filter, updateData, options);
  }

  /**
   * Create many videos in bulk, updating existing ones
   * @param videosData - Array of video data to create or update
   * @returns Number of videos processed
   */
  async bulkCreateOrUpdate(videosData: FormattedVideo[]): Promise<number> {
    // For each video, prepare an upsert operation
    const operations = videosData.map((video) => ({
      updateOne: {
        filter: {
          source: video.source,
          sourceId: video.sourceId,
        },
        update: {
          ...video,
          publishedAt: new Date(video.publishedAt),
          categories: video.category ? [video.category.name] : [],
        },
        upsert: true,
      },
    }));

    if (operations.length === 0) {
      return 0;
    }

    // Execute bulk operation
    const result = await Video.bulkWrite(operations);
    
    // Return total number of modified, upserted, or matched documents
    return (
      (result.modifiedCount || 0) +
      (result.upsertedCount || 0) +
      (result.matchedCount || 0)
    );
  }

  /**
   * Find a video by its ID
   * @param id - The video ID
   * @returns The video document or null
   */
  async findById(id: string): Promise<VideoDocument | null> {
    return Video.findById(id);
  }

  /**
   * Find a video by source and sourceId
   * @param source - The source platform (e.g., 'youtube')
   * @param sourceId - The ID assigned by the source platform
   * @returns The video document or null
   */
  async findBySourceId(source: string, sourceId: string): Promise<VideoDocument | null> {
    return Video.findOne({ source, sourceId });
  }

  /**
   * Delete a video by its ID
   * @param id - The video ID
   * @returns True if deleted, false if not found
   */
  async deleteById(id: string): Promise<boolean> {
    const result = await Video.deleteOne({ _id: id });
    return result.deletedCount > 0;
  }

  /**
   * Get videos with pagination and filtering
   * @param filters - Filtering options
   * @param paginationOptions - Pagination and sorting options
   * @returns Paginated videos response
   */
  async getVideos(
    filters: VideoFilterOptions = {},
    paginationOptions: VideoPaginationOptions = {}
  ): Promise<PaginatedVideosResponse> {
    // Default pagination values
    const page = paginationOptions.page || 1;
    const limit = paginationOptions.limit || 20;
    const skip = (page - 1) * limit;

    // Build the filter query
    const filterQuery: FilterQuery<VideoDocument> = {};
    
    if (filters.source) {
      filterQuery.source = filters.source;
    }
    
    if (filters.channelId) {
      filterQuery.channelId = filters.channelId;
    }
    
    if (filters.categoryId) {
      filterQuery.categories = filters.categoryId;
    }
    
    if (filters.fromDate) {
      filterQuery.publishedAt = { $gte: filters.fromDate };
    }
    
    if (filters.toDate) {
      filterQuery.publishedAt = {
        ...filterQuery.publishedAt,
        $lte: filters.toDate,
      };
    }
    
    if (filters.minViews) {
      filterQuery.viewCount = { $gte: filters.minViews };
    }
    
    if (filters.minLikes) {
      filterQuery.likeCount = { $gte: filters.minLikes };
    }
    
    if (filters.search) {
      // Text search on title and description
      filterQuery.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
      ];
    }

    // Determine sort order
    const sortField = paginationOptions.sortBy || 'publishedAt';
    const sortDir = paginationOptions.sortDirection === 'asc' ? 1 : -1;
    const sortOptions: Record<string, 1 | -1> = { [sortField]: sortDir };

    // Execute query with pagination
    const [videos, totalVideos] = await Promise.all([
      Video.find(filterQuery)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit),
      Video.countDocuments(filterQuery),
    ]);

    // Calculate total pages
    const totalPages = Math.ceil(totalVideos / limit);

    return {
      videos,
      page,
      limit,
      totalVideos,
      totalPages,
    };
  }

  /**
   * Get trending videos, sorted by view count
   * @param limit - Maximum number of videos to return
   * @returns Array of video documents
   */
  async getTrendingVideos(limit = 20): Promise<VideoDocument[]> {
    // Get videos in the last 7 days, sorted by view count
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    return Video.find({
      publishedAt: { $gte: oneWeekAgo },
    })
      .sort({ viewCount: -1 })
      .limit(limit);
  }

  /**
   * Get videos by category
   * @param categoryId - The category ID
   * @param limit - Maximum number of videos to return
   * @returns Array of video documents
   */
  async getVideosByCategory(categoryId: string, limit = 20): Promise<VideoDocument[]> {
    return Video.find({
      categories: categoryId,
    })
      .sort({ publishedAt: -1 })
      .limit(limit);
  }
}

// Export singleton instance
export const videoRepository = new VideoRepository(); 