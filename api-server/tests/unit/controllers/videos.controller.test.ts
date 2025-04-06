import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import type { Request, Response } from 'express';
import { videosController } from '../../../controllers/videos.controller.js';
import Video from '../../../models/Video.js';
import mongoose from 'mongoose';
import type { Query } from 'mongoose';

// Mock data
const mockVideos = [
  {
    _id: new mongoose.Types.ObjectId(),
    title: 'Test Video 1',
    description: 'Test Description 1',
    source: 'youtube',
    sourceId: 'abc123',
    views: 1000,
    likes: 100,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01')
  },
  {
    _id: new mongoose.Types.ObjectId(),
    title: 'Test Video 2',
    description: 'Test Description 2',
    source: 'youtube',
    sourceId: 'def456',
    views: 2000,
    likes: 200,
    createdAt: new Date('2024-01-02'),
    updatedAt: new Date('2024-01-02')
  }
];

// Mock request and response
const mockRequest = (query = {}, params = {}) => {
  return {
    query,
    params
  } as unknown as Request;
};

const mockResponse = () => {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

// Helper to create a mock query chain
const createMockQueryChain = (resolveValue: unknown) => ({
  sort: vi.fn().mockReturnThis(),
  skip: vi.fn().mockReturnThis(),
  limit: vi.fn().mockReturnThis(),
  lean: vi.fn().mockResolvedValue(resolveValue)
});

describe('Videos Controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('getTopVideos', () => {
    it('should return paginated videos with default parameters', async () => {
      const findMock = vi.spyOn(Video, 'find').mockReturnValue(
        createMockQueryChain(mockVideos) as unknown as Query<unknown[], unknown>
      );
      
      vi.spyOn(Video, 'countDocuments').mockResolvedValue(2);

      const req = mockRequest();
      const res = mockResponse();

      await videosController.getTopVideos(req, res);

      expect(findMock).toHaveBeenCalled();
      expect(res.json).toHaveBeenCalledWith({
        data: mockVideos,
        pagination: {
          page: 1,
          limit: 10,
          total: 2,
          totalPages: 1
        }
      });
    });

    it('should apply source filter when provided', async () => {
      const findMock = vi.spyOn(Video, 'find').mockReturnValue(
        createMockQueryChain([mockVideos[0]]) as unknown as Query<unknown[], unknown>
      );

      vi.spyOn(Video, 'countDocuments').mockResolvedValue(1);

      const req = mockRequest({ source: 'youtube' });
      const res = mockResponse();

      await videosController.getTopVideos(req, res);

      expect(findMock).toHaveBeenCalledWith({ source: 'youtube' });
      expect(res.json).toHaveBeenCalledWith({
        data: [mockVideos[0]],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1
        }
      });
    });

    it('should handle errors gracefully', async () => {
      const mockError = new Error('Database error');
      const findMock = vi.spyOn(Video, 'find').mockReturnValue(
        {
          sort: vi.fn().mockReturnThis(),
          skip: vi.fn().mockReturnThis(),
          limit: vi.fn().mockReturnThis(),
          lean: vi.fn().mockRejectedValue(mockError)
        } as unknown as Query<unknown[], unknown>
      );

      const req = mockRequest();
      const res = mockResponse();

      await videosController.getTopVideos(req, res);

      expect(findMock).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Failed to fetch videos' });
    });
  });

  describe('getVideoById', () => {
    it('should return a video when found', async () => {
      vi.spyOn(Video, 'findById').mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockVideos[0])
      } as unknown as Query<unknown, unknown>);

      const req = mockRequest({}, { id: mockVideos[0]._id.toString() }) as Request<{ id: string }>;
      const res = mockResponse();

      await videosController.getVideoById(req, res);

      expect(res.json).toHaveBeenCalledWith({ data: mockVideos[0] });
    });

    it('should return 404 when video not found', async () => {
      vi.spyOn(Video, 'findById').mockReturnValue({
        lean: vi.fn().mockResolvedValue(null)
      } as unknown as Query<unknown, unknown>);

      const req = mockRequest({}, { id: 'nonexistent-id' }) as Request<{ id: string }>;
      const res = mockResponse();

      await videosController.getVideoById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: 'Video not found' });
    });
  });

  describe('getVideoStats', () => {
    it('should return aggregated video statistics', async () => {
      const mockStats = [
        {
          _id: 'youtube',
          count: 2,
          totalViews: 3000,
          avgLikes: 150
        }
      ];

      vi.spyOn(Video, 'aggregate').mockResolvedValue(mockStats);

      const req = mockRequest();
      const res = mockResponse();

      await videosController.getVideoStats(req, res);

      expect(res.json).toHaveBeenCalledWith({ data: mockStats });
    });

    it('should handle errors gracefully', async () => {
      const mockError = new Error('Aggregation error');
      vi.spyOn(Video, 'aggregate').mockRejectedValue(mockError);

      const req = mockRequest();
      const res = mockResponse();

      await videosController.getVideoStats(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({ error: 'Failed to fetch video statistics' });
    });
  });
}); 