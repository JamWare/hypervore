import axios from 'axios';
import { YOUTUBE_API_KEY } from '../config/api-keys.js';

// Base URL for YouTube Data API v3
const YOUTUBE_API_BASE_URL = 'https://www.googleapis.com/youtube/v3';

// --- Interfaces --- //
interface YouTubeThumbnail {
  url: string;
  width: number;
  height: number;
}

interface YouTubeThumbnails {
  default?: YouTubeThumbnail;
  medium?: YouTubeThumbnail;
  high?: YouTubeThumbnail;
  standard?: YouTubeThumbnail;
  maxres?: YouTubeThumbnail;
}

interface YouTubeSnippet {
  publishedAt: string;
  channelId: string;
  title: string;
  description: string;
  thumbnails: YouTubeThumbnails;
  channelTitle: string;
  // Add other potential snippet properties if needed
}

interface YouTubeContentDetails {
  duration: string;
  // Add other potential contentDetails properties if needed
}

interface YouTubeStatistics {
  viewCount: string;
  likeCount: string;
  favoriteCount: string;
  commentCount: string;
}

interface YouTubeStatus {
  embeddable: boolean;
}

interface YouTubeVideoItem {
  kind: string;
  etag: string;
  id: string; // For video list response
  snippet: YouTubeSnippet;
  contentDetails: YouTubeContentDetails;
  statistics: YouTubeStatistics;
  status: YouTubeStatus;
}

interface YouTubeSearchItem {
  kind: string;
  etag: string;
  id: {
    kind: string;
    videoId: string;
  };
  snippet: YouTubeSnippet; // Search results might have a slightly different snippet structure
}

interface YouTubeApiResponse<T> {
  kind: string;
  etag: string;
  items: T[];
  nextPageToken?: string;
  pageInfo: {
    totalResults: number;
    resultsPerPage: number;
  };
}

interface FetchTrendingOptions {
  maxResults?: number;
  regionCode?: string;
  videoCategoryId?: string;
}

interface SearchVideosOptions {
  query: string;
  maxResults?: number;
  regionCode?: string;
}

// Define the structure of our transformed video object
// Export the interface so it can be used elsewhere
export interface TransformedVideo {
  sourceId: string;
  source: string;
  title: string;
  description: string;
  publishedAt: string;
  channelId: string;
  channelTitle: string;
  thumbnails: {
    default?: string;
    medium?: string;
    high?: string;
    standard?: string;
    maxres?: string;
  };
  duration?: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  videoUrl: string;
  embeddable: boolean;
}

// --- Service Functions --- //

/**
 * Fetches trending videos from YouTube
 * @param {FetchTrendingOptions} options - Options for fetching videos
 * @returns {Promise<TransformedVideo[]>} - Array of formatted video objects
 */
export const fetchTrendingVideos = async (
  options: FetchTrendingOptions = {}
): Promise<TransformedVideo[]> => {
  const {
    maxResults = 50,
    regionCode = 'US',
    videoCategoryId = '0',
  } = options;

  try {
    const response = await axios.get<YouTubeApiResponse<YouTubeVideoItem>>(
      `${YOUTUBE_API_BASE_URL}/videos`,
      {
        params: {
          part: 'snippet,contentDetails,statistics,status', // Added status for embeddable
          chart: 'mostPopular',
          regionCode,
          maxResults,
          videoCategoryId,
          key: YOUTUBE_API_KEY,
        },
      }
    );

    return transformVideos(response.data.items);
  } catch (error) {
    // Use unknown and type guards for better error handling
    let message = 'Failed to fetch trending videos from YouTube';
    if (axios.isAxiosError(error)) {
      console.error('Error fetching trending videos from YouTube:', error.message);
      if (error.response) {
        console.error('YouTube API response:', error.response.data);
        // Attempt to get a more specific error message
        message = error.response?.data?.error?.message || message;
      }
    } else {
      // Handle non-Axios errors
      console.error('An unexpected error occurred:', error);
      if (error instanceof Error) {
        message = error.message;
      }
    }
    throw new Error(message);
  }
};

/**
 * Searches for videos on YouTube
 * @param {SearchVideosOptions} options - Search options
 * @returns {Promise<TransformedVideo[]>} - Array of formatted video objects
 */
export const searchVideos = async (
  options: SearchVideosOptions
): Promise<TransformedVideo[]> => {
  const {
    query,
    maxResults = 50,
    regionCode = 'US',
  } = options;

  // Query is mandatory, already checked in the function call signature
  // if (!query) {
  //   throw new Error('Search query is required');
  // }

  try {
    // First get search results (this doesn't include statistics)
    const searchResponse = await axios.get<YouTubeApiResponse<YouTubeSearchItem>>(
      `${YOUTUBE_API_BASE_URL}/search`,
      {
        params: {
          part: 'snippet',
          maxResults,
          q: query,
          type: 'video',
          regionCode,
          key: YOUTUBE_API_KEY,
        },
      }
    );

    // Extract video IDs from search results
    const videoIds = searchResponse.data.items
      .map((item) => item.id.videoId)
      .join(',');

    // If no videos found, return empty array
    if (!videoIds) {
      return [];
    }

    // Get full video details using video IDs
    const videoResponse = await axios.get<YouTubeApiResponse<YouTubeVideoItem>>(
      `${YOUTUBE_API_BASE_URL}/videos`,
      {
        params: {
          part: 'snippet,contentDetails,statistics,status', // Added status for embeddable
          id: videoIds,
          key: YOUTUBE_API_KEY,
        },
      }
    );

    return transformVideos(videoResponse.data.items);
  } catch (error) {
    // Use unknown and type guards for better error handling
    let message = 'Failed to search videos on YouTube';
    if (axios.isAxiosError(error)) {
      console.error('Error searching videos on YouTube:', error.message);
      if (error.response) {
        console.error('YouTube API response:', error.response.data);
        message = error.response?.data?.error?.message || message;
      }
    } else {
      console.error('An unexpected error occurred:', error);
      if (error instanceof Error) {
        message = error.message;
      }
    }
    throw new Error(message);
  }
};

/**
 * Transforms YouTube API video format to our application format
 * @param {YouTubeVideoItem[]} videos - Videos from YouTube API
 * @returns {TransformedVideo[]} - Transformed video objects
 */
const transformVideos = (videos: YouTubeVideoItem[]): TransformedVideo[] => {
  return videos.map((video): TransformedVideo => ({
    sourceId: video.id,
    source: 'youtube',
    title: video.snippet.title,
    description: video.snippet.description,
    publishedAt: video.snippet.publishedAt,
    channelId: video.snippet.channelId,
    channelTitle: video.snippet.channelTitle,
    thumbnails: {
      default: video.snippet.thumbnails.default?.url,
      medium: video.snippet.thumbnails.medium?.url,
      high: video.snippet.thumbnails.high?.url,
      standard: video.snippet.thumbnails.standard?.url,
      maxres: video.snippet.thumbnails.maxres?.url,
    },
    duration: video.contentDetails?.duration,
    // Ensure statistics potentially undefined properties are handled
    viewCount: parseInt(video.statistics?.viewCount || '0', 10),
    likeCount: parseInt(video.statistics?.likeCount || '0', 10),
    commentCount: parseInt(video.statistics?.commentCount || '0', 10),
    videoUrl: `https://www.youtube.com/watch?v=${video.id}`,
    // Handle potentially undefined status
    embeddable: video.status?.embeddable ?? true, // Use nullish coalescing for default
  }));
};

// Export individually
// export default {
//   fetchTrendingVideos,
//   searchVideos,
// }; 