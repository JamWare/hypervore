import type { Request, Response } from 'express';
import Video from '../models/Video.js';
import type { FilterQuery } from 'mongoose';

interface VideoQuery {
  page?: string;
  limit?: string;
  source?: string;
  sortBy?: 'views' | 'likes' | 'createdAt';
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

      const sortField = req.query.sortBy || 'views';
      const sortOrder = req.query.order === 'asc' ? 1 : -1;
      
      const [videos, total] = await Promise.all([
        Video.find(filter)
          .sort({ [sortField]: sortOrder })
          .skip(skip)
          .limit(limit)
          .lean(),
        Video.countDocuments(filter)
      ]);

      res.json({
        data: videos,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    } catch (err) {
      console.error('Failed to fetch videos:', err);
      res.status(500).json({ error: 'Failed to fetch videos' });
    }
  },

  async getVideoById(req: Request<{ id: string }>, res: Response) {
    try {
      const video = await Video.findById(req.params.id).lean();
      
      if (!video) {
        return res.status(404).json({ error: 'Video not found' });
      }
      
      res.json({ data: video });
    } catch (err) {
      console.error('Failed to fetch video:', err);
      res.status(500).json({ error: 'Failed to fetch video' });
    }
  },

  async getVideoStats(req: Request, res: Response) {
    try {
      const stats = await Video.aggregate([
        {
          $group: {
            _id: '$source',
            count: { $sum: 1 },
            totalViews: { $sum: '$views' },
            avgLikes: { $avg: '$likes' }
          }
        }
      ]);

      res.json({ data: stats });
    } catch (err) {
      console.error('Failed to fetch video statistics:', err);
      res.status(500).json({ error: 'Failed to fetch video statistics' });
    }
  }
}; 