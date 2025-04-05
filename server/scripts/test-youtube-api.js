import dotenv from 'dotenv';
import youtubeService from '../services/youtube.service.js';

// Load environment variables
dotenv.config();

const testYouTubeAPI = async () => {
  try {
    console.log('Testing YouTube API integration...');
    
    // Test trending videos
    console.log('Fetching trending videos...');
    const trendingVideos = await youtubeService.fetchTrendingVideos({
      maxResults: 5
    });
    
    console.log(`Successfully fetched ${trendingVideos.length} trending videos:`);
    trendingVideos.forEach((video, index) => {
      console.log(`${index + 1}. ${video.title} - ${video.channelTitle} (${video.viewCount} views)`);
    });
    
    // Test search videos
    console.log('\nSearching for videos with query "javascript tutorial"...');
    const searchResults = await youtubeService.searchVideos({
      query: 'javascript tutorial',
      maxResults: 5
    });
    
    console.log(`Successfully fetched ${searchResults.length} search results:`);
    searchResults.forEach((video, index) => {
      console.log(`${index + 1}. ${video.title} - ${video.channelTitle} (${video.viewCount} views)`);
    });
    
    console.log('\nYouTube API integration test completed successfully!');
  } catch (error) {
    console.error('Error in YouTube API test:', error.message);
    process.exit(1);
  }
};

testYouTubeAPI(); 