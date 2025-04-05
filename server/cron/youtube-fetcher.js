import youtubeService from '../services/youtube.service.js';
import { formatDuration, formatCount } from '../utils/formatters.js';

/**
 * Fetches trending videos from YouTube and formats them for storage
 * @param {Object} options - Fetching options
 * @returns {Promise<Array>} - Array of formatted videos
 */
export const fetchTrendingVideosForStorage = async (options = {}) => {
  const {
    maxResults = 50,
    regionCode = 'US',
    videoCategoryId = '0',
  } = options;

  try {
    console.log(`[YouTube Fetcher] Starting to fetch ${maxResults} trending videos...`);
    const videos = await youtubeService.fetchTrendingVideos({
      maxResults,
      regionCode,
      videoCategoryId,
    });

    // Add formatted fields for display
    const formattedVideos = videos.map(video => ({
      ...video,
      formattedDuration: formatDuration(video.duration),
      formattedViewCount: formatCount(video.viewCount),
      formattedLikeCount: formatCount(video.likeCount),
      formattedCommentCount: formatCount(video.commentCount),
      fetchedAt: new Date(),
    }));

    console.log(`[YouTube Fetcher] Successfully fetched ${formattedVideos.length} videos`);
    return formattedVideos;
  } catch (error) {
    console.error('[YouTube Fetcher] Error fetching trending videos:', error.message);
    throw error;
  }
};

/**
 * Fetches videos for specific categories
 * @returns {Promise<Array>} - Array of formatted videos
 */
export const fetchVideosByCategories = async () => {
  // Common YouTube category IDs
  const categories = [
    { id: '1', name: 'Film & Animation' },
    { id: '2', name: 'Autos & Vehicles' },
    { id: '10', name: 'Music' },
    { id: '15', name: 'Pets & Animals' },
    { id: '17', name: 'Sports' },
    { id: '19', name: 'Travel & Events' },
    { id: '20', name: 'Gaming' },
    { id: '23', name: 'Comedy' },
    { id: '24', name: 'Entertainment' },
    { id: '25', name: 'News & Politics' },
    { id: '26', name: 'Howto & Style' },
    { id: '27', name: 'Education' },
    { id: '28', name: 'Science & Technology' },
  ];

  const allVideos = [];

  for (const category of categories) {
    try {
      console.log(`[YouTube Fetcher] Fetching videos for category: ${category.name}`);
      const videos = await fetchTrendingVideosForStorage({
        maxResults: 10,
        videoCategoryId: category.id,
      });

      // Add category information to videos
      const videosWithCategory = videos.map(video => ({
        ...video,
        category: {
          id: category.id,
          name: category.name,
        },
      }));

      allVideos.push(...videosWithCategory);

      // Add a small delay to avoid hitting rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`[YouTube Fetcher] Error fetching category ${category.name}:`, error.message);
      // Continue with next category even if one fails
      continue;
    }
  }

  return allVideos;
};

export default {
  fetchTrendingVideosForStorage,
  fetchVideosByCategories,
}; 