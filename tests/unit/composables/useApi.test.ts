import { describe, it, expect, vi, beforeEach } from "vitest";
import { useApi } from "~/composables/useApi";

// Mock axios
vi.mock("axios", () => ({
  default: {
    create: vi.fn(() => ({
      get: vi.fn(),
      post: vi.fn(),
      interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
      },
    })),
  },
}));

// Mock Nuxt runtime config
vi.mock("#app", () => ({
  useRuntimeConfig: () => ({
    public: {
      apiBase: "http://localhost:3001",
    },
  }),
}));

describe("useApi Composable", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("API Client Initialization", () => {
    it("should create axios instance with correct base URL", () => {
      const axios = require("axios").default;
      
      useApi();
      
      expect(axios.create).toHaveBeenCalledWith({
        baseURL: "http://localhost:3001",
        timeout: 10000,
        headers: {
          "Content-Type": "application/json",
        },
      });
    });

    it("should set up request interceptors", () => {
      const mockAxios = require("axios").default.create();
      
      useApi();
      
      expect(mockAxios.interceptors.request.use).toHaveBeenCalled();
    });

    it("should set up response interceptors", () => {
      const mockAxios = require("axios").default.create();
      
      useApi();
      
      expect(mockAxios.interceptors.response.use).toHaveBeenCalled();
    });
  });

  describe("Video API Methods", () => {
    it("should fetch videos with default parameters", async () => {
      const mockAxios = require("axios").default.create();
      const mockResponse = {
        data: {
          success: true,
          videos: [],
          pagination: { page: 1, limit: 10, total: 0 },
        },
      };
      
      mockAxios.get.mockResolvedValue(mockResponse);
      
      const { getVideos } = useApi();
      const result = await getVideos();
      
      expect(mockAxios.get).toHaveBeenCalledWith("/api/videos", {
        params: { page: 1, limit: 10 },
      });
      expect(result).toEqual(mockResponse.data);
    });

    it("should fetch videos with custom parameters", async () => {
      const mockAxios = require("axios").default.create();
      const mockResponse = { data: { success: true, videos: [] } };
      
      mockAxios.get.mockResolvedValue(mockResponse);
      
      const { getVideos } = useApi();
      await getVideos({ page: 2, limit: 20, source: "youtube" });
      
      expect(mockAxios.get).toHaveBeenCalledWith("/api/videos", {
        params: { page: 2, limit: 20, source: "youtube" },
      });
    });

    it("should fetch single video by ID", async () => {
      const mockAxios = require("axios").default.create();
      const mockResponse = {
        data: {
          success: true,
          video: { _id: "test123", title: "Test Video" },
        },
      };
      
      mockAxios.get.mockResolvedValue(mockResponse);
      
      const { getVideoById } = useApi();
      const result = await getVideoById("test123");
      
      expect(mockAxios.get).toHaveBeenCalledWith("/api/videos/test123");
      expect(result).toEqual(mockResponse.data);
    });

    it("should handle video fetch errors", async () => {
      const mockAxios = require("axios").default.create();
      const mockError = new Error("Network error");
      
      mockAxios.get.mockRejectedValue(mockError);
      
      const { getVideos } = useApi();
      
      await expect(getVideos()).rejects.toThrow("Network error");
    });
  });

  describe("Interaction API Methods", () => {
    it("should record user interaction", async () => {
      const mockAxios = require("axios").default.create();
      const mockResponse = {
        data: { success: true, message: "Interaction recorded" },
      };
      
      mockAxios.post.mockResolvedValue(mockResponse);
      
      const { recordInteraction } = useApi();
      const result = await recordInteraction("video123", "like", "session456");
      
      expect(mockAxios.post).toHaveBeenCalledWith("/api/interactions", {
        videoId: "video123",
        interactionType: "like",
        sessionId: "session456",
      });
      expect(result).toEqual(mockResponse.data);
    });

    it("should fetch interaction statistics", async () => {
      const mockAxios = require("axios").default.create();
      const mockResponse = {
        data: {
          success: true,
          stats: { totalLikes: 100, totalDislikes: 20 },
        },
      };
      
      mockAxios.get.mockResolvedValue(mockResponse);
      
      const { getInteractionStats } = useApi();
      const result = await getInteractionStats();
      
      expect(mockAxios.get).toHaveBeenCalledWith("/api/interactions/stats");
      expect(result).toEqual(mockResponse.data);
    });

    it("should handle interaction errors", async () => {
      const mockAxios = require("axios").default.create();
      const mockError = new Error("Validation error");
      
      mockAxios.post.mockRejectedValue(mockError);
      
      const { recordInteraction } = useApi();
      
      await expect(
        recordInteraction("invalid", "like", "session")
      ).rejects.toThrow("Validation error");
    });
  });

  describe("Error Handling", () => {
    it("should handle 404 errors", async () => {
      const mockAxios = require("axios").default.create();
      const mockError = {
        response: { status: 404, data: { message: "Not found" } },
      };
      
      mockAxios.get.mockRejectedValue(mockError);
      
      const { getVideoById } = useApi();
      
      await expect(getVideoById("nonexistent")).rejects.toMatchObject({
        response: { status: 404 },
      });
    });

    it("should handle 500 errors", async () => {
      const mockAxios = require("axios").default.create();
      const mockError = {
        response: { status: 500, data: { message: "Server error" } },
      };
      
      mockAxios.get.mockRejectedValue(mockError);
      
      const { getVideos } = useApi();
      
      await expect(getVideos()).rejects.toMatchObject({
        response: { status: 500 },
      });
    });

    it("should handle network timeouts", async () => {
      const mockAxios = require("axios").default.create();
      const mockError = { code: "ECONNABORTED", message: "timeout" };
      
      mockAxios.get.mockRejectedValue(mockError);
      
      const { getVideos } = useApi();
      
      await expect(getVideos()).rejects.toMatchObject({
        code: "ECONNABORTED",
      });
    });
  });

  describe("Request/Response Interceptors", () => {
    it("should add request timestamp", () => {
      const mockAxios = require("axios").default.create();
      
      useApi();
      
      const requestInterceptor = mockAxios.interceptors.request.use.mock.calls[0][0];
      const config = { headers: {} };
      const result = requestInterceptor(config);
      
      expect(result.headers["X-Request-Time"]).toBeDefined();
    });

    it("should handle response errors in interceptor", () => {
      const mockAxios = require("axios").default.create();
      
      useApi();
      
      const responseErrorInterceptor = mockAxios.interceptors.response.use.mock.calls[0][1];
      const error = { response: { status: 401 } };
      
      expect(() => responseErrorInterceptor(error)).toThrow();
    });
  });
});
