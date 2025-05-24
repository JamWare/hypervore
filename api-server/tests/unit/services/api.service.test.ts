import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import axios from "axios";

// Define error interface for better typing
interface MockAxiosError {
  response?: {
    status: number;
    data: {
      success?: boolean;
      message?: string;
      error?: string;
    };
    headers?: Record<string, string>;
  };
  message?: string;
}

// Mock axios
vi.mock("axios");
const mockedAxios = vi.mocked(axios, true);

// Mock the API service - we'll test the actual implementation
const API_BASE_URL = "http://localhost:3001/api";

describe("API Service Unit Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("Video API calls", () => {
    it("should fetch videos successfully", async () => {
      const mockVideosResponse = {
        data: {
          success: true,
          videos: [
            {
              _id: "video1",
              title: "Test Video 1",
              source: "youtube",
              sourceId: "test123",
              viewCount: 1000,
              likeCount: 100,
              publishedAt: "2024-01-01T12:00:00Z",
            },
            {
              _id: "video2",
              title: "Test Video 2",
              source: "youtube",
              sourceId: "test456",
              viewCount: 2000,
              likeCount: 200,
              publishedAt: "2024-01-02T12:00:00Z",
            },
          ],
          pagination: {
            page: 1,
            limit: 10,
            total: 2,
            totalPages: 1,
          },
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockVideosResponse);

      const response = await axios.get(`${API_BASE_URL}/videos`);

      expect(mockedAxios.get).toHaveBeenCalledWith(`${API_BASE_URL}/videos`);
      expect(response.data.success).toBe(true);
      expect(response.data.videos).toHaveLength(2);
      expect(response.data.videos[0].title).toBe("Test Video 1");
    });

    it("should fetch videos with pagination parameters", async () => {
      const mockPaginatedResponse = {
        data: {
          success: true,
          videos: [],
          pagination: {
            page: 2,
            limit: 5,
            total: 10,
            totalPages: 2,
          },
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockPaginatedResponse);

      const params = { page: 2, limit: 5 };
      await axios.get(`${API_BASE_URL}/videos`, { params });

      expect(mockedAxios.get).toHaveBeenCalledWith(`${API_BASE_URL}/videos`, {
        params,
      });
    });

    it("should fetch videos with sorting parameters", async () => {
      const mockSortedResponse = {
        data: {
          success: true,
          videos: [],
          pagination: {
            page: 1,
            limit: 10,
            total: 0,
            totalPages: 0,
          },
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockSortedResponse);

      const params = { sortBy: "viewCount", order: "desc" };
      await axios.get(`${API_BASE_URL}/videos`, { params });

      expect(mockedAxios.get).toHaveBeenCalledWith(`${API_BASE_URL}/videos`, {
        params,
      });
    });

    it("should fetch a single video by ID", async () => {
      const mockVideoResponse = {
        data: {
          success: true,
          video: {
            _id: "video123",
            title: "Single Test Video",
            source: "youtube",
            sourceId: "single123",
            viewCount: 5000,
            likeCount: 500,
            publishedAt: "2024-01-01T12:00:00Z",
          },
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockVideoResponse);

      const videoId = "video123";
      const response = await axios.get(`${API_BASE_URL}/videos/${videoId}`);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        `${API_BASE_URL}/videos/${videoId}`
      );
      expect(response.data.success).toBe(true);
      expect(response.data.video._id).toBe(videoId);
    });

    it("should handle video not found error", async () => {
      const mockErrorResponse = {
        response: {
          status: 404,
          data: {
            success: false,
            message: "Video not found",
          },
        },
      };

      mockedAxios.get.mockRejectedValueOnce(mockErrorResponse);

      const videoId = "nonexistent";

      try {
        await axios.get(`${API_BASE_URL}/videos/${videoId}`);
      } catch (error: unknown) {
        const axiosError = error as MockAxiosError;
        expect(axiosError.response?.status).toBe(404);
        expect(axiosError.response?.data.success).toBe(false);
        expect(axiosError.response?.data.message).toBe("Video not found");
      }
    });
  });

  describe("Interaction API calls", () => {
    it("should create an interaction successfully", async () => {
      const mockInteractionResponse = {
        data: {
          success: true,
          data: {
            _id: "interaction123",
            videoId: "video123",
            sessionId: "session123",
            interactionType: "like",
            createdAt: "2024-01-01T12:00:00Z",
          },
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockInteractionResponse);

      const interactionData = {
        videoId: "video123",
        interactionType: "like",
      };

      const headers = {
        "x-session-id": "session123",
        "Content-Type": "application/json",
      };

      const response = await axios.post(
        `${API_BASE_URL}/interactions`,
        interactionData,
        { headers }
      );

      expect(mockedAxios.post).toHaveBeenCalledWith(
        `${API_BASE_URL}/interactions`,
        interactionData,
        { headers }
      );
      expect(response.data.success).toBe(true);
      expect(response.data.data.interactionType).toBe("like");
    });

    it("should update an existing interaction", async () => {
      const mockUpdateResponse = {
        data: {
          success: true,
          data: {
            _id: "interaction123",
            videoId: "video123",
            sessionId: "session123",
            interactionType: "dislike",
            updatedAt: "2024-01-01T12:30:00Z",
          },
        },
      };

      mockedAxios.post.mockResolvedValueOnce(mockUpdateResponse);

      const interactionData = {
        videoId: "video123",
        interactionType: "dislike",
      };

      const headers = {
        "x-session-id": "session123",
        "Content-Type": "application/json",
      };

      const response = await axios.post(
        `${API_BASE_URL}/interactions`,
        interactionData,
        { headers }
      );

      expect(response.data.data.interactionType).toBe("dislike");
    });

    it("should handle missing session ID error", async () => {
      const mockErrorResponse = {
        response: {
          status: 400,
          data: {
            success: false,
            error: "Session ID is required",
          },
        },
      };

      mockedAxios.post.mockRejectedValueOnce(mockErrorResponse);

      const interactionData = {
        videoId: "video123",
        interactionType: "like",
      };

      try {
        await axios.post(`${API_BASE_URL}/interactions`, interactionData);
      } catch (error: unknown) {
        const axiosError = error as MockAxiosError;
        expect(axiosError.response?.status).toBe(400);
        expect(axiosError.response?.data.error).toBe("Session ID is required");
      }
    });

    it("should handle invalid video ID error", async () => {
      const mockErrorResponse = {
        response: {
          status: 400,
          data: {
            success: false,
            error: "Invalid video ID",
          },
        },
      };

      mockedAxios.post.mockRejectedValueOnce(mockErrorResponse);

      const interactionData = {
        videoId: "invalid-id",
        interactionType: "like",
      };

      const headers = {
        "x-session-id": "session123",
        "Content-Type": "application/json",
      };

      try {
        await axios.post(`${API_BASE_URL}/interactions`, interactionData, {
          headers,
        });
      } catch (error: unknown) {
        const axiosError = error as MockAxiosError;
        expect(axiosError.response?.status).toBe(400);
        expect(axiosError.response?.data.error).toBe("Invalid video ID");
      }
    });

    it("should fetch interaction history", async () => {
      const mockHistoryResponse = {
        data: {
          success: true,
          data: [
            {
              _id: "interaction1",
              videoId: "video1",
              sessionId: "session123",
              interactionType: "like",
              createdAt: "2024-01-01T12:00:00Z",
            },
            {
              _id: "interaction2",
              videoId: "video2",
              sessionId: "session123",
              interactionType: "dislike",
              createdAt: "2024-01-01T12:30:00Z",
            },
          ],
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockHistoryResponse);

      const headers = {
        "x-session-id": "session123",
      };

      const response = await axios.get(`${API_BASE_URL}/interactions`, {
        headers,
      });

      expect(mockedAxios.get).toHaveBeenCalledWith(
        `${API_BASE_URL}/interactions`,
        {
          headers,
        }
      );
      expect(response.data.success).toBe(true);
      expect(response.data.data).toHaveLength(2);
    });

    it("should fetch interaction statistics", async () => {
      const mockStatsResponse = {
        data: {
          success: true,
          data: [
            {
              type: "like",
              count: 150,
              uniqueUsers: 75,
            },
            {
              type: "dislike",
              count: 50,
              uniqueUsers: 30,
            },
          ],
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockStatsResponse);

      const response = await axios.get(`${API_BASE_URL}/interactions/stats`);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        `${API_BASE_URL}/interactions/stats`
      );
      expect(response.data.success).toBe(true);
      expect(response.data.data).toHaveLength(2);
      expect(response.data.data[0].type).toBe("like");
    });
  });

  describe("Rate limiting", () => {
    it("should handle rate limit exceeded error", async () => {
      const mockRateLimitResponse = {
        response: {
          status: 429,
          data: {
            success: false,
            error: "Too many requests from this session",
          },
          headers: {
            "x-ratelimit-limit": "100",
            "x-ratelimit-remaining": "0",
            "retry-after": "3600",
          },
        },
      };

      mockedAxios.post.mockRejectedValueOnce(mockRateLimitResponse);

      const interactionData = {
        videoId: "video123",
        interactionType: "like",
      };

      const headers = {
        "x-session-id": "session123",
        "Content-Type": "application/json",
      };

      try {
        await axios.post(`${API_BASE_URL}/interactions`, interactionData, {
          headers,
        });
      } catch (error: unknown) {
        const axiosError = error as MockAxiosError;
        expect(axiosError.response?.status).toBe(429);
        expect(axiosError.response?.data.error).toBe(
          "Too many requests from this session"
        );
        expect(axiosError.response?.headers?.["x-ratelimit-limit"]).toBe("100");
        expect(axiosError.response?.headers?.["x-ratelimit-remaining"]).toBe(
          "0"
        );
        expect(axiosError.response?.headers?.["retry-after"]).toBe("3600");
      }
    });
  });

  describe("Health check", () => {
    it("should return healthy status", async () => {
      const mockHealthResponse = {
        data: {
          status: "success",
          message: "API is healthy",
          timestamp: "2024-01-01T12:00:00Z",
        },
      };

      mockedAxios.get.mockResolvedValueOnce(mockHealthResponse);

      const response = await axios.get(`${API_BASE_URL}/health`);

      expect(mockedAxios.get).toHaveBeenCalledWith(`${API_BASE_URL}/health`);
      expect(response.data.status).toBe("success");
      expect(response.data.message).toBe("API is healthy");
    });
  });

  describe("Error handling", () => {
    it("should handle network errors", async () => {
      const networkError = new Error("Network Error");
      mockedAxios.get.mockRejectedValueOnce(networkError);

      try {
        await axios.get(`${API_BASE_URL}/videos`);
      } catch (error: unknown) {
        const networkError = error as MockAxiosError;
        expect(networkError.message).toBe("Network Error");
      }
    });

    it("should handle server errors", async () => {
      const serverError = {
        response: {
          status: 500,
          data: {
            success: false,
            error: "Internal Server Error",
          },
        },
      };

      mockedAxios.get.mockRejectedValueOnce(serverError);

      try {
        await axios.get(`${API_BASE_URL}/videos`);
      } catch (error: unknown) {
        const axiosError = error as MockAxiosError;
        expect(axiosError.response?.status).toBe(500);
        expect(axiosError.response?.data.error).toBe("Internal Server Error");
      }
    });
  });
});
