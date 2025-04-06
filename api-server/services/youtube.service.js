import axios from 'axios';
import { YOUTUBE_API_KEY } from '../config/api-keys.js';

// Base URL for YouTube Data API v3
const YOUTUBE_API_BASE_URL = 'https://www.googleapis.com/youtube/v3';

/**
 * Fetches trending videos from YouTube
 * @param {Object} options - Options for fetching videos
 * @param {number} options.maxResults - Maximum number of results to return (default: 50)
 * @param {string} options.regionCode - ISO 3166-1 alpha-2 country code (default: 'US')
 * @param {string} options.videoCategoryId - YouTube video category ID (default: '0' for all)
 * @returns {Promise<Array>} - Array of formatted video objects
 */
export const fetchTrendingVideos = async (options = {}) => {
  const {
    maxResults = 50,
    regionCode = 'US',
    videoCategoryId = '0',
  } = options;

  try {
    const response = await axios.get(`${YOUTUBE_API_BASE_URL}/videos`, {
      params: {
        part: 'snippet,contentDetails,statistics',
        chart: 'mostPopular',
        regionCode,
        maxResults,
        videoCategoryId,
        key: YOUTUBE_API_KEY,
      },
    });

    return transformVideos(response.data.items);
  } catch (error) {
    console.error('Error fetching trending videos from YouTube:', error.message);
    if (error.response) {
      console.error('YouTube API response:', error.response.data);
    }
    throw new Error('Failed to fetch trending videos from YouTube');
  }
};

/**
 * Searches for videos on YouTube
 * @param {Object} options - Search options
 * @param {string} options.query - Search query
 * @param {number} options.maxResults - Maximum number of results to return (default: 50)
 * @param {string} options.regionCode - ISO 3166-1 alpha-2 country code (default: 'US')
 * @returns {Promise<Array>} - Array of formatted video objects
 */
export const searchVideos = async (options = {}) => {
  const {
    query,
    maxResults = 50,
    regionCode = 'US',
  } = options;

  if (!query) {
    throw new Error('Search query is required');
  }

  try {
    // First get search results (this doesn't include statistics)
    const searchResponse = await axios.get(`${YOUTUBE_API_BASE_URL}/search`, {
      params: {
        part: 'snippet',
        maxResults,
        q: query,
        type: 'video',
        regionCode,
        key: YOUTUBE_API_KEY,
      },
    });

    // Extract video IDs from search results
    const videoIds = searchResponse.data.items.map(item => item.id.videoId).join(',');

    // If no videos found, return empty array
    if (!videoIds) {
      return [];
    }

    // Get full video details using video IDs
    const videoResponse = await axios.get(`${YOUTUBE_API_BASE_URL}/videos`, {
      params: {
        part: 'snippet,contentDetails,statistics',
        id: videoIds,
        key: YOUTUBE_API_KEY,
      },
    });

    return transformVideos(videoResponse.data.items);
  } catch (error) {
    console.error('Error searching videos on YouTube:', error.message);
    if (error.response) {
      console.error('YouTube API response:', error.response.data);
    }
    throw new Error('Failed to search videos on YouTube');
  }
};

/**
 * Transforms YouTube API video format to our application format
 * @param {Array} videos - Videos from YouTube API
 * @returns {Array} - Transformed video objects
 */
const transformVideos = (videos) => {
  return videos.map(video => ({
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
    viewCount: parseInt(video.statistics?.viewCount || 0, 10),
    likeCount: parseInt(video.statistics?.likeCount || 0, 10),
    commentCount: parseInt(video.statistics?.commentCount || 0, 10),
    videoUrl: `https://www.youtube.com/watch?v=${video.id}`,
    embeddable: video.status?.embeddable || true,
  }));
};

export default {
  fetchTrendingVideos,
  searchVideos,
}; 