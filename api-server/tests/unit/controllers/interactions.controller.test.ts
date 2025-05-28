import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import type { Request, Response } from "express";
import { interactionsController } from "../../../controllers/interactions.controller.js";
import UserInteraction from "../../../models/UserInteraction.js";
import Video from "../../../models/Video.js";
import mongoose from "mongoose";
import type { Query } from "mongoose";

interface InteractionBody {
  videoId: string;
  interactionType: "underhyped" | "overhyped";
}

const mockVideoId = new mongoose.Types.ObjectId();
const mockSessionId = "test-session-123";

const mockVideo = {
  _id: mockVideoId,
  title: "Test Video",
  description: "Test Description",
  source: "youtube",
  sourceId: "abc123",
  views: 1000,
  likes: 100,
};

const mockInteraction = {
  _id: new mongoose.Types.ObjectId(),
  videoId: mockVideoId,
  sessionId: mockSessionId,
  interactionType: "underhyped" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockRequest = <T extends object = InteractionBody>(
  body: Partial<T> = {},
  headers = {}
) => {
  return {
    body,
    headers,
  } as Request<Record<string, never>, unknown, T>;
};

const mockResponse = () => {
  const res = {} as Response;
  res.status = vi.fn().mockReturnValue(res);
  res.json = vi.fn().mockReturnValue(res);
  return res;
};

describe("Interactions Controller", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("recordInteraction", () => {
    const validInteraction: InteractionBody = {
      videoId: mockVideoId.toString(),
      interactionType: "underhyped",
    };

    it("should record a new interaction", async () => {
      vi.spyOn(Video, "findById").mockResolvedValue(mockVideo);
      vi.spyOn(UserInteraction, "findOneAndUpdate").mockResolvedValue(
        mockInteraction
      );

      const req = mockRequest(validInteraction, {
        "x-session-id": mockSessionId,
      });
      const res = mockResponse();

      await interactionsController.recordInteraction(req, res);

      expect(res.json).toHaveBeenCalledWith({ data: mockInteraction });
    });

    it("should return 400 if session ID is missing", async () => {
      const req = mockRequest(validInteraction, {});
      const res = mockResponse();

      await interactionsController.recordInteraction(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: "Session ID is required",
      });
    });

    it("should return 404 if video does not exist", async () => {
      vi.spyOn(Video, "findById").mockResolvedValue(null);

      const req = mockRequest(validInteraction, {
        "x-session-id": mockSessionId,
      });
      const res = mockResponse();

      await interactionsController.recordInteraction(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({ error: "Video not found" });
    });
  });

  describe("getUserInteractions", () => {
    it("should return user interactions", async () => {
      vi.spyOn(UserInteraction, "find").mockReturnValue({
        sort: vi.fn().mockReturnThis(),
        populate: vi.fn().mockReturnThis(),
        lean: vi.fn().mockResolvedValue([mockInteraction]),
      } as unknown as Query<unknown[], unknown>);

      const req = mockRequest({}, { "x-session-id": mockSessionId });
      const res = mockResponse();

      await interactionsController.getUserInteractions(req, res);

      expect(res.json).toHaveBeenCalledWith({ data: [mockInteraction] });
    });

    it("should return 400 if session ID is missing", async () => {
      const req = mockRequest();
      const res = mockResponse();

      await interactionsController.getUserInteractions(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: "Session ID is required",
      });
    });
  });

  describe("getInteractionStats", () => {
    it("should return interaction statistics", async () => {
      const mockStats = [
        {
          type: "underhyped",
          count: 10,
          uniqueUsers: 5,
        },
        {
          type: "overhyped",
          count: 3,
          uniqueUsers: 2,
        },
      ];

      vi.spyOn(UserInteraction, "aggregate").mockResolvedValue(mockStats);

      const req = mockRequest();
      const res = mockResponse();

      await interactionsController.getInteractionStats(req, res);

      expect(res.json).toHaveBeenCalledWith({ data: mockStats });
    });

    it("should handle errors gracefully", async () => {
      vi.spyOn(UserInteraction, "aggregate").mockRejectedValue(
        new Error("Database error")
      );

      const req = mockRequest();
      const res = mockResponse();

      await interactionsController.getInteractionStats(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: "Failed to fetch interaction statistics",
      });
    });
  });
});
