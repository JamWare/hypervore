import type { Request, Response } from 'express';
import Video from '../models/Video.js';
import type { FilterQuery } from 'mongoose';
import mongoose from 'mongoose';

interface VideoQuery {
  page?: string;
  limit?: string;
  source?: string;
  sortBy?: 'views' | 'likes' | 'createdAt' | 'publishedAt';
  order?: 'asc' | 'desc';
}

export const videosController = {
  async getTopVideos(req: Request<object, object, object, VideoQuery>, res: Response) {
    try {
      const page = parseInt(req.query.page || '1');
      const limit = Math.min(parseInt(req.query.limit || '10'), 50); // Cap at 50 items
      const skip = (page - 1) * limit;
      
      const filter: FilterQuery<typeof Video> = {};
      if (req.query.source) {
        filter.source = req.query.source;
      }

      // Map the sortBy field to the correct DB field names
      let sortField = req.query.sortBy || 'viewCount';
      if (sortField === 'views') sortField = 'viewCount';
      if (sortField === 'likes') sortField = 'likeCount';
      
      const sortOrder = req.query.order === 'asc' ? 1 : -1;
      
      const [videos, total] = await Promise.all([
        Video.find(filter)
          .sort({ [sortField]: sortOrder })
          .skip(skip)
          .limit(limit)
          .lean(),
        Video.countDocuments(filter)
      ]);

      // Map the field names from DB to response
      const mappedVideos = videos.map(video => ({
        _id: video._id?.toString() || '',
        title: video.title,
        description: video.description,
        views: video.viewCount,
        likes: video.likeCount,
        publishedAt: video.publishedAt,
        createdAt: video.createdAt,
        updatedAt: video.updatedAt,
        source: video.source,
        sourceId: video.sourceId,
        channelId: video.channelId,
        channelTitle: video.channelTitle,
        thumbnails: video.thumbnails,
        videoUrl: video.videoUrl,
        embeddable: video.embeddable,
        duration: video.duration,
        commentCount: video.commentCount,
        categories: video.categories
      }));

      res.json({
        success: true,
        videos: mappedVideos,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    } catch (err) {
      console.error('Failed to fetch videos:', err);
      res.status(500).json({ success: false, message: 'Failed to fetch videos' });
    }
  },

  async getVideoById(req: Request<{ id: string }>, res: Response) {
    try {
      // First validate if the ID is a valid MongoDB ObjectId
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(404).json({ 
          success: false, 
          message: 'Video not found'
        });
      }

      const video = await Video.findById(req.params.id).lean();
      
      if (!video) {
        return res.status(404).json({ 
          success: false, 
          message: 'Video not found'
        });
      }
      
      // Map the field names from DB to response
      const mappedVideo = {
        _id: video._id?.toString() || '',
        title: video.title,
        description: video.description,
        views: video.viewCount,
        likes: video.likeCount,
        publishedAt: video.publishedAt,
        createdAt: video.createdAt,
        updatedAt: video.updatedAt,
        source: video.source,
        sourceId: video.sourceId,
        channelId: video.channelId,
        channelTitle: video.channelTitle,
        thumbnails: video.thumbnails,
        videoUrl: video.videoUrl,
        embeddable: video.embeddable,
        duration: video.duration,
        commentCount: video.commentCount,
        categories: video.categories
      };

      res.json({ 
        success: true, 
        video: mappedVideo 
      });
    } catch (err) {
      console.error('Failed to fetch video:', err);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to fetch video'
      });
    }
  },

  async getVideoStats(req: Request, res: Response) {
    try {
      const stats = await Video.aggregate([
        {
          $group: {
            _id: '$source',
            count: { $sum: 1 },
            totalViews: { $sum: '$viewCount' },
            avgLikes: { $avg: '$likeCount' }
          }
        }
      ]);

      res.json({ 
        success: true, 
        stats 
      });
    } catch (err) {
      console.error('Failed to fetch video statistics:', err);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to fetch video statistics'
      });
    }
  }
}; 