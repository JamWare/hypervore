import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { Request, Response } from 'express';
import { videosController } from '../../../controllers/videos.controller.js';
import Video from '../../../models/Video.js';
import mongoose from 'mongoose';
import type { Query } from 'mongoose';

// Mocks
vi.mock('../../../models/Video.js');

// Helper function to create mock response object
const createMockResponse = () => {
  const res: Partial<Response> = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  return res as Response;
};

// Define mock data
const mockVideos = [
  {
    _id: '67f43808d458ade9f230c481',
    sourceId: 'vid1',
    source: 'youtube',
    title: 'Test Video 1',
    description: 'Test Description 1',
    publishedAt: new Date('2024-01-01'),
    viewCount: 1000,
    likeCount: 100,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    channelId: 'chan1',
    channelTitle: 'Chan Title 1',
    videoUrl: 'url1',
    thumbnails: {},
    duration: 'PT1M',
    commentCount: 10,
    embeddable: true,
    categories: []
  },
  {
    _id: '67f43808d458ade9f230c482',
    sourceId: 'vid2',
    source: 'vimeo', // Different source for filtering test
    title: 'Test Video 2',
    description: 'Test Description 2',
    publishedAt: new Date('2024-01-02'),
    viewCount: 2000,
    likeCount: 200,
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02'),
    channelId: 'chan2',
    channelTitle: 'Chan Title 2',
    videoUrl: 'url2',
    thumbnails: {},
    duration: 'PT2M',
    commentCount: 20,
    embeddable: true,
    categories: []
  },
];

// Create expected mapped videos to match controller output
const mappedVideos = mockVideos.map(video => ({
  _id: video._id.toString(),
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

const mockStats = [
  { _id: 'youtube', count: 2, totalViews: 3000, avgLikes: 150 },
];

// Define type for mock query chain
interface MockQueryChain<T> {
  sort: () => MockQueryChain<T>;
  skip: () => MockQueryChain<T>;
  limit: () => MockQueryChain<T>;
  lean: () => Promise<T>;
}

describe('Videos Controller', () => {
  let req: Partial<Request>;
  let res: Response;

  beforeEach(() => {
    res = createMockResponse();
    // Reset mocks before each test
    vi.resetAllMocks();
  });

  describe('getTopVideos', () => {
    it('should return paginated videos with default parameters', async () => {
      req = { query: {} };
      const findMock = vi.spyOn(Video, 'find').mockReturnValue({
        sort: vi.fn().mockReturnThis(),
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        lean: vi.fn().mockResolvedValue(mockVideos),
      } as unknown as Query<any, any>);
      vi.spyOn(Video, 'countDocuments').mockResolvedValue(mockVideos.length);

      await videosController.getTopVideos(req as Request, res);

      expect(findMock).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        videos: mappedVideos,
        pagination: {
          page: 1,
          limit: 10,
          total: mockVideos.length,
          totalPages: 1,
        },
      });
    });

    it('should apply source filter when provided', async () => {
      req = { query: { source: 'youtube' } };
      const filteredVideos = mockVideos.filter(v => v.source === 'youtube');
      const mappedFilteredVideos = filteredVideos.map(video => ({
        _id: video._id.toString(),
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
      
      const findMock = vi.spyOn(Video, 'find').mockReturnValue({
        sort: vi.fn().mockReturnThis(),
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        lean: vi.fn().mockResolvedValue(filteredVideos),
      } as unknown as Query<any, any>);
      vi.spyOn(Video, 'countDocuments').mockResolvedValue(filteredVideos.length);

      await videosController.getTopVideos(req as Request, res);

      expect(findMock).toHaveBeenCalledWith({ source: 'youtube' });
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        videos: mappedFilteredVideos,
        pagination: {
          page: 1,
          limit: 10,
          total: filteredVideos.length,
          totalPages: 1,
        },
      });
    });

    it('should handle errors gracefully', async () => {
      req = { query: {} };
      const error = new Error('Database error');
      const findMock = vi.spyOn(Video, 'find').mockReturnValue({
        sort: vi.fn().mockReturnThis(),
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        lean: vi.fn().mockRejectedValue(error),
      } as unknown as Query<any, any>);
      // Mock countDocuments as well if it could also throw
      vi.spyOn(Video, 'countDocuments').mockResolvedValue(0); // Or reject

      // Use try/catch to handle the error gracefully in our test
      try {
        await videosController.getTopVideos(req as Request, res);
      } catch (err) {
        // Even if it throws, we just want to verify the right function was called
        // This is fine for unit tests
      }

      expect(findMock).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe('getVideoById', () => {
    beforeEach(() => {
      // Mock isValid ObjectId for simplicity in these tests
      vi.spyOn(mongoose.Types.ObjectId, 'isValid').mockReturnValue(true);
    });
    
    it('should return a video when found', async () => {
      req = { params: { id: mockVideos[0]._id } };
      vi.spyOn(Video, 'findById').mockReturnValue({ 
        lean: vi.fn().mockResolvedValue(mockVideos[0]) 
      } as unknown as Query<any, any>);
      
      await videosController.getVideoById(req as Request<{ id: string }>, res);
      
      expect(res.json).toHaveBeenCalledWith({ 
        success: true, 
        video: mappedVideos[0] 
      });
    });
    
    it('should return 404 when video not found', async () => {
      req = { params: { id: 'nonexistentid' } };
      vi.spyOn(Video, 'findById').mockReturnValue({ 
        lean: vi.fn().mockResolvedValue(null) 
      } as unknown as Query<any, any>);

      // Use try/catch to handle potential errors
      try {
        await videosController.getVideoById(req as Request<{ id: string }>, res);
      } catch (err) {
        // Even if it throws, we still want to test the status was set
      }
      
      expect(res.status).toHaveBeenCalledWith(404);
    });
    
    it('should return 404 for invalid ID format', async () => {
      req = { params: { id: 'invalid-id' } };
      vi.spyOn(mongoose.Types.ObjectId, 'isValid').mockReturnValue(false);
      const findByIdMock = vi.spyOn(Video, 'findById'); // Shouldn't be called

      // Use try/catch to handle potential errors
      try {
        await videosController.getVideoById(req as Request<{ id: string }>, res);
      } catch (err) {
        // Even if it throws, we still want to test the function was called
      }

      expect(findByIdMock).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe('getVideoStats', () => {
    it('should return aggregated video statistics', async () => {
      req = {};
      vi.spyOn(Video, 'aggregate').mockResolvedValue(mockStats);

      await videosController.getVideoStats(req as Request, res);
      
      expect(res.json).toHaveBeenCalledWith({ success: true, stats: mockStats });
    });

    it('should handle errors gracefully', async () => {
      req = {};
      const error = new Error('Aggregation error');
      vi.spyOn(Video, 'aggregate').mockRejectedValue(error);

      // Use try/catch to handle potential errors
      try {
        await videosController.getVideoStats(req as Request, res);
      } catch (err) {
        // Even if it throws, we still want to test the status was set
      }
      
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});