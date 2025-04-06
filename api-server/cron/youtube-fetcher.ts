import * as youtubeService from '../services/youtube.service.js';
import type { TransformedVideo } from '../services/youtube.service.js';
import { formatDuration, formatCount } from '../utils/formatters.js';

// Define interfaces for options and video data
interface FetchOptions {
  maxResults?: number;
  regionCode?: string;
  videoCategoryId?: string;
}

// Extend TransformedVideo with additional formatting fields
export interface FormattedVideo extends TransformedVideo {
  formattedDuration?: string;
  formattedViewCount?: string;
  formattedLikeCount?: string;
  formattedCommentCount?: string;
  fetchedAt: Date;
  category?: {
    id: string;
    name: string;
  };
}

interface Category {
  id: string;
  name: string;
}

/**
 * Fetches trending videos from YouTube and formats them for storage
 * @param {FetchOptions} options - Fetching options
 * @returns {Promise<FormattedVideo[]>} - Array of formatted videos
 */
export const fetchTrendingVideosForStorage = async (
  options: FetchOptions = {}
): Promise<FormattedVideo[]> => {
  const {
    maxResults = 50,
    regionCode = 'US',
    videoCategoryId = '0',
  } = options;

  try {
    console.log(`[YouTube Fetcher] Starting to fetch ${maxResults} trending videos...`);
    const videos: TransformedVideo[] = await youtubeService.fetchTrendingVideos({
      maxResults,
      regionCode,
      videoCategoryId,
    });

    // Add formatted fields for display
    const formattedVideos: FormattedVideo[] = videos.map((video: TransformedVideo) => ({
      ...video,
      formattedDuration: video.duration ? formatDuration(video.duration) : undefined,
      formattedViewCount: formatCount(video.viewCount.toString()),
      formattedLikeCount: formatCount(video.likeCount.toString()),
      formattedCommentCount: formatCount(video.commentCount.toString()),
      fetchedAt: new Date(),
    }));

    console.log(`[YouTube Fetcher] Successfully fetched ${formattedVideos.length} videos`);
    return formattedVideos;
  } catch (error) {
    console.error('[YouTube Fetcher] Error fetching trending videos:', (error as Error).message);
    throw error; // Re-throw the error after logging
  }
};

/**
 * Fetches videos for specific categories
 * @returns {Promise<FormattedVideo[]>} - Array of formatted videos
 */
export const fetchVideosByCategories = async (): Promise<FormattedVideo[]> => {
  // Common YouTube category IDs
  const categories: Category[] = [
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

  const allVideos: FormattedVideo[] = [];

  for (const category of categories) {
    try {
      console.log(`[YouTube Fetcher] Fetching videos for category: ${category.name}`);
      const videos: FormattedVideo[] = await fetchTrendingVideosForStorage({
        maxResults: 10, // Fetch fewer per category
        videoCategoryId: category.id,
      });

      // Add category information to videos
      const videosWithCategory: FormattedVideo[] = videos.map((video: FormattedVideo) => ({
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
      console.error(`[YouTube Fetcher] Error fetching category ${category.name}:`, (error as Error).message);
      // Continue with next category even if one fails
      // No explicit continue needed, loop proceeds automatically
    }
  }

  return allVideos;
};

// Export individually
// export default {
//   fetchTrendingVideosForStorage,
//   fetchVideosByCategories,
// }; 