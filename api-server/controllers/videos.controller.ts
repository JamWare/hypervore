import type { Request, Response } from "express";
import { Video, type VideoDocument } from "../models/Video.js";
import type { FilterQuery } from "mongoose";
import mongoose from "mongoose";

// Helper function to parse ISO 8601 duration strings to seconds
function _parseISO8601Duration(
  durationString: string | undefined | null | number
): number {
  // If it's already a number, return it
  if (typeof durationString === "number") return durationString;

  // If it's not a string or is empty, return 0
  if (typeof durationString !== "string" || !durationString) return 0;

  // Regex to capture H, M, S components from ISO 8601 duration (e.g., PT1H2M3S)
  const match = durationString.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!match) return 0;

  const hours = parseInt(match[1] || "0");
  const minutes = parseInt(match[2] || "0");
  const seconds = parseInt(match[3] || "0");

  return hours * 3600 + minutes * 60 + seconds;
}

interface VideoQuery {
  page?: string;
  limit?: string;
  source?: string;
  sortBy?: "views" | "likes" | "createdAt" | "publishedAt";
  order?: "asc" | "desc";
  category?: string; // Add category filter
}

export const videosController = {
  async getTopVideos(
    req: Request<object, object, object, VideoQuery>,
    res: Response
  ) {
    try {
      const page = parseInt(req.query.page || "1");
      const limit = Math.min(parseInt(req.query.limit || "10"), 50); // Cap at 50 items
      const skip = (page - 1) * limit;

      const filter: FilterQuery<typeof Video> = {};
      if (req.query.source) {
        filter.source = req.query.source;
      }
      // Add category filter
      console.log("Received category query:", req.query.category); // Log received category
      if (req.query.category && req.query.category !== "All") {
        filter.categories = { $in: [req.query.category] };
      }
      console.log("Applied filter:", JSON.stringify(filter)); // Log applied filter

      // Map the sortBy field to the correct DB field names
      let sortField = req.query.sortBy || "viewCount";
      if (sortField === "views") sortField = "viewCount";
      if (sortField === "likes") sortField = "likeCount";

      const sortOrder = req.query.order === "asc" ? 1 : -1;

      const [videos, total] = await Promise.all([
        Video.find(filter)
          .sort({ [sortField]: sortOrder })
          .skip(skip)
          .limit(limit)
          .lean(),
        Video.countDocuments(filter),
      ]);
      console.log(`Found ${videos.length} videos with filter.`); // Log number of videos found

      // Map the field names from DB to response
      const mappedVideos = videos.map((video: VideoDocument) => {
        const thumb = video.thumbnails || {};
        return {
          _id: video._id?.toString() || "", // Keep MongoDB ID for reference if needed
          youtubeId: video.sourceId, // This is the actual YouTube video ID
          title: video.title,
          description: video.description,
          views: video.viewCount,
          likes: video.likeCount,
          publishedAt: video.publishedAt,
          createdAt: video.createdAt,
          updatedAt: video.updatedAt,
          source: video.source,
          // sourceId: video.sourceId, // No longer needed as top-level, covered by youtubeId
          channelId: video.channelId,
          channelTitle: video.channelTitle,
          thumbnail: thumb.high || thumb.medium || thumb.default || "", // Provide a single thumbnail URL
          videoUrl: video.videoUrl,
          embeddable: video.embeddable,
          duration: _parseISO8601Duration(video.duration), // Convert duration to seconds
          commentCount: video.commentCount,
          categories: video.categories,
        };
      });

      res.json({
        success: true,
        videos: mappedVideos,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      });
    } catch (err) {
      console.error("Failed to fetch videos:", err);
      res
        .status(500)
        .json({ success: false, message: "Failed to fetch videos" });
    }
  },

  async getVideoById(req: Request<{ id: string }>, res: Response) {
    try {
      // First validate if the ID is a valid MongoDB ObjectId
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(404).json({
          success: false,
          message: "Video not found",
        });
      }

      const video = await Video.findById(req.params.id).lean();

      if (!video) {
        return res.status(404).json({
          success: false,
          message: "Video not found",
        });
      }

      // Map the field names from DB to response
      const thumb = video.thumbnails || {};
      const mappedVideo = {
        _id: video._id?.toString() || "",
        youtubeId: video.sourceId,
        title: video.title,
        description: video.description,
        views: video.viewCount,
        likes: video.likeCount,
        publishedAt: video.publishedAt,
        createdAt: video.createdAt,
        updatedAt: video.updatedAt,
        source: video.source,
        channelId: video.channelId,
        channelTitle: video.channelTitle,
        thumbnail: thumb.high || thumb.medium || thumb.default || "",
        videoUrl: video.videoUrl,
        embeddable: video.embeddable,
        duration: _parseISO8601Duration(video.duration), // Convert duration to seconds
        commentCount: video.commentCount,
        categories: video.categories,
      };

      res.json({
        success: true,
        video: mappedVideo,
      });
    } catch (err) {
      console.error("Failed to fetch video:", err);
      res.status(500).json({
        success: false,
        message: "Failed to fetch video",
      });
    }
  },

  async getVideoStats(req: Request, res: Response) {
    try {
      const stats = await Video.aggregate([
        {
          $group: {
            _id: "$source",
            count: { $sum: 1 },
            totalViews: { $sum: "$viewCount" },
            avgLikes: { $avg: "$likeCount" },
          },
        },
      ]);

      res.json({
        success: true,
        stats,
      });
    } catch (err) {
      console.error("Failed to fetch video statistics:", err);
      res.status(500).json({
        success: false,
        message: "Failed to fetch video statistics",
      });
    }
  },

  async addSampleVideos(req: Request, res: Response) {
    try {
      console.log("Adding sample videos...");
      const sampleVideos = [
        {
          title: "Amazing Sunset Time-lapse",
          thumbnail: "https://picsum.photos/seed/sunset/400/300",
          duration: 180,
          views: 15000,
          publishedAt: new Date("2024-03-01"),
          channelTitle: "Nature Channel",
          channelThumbnail: "https://picsum.photos/seed/sunset/50/50",
          source: "youtube",
          sourceId: "sample1",
          videoUrl: "https://www.youtube.com/watch?v=sample1", // Added videoUrl
          channelId: "channel1", // Added channelId
          categories: ["Film & Animation"], // Added categories
        },
        {
          title: "City Life in Tokyo",
          thumbnail: "https://picsum.photos/seed/tokyo/400/300",
          duration: 240,
          views: 25000,
          publishedAt: new Date("2024-03-02"),
          channelTitle: "Travel Vibes",
          channelThumbnail: "https://picsum.photos/seed/travel/50/50",
          source: "youtube",
          sourceId: "sample2",
          videoUrl: "https://www.youtube.com/watch?v=sample2", // Added videoUrl
          channelId: "channel2", // Added channelId
          categories: ["Travel & Events"], // Added categories
        },
        {
          title: "Cooking Perfect Pasta",
          thumbnail: "https://picsum.photos/seed/pasta/400/300",
          duration: 360,
          views: 18000,
          publishedAt: new Date("2024-03-03"),
          channelTitle: "Food Masters",
          channelThumbnail: "https://picsum.photos/seed/food/50/50",
          source: "youtube",
          sourceId: "sample3",
          videoUrl: "https://www.youtube.com/watch?v=sample3", // Added videoUrl
          channelId: "channel3", // Added channelId
          categories: ["Howto & Style"], // Added categories
        },
        {
          title: "Mountain Climbing Adventure",
          thumbnail: "https://picsum.photos/seed/mountain/400/300",
          duration: 480,
          views: 12000,
          publishedAt: new Date("2024-03-04"),
          channelTitle: "Adventure Time",
          channelThumbnail: "https://picsum.photos/seed/adventure/50/50",
          source: "youtube",
          sourceId: "sample4",
          videoUrl: "https://www.youtube.com/watch?v=sample4", // Added videoUrl
          channelId: "channel4", // Added channelId
          categories: ["Sports"], // Added categories
        },
        {
          title: "Urban Street Art",
          thumbnail: "https://picsum.photos/seed/art/400/300",
          duration: 300,
          views: 9000,
          publishedAt: new Date("2024-03-05"),
          channelTitle: "Art & Culture",
          channelThumbnail: "https://picsum.photos/seed/art/50/50",
          source: "youtube",
          sourceId: "sample5",
          videoUrl: "https://www.youtube.com/watch?v=sample5", // Added videoUrl
          channelId: "channel5", // Added channelId
          categories: ["Art"], // Added categories
        },
      ];

      console.log("Inserting videos into database...");
      const result = await Video.insertMany(sampleVideos);
      console.log("Sample videos added successfully:", result.length);
      res.json({
        message: "Sample videos added successfully",
        count: result.length,
      });
    } catch (error: unknown) {
      console.error("Error adding sample videos:", error);
      if (error instanceof Error) {
        res.status(500).json({
          error: "Failed to add sample videos",
          details: error.message,
        });
      } else {
        res.status(500).json({
          error: "Failed to add sample videos",
          details: "Unknown error occurred",
        });
      }
    }
  },
};
