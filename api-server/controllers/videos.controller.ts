import type { Request, Response } from 'express';
import { Video, type VideoDocument } from '../models/Video.js';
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
      const mappedVideos = videos.map((video: VideoDocument) => ({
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
  },

  async addSampleVideos(req: Request, res: Response) {
    try {
      console.log('Adding sample videos...')
      const sampleVideos = [
        {
          title: 'Amazing Sunset Time-lapse',
          thumbnail: 'https://picsum.photos/seed/sunset/400/300',
          duration: 180,
          views: 15000,
          publishedAt: new Date('2024-03-01'),
          channelTitle: 'Nature Channel',
          channelThumbnail: 'https://picsum.photos/seed/nature/50/50',
          source: 'youtube',
          sourceId: 'sample1',
        },
        {
          title: 'City Life in Tokyo',
          thumbnail: 'https://picsum.photos/seed/tokyo/400/300',
          duration: 240,
          views: 25000,
          publishedAt: new Date('2024-03-02'),
          channelTitle: 'Travel Vibes',
          channelThumbnail: 'https://picsum.photos/seed/travel/50/50',
          source: 'youtube',
          sourceId: 'sample2',
        },
        {
          title: 'Cooking Perfect Pasta',
          thumbnail: 'https://picsum.photos/seed/pasta/400/300',
          duration: 360,
          views: 18000,
          publishedAt: new Date('2024-03-03'),
          channelTitle: 'Food Masters',
          channelThumbnail: 'https://picsum.photos/seed/food/50/50',
          source: 'youtube',
          sourceId: 'sample3',
        },
        {
          title: 'Mountain Climbing Adventure',
          thumbnail: 'https://picsum.photos/seed/mountain/400/300',
          duration: 480,
          views: 12000,
          publishedAt: new Date('2024-03-04'),
          channelTitle: 'Adventure Time',
          channelThumbnail: 'https://picsum.photos/seed/adventure/50/50',
          source: 'youtube',
          sourceId: 'sample4',
        },
        {
          title: 'Urban Street Art',
          thumbnail: 'https://picsum.photos/seed/art/400/300',
          duration: 300,
          views: 9000,
          publishedAt: new Date('2024-03-05'),
          channelTitle: 'Art & Culture',
          channelThumbnail: 'https://picsum.photos/seed/art/50/50',
          source: 'youtube',
          sourceId: 'sample5',
        },
      ]

      console.log('Inserting videos into database...')
      const result = await Video.insertMany(sampleVideos)
      console.log('Sample videos added successfully:', result.length)
      res.json({ message: 'Sample videos added successfully', count: result.length })
    } catch (error: unknown) {
      console.error('Error adding sample videos:', error)
      if (error instanceof Error) {
        res.status(500).json({ error: 'Failed to add sample videos', details: error.message })
      } else {
        res.status(500).json({ error: 'Failed to add sample videos', details: 'Unknown error occurred' })
      }
    }
  },
}; 