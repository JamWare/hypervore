import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import { videosController } from "../../../controllers/videos.controller.js";
import Video from "../../../models/Video.js";
import mongoose from "mongoose";
import type { Query, HydratedDocument } from "mongoose";

// Mocks
// vi.mock('../../../models/Video.js');

// Define mock data
const mockVideos = [
  {
    _id: "67f43808d458ade9f230c481",
    sourceId: "vid1",
    source: "youtube",
    title: "Test Video 1",
    description: "Test Description 1",
    publishedAt: new Date("2024-01-01"),
    viewCount: 1000,
    likeCount: 100,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
    channelId: "chan1",
    channelTitle: "Chan Title 1",
    videoUrl: "url1",
    thumbnail: "",
    duration: 60,
    commentCount: 10,
    embeddable: true,
    categories: [],
  },
  {
    _id: "67f43808d458ade9f230c482",
    sourceId: "vid2",
    source: "vimeo", // Different source for filtering test
    title: "Test Video 2",
    description: "Test Description 2",
    publishedAt: new Date("2024-01-02"),
    viewCount: 2000,
    likeCount: 200,
    createdAt: new Date("2024-01-02"),
    updatedAt: new Date("2024-01-02"),
    channelId: "chan2",
    channelTitle: "Chan Title 2",
    videoUrl: "url2",
    thumbnail: "",
    duration: 120,
    commentCount: 20,
    embeddable: true,
    categories: [],
  },
];

const mockStats = [
  { _id: "youtube", count: 2, totalViews: 3000, avgLikes: 150 },
];

describe("Videos Controller", () => {
  let req: Partial<Request>;

  beforeEach(() => {
    // Reset mocks before each test
    vi.resetAllMocks();
  });

  describe("getTopVideos", () => {
    it("should return paginated videos with default parameters", async () => {
      const res: Partial<Response> = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis(),
      };
      req = { query: {} };
      const findMock = vi.spyOn(Video, "find").mockReturnValue({
        sort: vi.fn().mockReturnThis(),
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        lean: vi.fn().mockResolvedValue(mockVideos),
      } as unknown as Query<HydratedDocument<typeof Video>[], HydratedDocument<typeof Video>>);
      vi.spyOn(Video, "countDocuments").mockResolvedValue(mockVideos.length);

      await videosController.getTopVideos(req as Request, res as Response);

      expect(findMock).toHaveBeenCalled();
      // Updated expectation to match the controller's output structure (no sourceId, youtubeId for youtube)
      expect(res.json).toHaveBeenCalledWith({
        success: true,
        videos: mockVideos.map((video) => ({
          _id: video._id.toString(),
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
          thumbnail: video.thumbnail,
          videoUrl: video.videoUrl,
          embeddable: video.embeddable,
          duration: video.duration,
          commentCount: video.commentCount,
          categories: video.categories,
          youtubeId: video.sourceId, // Always include youtubeId mapped from sourceId
        })),
        pagination: {
          page: 1,
          limit: 10,
          total: mockVideos.length,
          totalPages: 1,
        },
      });
    });

    it("should apply source filter when provided", async () => {
      const res: Partial<Response> = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis(),
      };
      req = { query: { source: "youtube" } };
      const filteredVideos = mockVideos.filter((v) => v.source === "youtube");
      // Create expected mapped filtered videos to match controller output structure
      const mappedFilteredVideos = filteredVideos.map((video) => ({
        _id: video._id.toString(),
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
        thumbnail: video.thumbnail,
        videoUrl: video.videoUrl,
        embeddable: video.embeddable,
        duration: video.duration,
        commentCount: video.commentCount,
        categories: video.categories,
        youtubeId: video.sourceId, // Always include youtubeId mapped from sourceId
      }));

      const findMock = vi.spyOn(Video, "find").mockReturnValue({
        sort: vi.fn().mockReturnThis(),
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        lean: vi.fn().mockResolvedValue(filteredVideos),
      } as unknown as Query<HydratedDocument<typeof Video>[], HydratedDocument<typeof Video>>);
      vi.spyOn(Video, "countDocuments").mockResolvedValue(
        filteredVideos.length
      );

      await videosController.getTopVideos(req as Request, res as Response);

      expect(findMock).toHaveBeenCalledWith({ source: "youtube" });
      // Updated expectation to match the controller's output structure (no sourceId, youtubeId for youtube)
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

    it("should handle errors gracefully", async () => {
      const jsonMock = vi.fn();
      const statusMock = vi.fn();
      const res = { status: statusMock, json: jsonMock } as Partial<Response>;
      statusMock.mockReturnValue(res as Response);

      req = { query: {} };
      const error = new Error("Database error");
      const findMock = vi.spyOn(Video, "find").mockReturnValue({
        sort: vi.fn().mockReturnThis(),
        skip: vi.fn().mockReturnThis(),
        limit: vi.fn().mockReturnThis(),
        lean: vi.fn().mockRejectedValue(error),
      } as unknown as Query<HydratedDocument<typeof Video>[], HydratedDocument<typeof Video>>);
      vi.spyOn(Video, "countDocuments").mockResolvedValue(0); // Or reject

      await videosController.getTopVideos(req as Request, res as Response);

      expect(findMock).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(500);
    });
  });

  describe("getVideoById", () => {
    beforeEach(() => {
      // Reset mocks, including ObjectId.isValid if mocked globally or persists
      vi.resetAllMocks();
    });

    it("should return a video when found", async () => {
      const res: Partial<Response> = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis(),
      };
      vi.spyOn(mongoose.Types.ObjectId, "isValid").mockReturnValue(true); // Mock for this specific test
      req = { params: { id: mockVideos[0]._id } };
      vi.spyOn(Video, "findById").mockReturnValue({
        lean: vi.fn().mockResolvedValue(mockVideos[0]),
      } as unknown as Query<HydratedDocument<typeof Video> | null, HydratedDocument<typeof Video>>);

      await videosController.getVideoById(
        req as Request<{ id: string }>,
        res as Response
      );

      // Updated expectation to match the controller's output structure (no sourceId, youtubeId for youtube)
      const expectedVideo = {
        _id: mockVideos[0]._id.toString(),
        title: mockVideos[0].title,
        description: mockVideos[0].description,
        views: mockVideos[0].viewCount,
        likes: mockVideos[0].likeCount,
        publishedAt: mockVideos[0].publishedAt,
        createdAt: mockVideos[0].createdAt,
        updatedAt: mockVideos[0].updatedAt,
        source: mockVideos[0].source,
        channelId: mockVideos[0].channelId,
        channelTitle: mockVideos[0].channelTitle,
        thumbnail: mockVideos[0].thumbnail,
        videoUrl: mockVideos[0].videoUrl,
        embeddable: mockVideos[0].embeddable,
        duration: mockVideos[0].duration,
        commentCount: mockVideos[0].commentCount,
        categories: mockVideos[0].categories,
        youtubeId: mockVideos[0].sourceId, // Always include youtubeId mapped from sourceId
      };

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        video: expectedVideo,
      });
    });

    it("should return 404 when video not found", async () => {
      const jsonMock = vi.fn();
      const statusMock = vi.fn();
      const res: Partial<Response> = {
        status: statusMock,
        json: jsonMock,
      };
      statusMock.mockReturnValue(res as Response);

      vi.spyOn(mongoose.Types.ObjectId, "isValid").mockReturnValue(true); // Mock for this specific test
      req = { params: { id: "nonexistentid" } };
      vi.spyOn(Video, "findById").mockReturnValue({
        lean: vi.fn().mockResolvedValue(null),
      } as unknown as Query<HydratedDocument<typeof Video> | null, HydratedDocument<typeof Video>>);

      await videosController.getVideoById(
        req as Request<{ id: string }>,
        res as Response
      );

      expect(res.status).toHaveBeenCalledWith(404);
    });

    it("should return 404 for invalid ID format", async () => {
      const jsonMock = vi.fn();
      const statusMock = vi.fn();
      const res: Partial<Response> = {
        status: statusMock,
        json: jsonMock,
      };
      statusMock.mockReturnValue(res as Response);

      // Mock isValid ObjectId specifically for this test
      req = { params: { id: "invalid-id" } };
      vi.spyOn(mongoose.Types.ObjectId, "isValid").mockReturnValue(false);
      vi.spyOn(Video, "findById"); // Shouldn't be called

      await videosController.getVideoById(
        req as Request<{ id: string }>,
        res as Response
      );

      expect(res.status).toHaveBeenCalledWith(404);
    });
  });

  describe("getVideoStats", () => {
    it("should return aggregated video statistics", async () => {
      const res: Partial<Response> = {
        status: vi.fn().mockReturnThis(),
        json: vi.fn().mockReturnThis(),
      };
      req = {};
      vi.spyOn(Video, "aggregate").mockResolvedValue(mockStats);

      await videosController.getVideoStats(req as Request, res as Response);

      expect(res.json).toHaveBeenCalledWith({
        success: true,
        stats: mockStats,
      });
    });

    it("should handle errors gracefully", async () => {
      const jsonMock = vi.fn();
      const statusMock = vi.fn();
      const res = { status: statusMock, json: jsonMock } as Partial<Response>;
      statusMock.mockReturnValue(res as Response);

      req = {};
      const error = new Error("Aggregation error");
      vi.spyOn(Video, "aggregate").mockRejectedValue(error);

      await videosController.getVideoStats(req as Request, res as Response);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
