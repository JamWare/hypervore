import axios from "axios";
import type { Video } from "~/types";

// Define API response types
interface APIVideoResponse {
  _id: string; // MongoDB ID
  youtubeId: string; // YouTube's actual video ID
  // id?: string; // This can be removed if youtubeId is the definitive one from API
  title: string;
  thumbnail: string; // Should now be a string URL from backend
  duration: number;
  views: number;
  publishedAt: string;
  channelTitle: string;
  channelThumbnail: string;
}

interface PaginatedResponse {
  success: boolean;
  videos: APIVideoResponse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Create Axios instance with the API base URL
const apiClient = axios.create({
  baseURL: "http://localhost:3001/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Helper function to transform an API video to frontend Video type
const transformVideo = (item: APIVideoResponse): Video => {
  const transformed = {
    id: item.youtubeId || "", // Use youtubeId as the primary ID for the frontend Video object
    title: item.title || "",
    thumbnail: item.thumbnail || "/images/placeholder.jpg", // Backend now sends a string URL
    duration: typeof item.duration === "number" ? item.duration : 0, // Backend now sends a number
    views: typeof item.views === "number" ? item.views : 0,
    publishedAt: item.publishedAt || new Date().toISOString(),
    channelTitle: item.channelTitle || "",
    channelThumbnail:
      item.channelThumbnail || "/images/channel-placeholder.jpg",
  };
  console.log("🔄 Transforming video:", item.title, "->", transformed);
  return transformed;
};

// Helper function to format the API response with proper types
const formatResponse = (response: {
  data: PaginatedResponse | APIVideoResponse[];
}) => {
  try {
    // Handle paginated response
    if ("success" in response.data && "videos" in response.data) {
      const paginatedResponse = response.data as PaginatedResponse;
      return {
        data: paginatedResponse.videos.map(transformVideo),
        pagination: paginatedResponse.pagination,
      };
    }

    // Handle array response
    if (Array.isArray(response.data)) {
      return {
        data: response.data.map(transformVideo),
        pagination: null,
      };
    }

    // Handle unexpected response format
    console.warn("Unexpected API response format:", response);
    return { data: [], pagination: null };
  } catch (error) {
    console.error("Error formatting response:", error);
    return { data: [], pagination: null };
  }
};

// Define interface for getTopVideos parameters
interface GetTopVideosParams {
  page?: number;
  limit?: number;
  category?: string;
}

export const apiService = {
  // Get videos with pagination and optional category filter
  getTopVideos: async (page = 1, limit = 10, category?: string) => {
    console.log("📡 API Service: getTopVideos called with:", {
      page,
      limit,
      category,
    });
    try {
      const params: GetTopVideosParams = { page, limit };
      if (category && category !== "All") {
        params.category = category;
      }
      console.log("📡 Fetching videos with params:", params);
      const response = await apiClient.get<PaginatedResponse>("/videos", {
        params,
      });
      console.log("📡 Raw API response:", response.data);
      const formatted = formatResponse(response);
      console.log("📡 Formatted response:", formatted);
      return formatted;
    } catch (error) {
      console.error("📡 API error fetching videos:", error);
      return { data: [], pagination: null };
    }
  },

  // Record user interaction (underhyped/overhyped)
  recordInteraction: async (
    videoId: string,
    action: "underhyped" | "overhyped"
  ) => {
    try {
      const response = await apiClient.post<APIResponse>("/interactions", {
        videoId,
        action,
      });
      if (!response.data.success) {
        throw new Error(
          response.data.message || "Failed to record interaction"
        );
      }
      return response.data;
    } catch (error) {
      console.error(`API error recording ${action}:`, error);
      throw error;
    }
  },
};
