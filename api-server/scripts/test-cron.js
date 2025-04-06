import dotenv from 'dotenv';
import youtubeFetcher from '../cron/youtube-fetcher.js';

// Load environment variables
dotenv.config();

const testCronFunctionality = async () => {
  try {
    console.log('Testing cron functionality...');
    
    // Test trending videos fetch
    console.log('\nTesting trending videos fetch...');
    const trendingVideos = await youtubeFetcher.fetchTrendingVideosForStorage({
      maxResults: 5
    });
    
    console.log(`Successfully fetched ${trendingVideos.length} trending videos:`);
    trendingVideos.forEach((video, index) => {
      console.log(`${index + 1}. ${video.title}`);
      console.log(`   Views: ${video.formattedViewCount}`);
      console.log(`   Duration: ${video.formattedDuration}`);
      console.log(`   Fetched at: ${video.fetchedAt}`);
    });
    
    // Test category videos fetch
    console.log('\nTesting category videos fetch...');
    const categoryVideos = await youtubeFetcher.fetchVideosByCategories();
    
    console.log(`Successfully fetched ${categoryVideos.length} videos from all categories:`);
    const videosByCategory = {};
    categoryVideos.forEach(video => {
      const categoryName = video.category.name;
      if (!videosByCategory[categoryName]) {
        videosByCategory[categoryName] = 0;
      }
      videosByCategory[categoryName]++;
    });
    
    console.log('\nVideos per category:');
    Object.entries(videosByCategory).forEach(([category, count]) => {
      console.log(`${category}: ${count} videos`);
    });
    
    console.log('\nCron functionality test completed successfully!');
  } catch (error) {
    console.error('Error in cron functionality test:', error.message);
    process.exit(1);
  }
};

testCronFunctionality(); 