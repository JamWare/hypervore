/**
 * Test script for Reddit API integration
 * Run with: npm run test:reddit
 */

require('dotenv').config();
const { redditService } = require('../dist/services/reddit.service');
const { connectDB } = require('../dist/db/connection');
const { AIContent } = require('../dist/models/AIContent');

async function testRedditAPI() {
  console.log('🔧 Testing Reddit API Integration...\n');

  try {
    // Test 1: Check environment variables
    console.log('1️⃣ Checking environment variables...');
    const hasCredentials = process.env.REDDIT_CLIENT_ID && process.env.REDDIT_CLIENT_SECRET;
    if (!hasCredentials) {
      console.error('❌ Missing Reddit API credentials in .env file');
      console.log('Please add REDDIT_CLIENT_ID and REDDIT_CLIENT_SECRET to your .env file');
      console.log('Get your credentials at: https://www.reddit.com/prefs/apps');
      return;
    }
    console.log('✅ Reddit credentials found\n');

    // Test 2: Connect to database
    console.log('2️⃣ Connecting to MongoDB...');
    await connectDB();
    console.log('✅ Database connected\n');

    // Test 3: Fetch trending posts from a specific subreddit
    console.log('3️⃣ Fetching trending posts from r/todayilearned...');
    const tilPosts = await redditService.fetchTrendingPosts('todayilearned', {
      limit: 5,
      timeframe: 'day',
      minScore: 100, // Lower threshold for testing
      minComments: 10
    });
    
    console.log(`✅ Fetched ${tilPosts.length} posts from r/todayilearned`);
    if (tilPosts.length > 0) {
      console.log('\nSample post:');
      const samplePost = tilPosts[0];
      console.log(`- Title: ${samplePost.title}`);
      console.log(`- Score: ${samplePost.score}`);
      console.log(`- Comments: ${samplePost.comments}`);
      console.log(`- Content length: ${samplePost.content.length} chars`);
    }
    console.log('');

    // Test 4: Fetch from priority subreddits
    console.log('4️⃣ Fetching from priority subreddits...');
    const priorityPosts = await redditService.fetchFromPrioritySubreddits(
      ['todayilearned', 'explainlikeimfive', 'showerthoughts'],
      3
    );
    
    console.log(`✅ Fetched ${priorityPosts.length} posts from priority subreddits`);
    const postsBySubreddit = {};
    priorityPosts.forEach(post => {
      postsBySubreddit[post.subreddit] = (postsBySubreddit[post.subreddit] || 0) + 1;
    });
    console.log('Posts by subreddit:', postsBySubreddit);
    console.log('');

    // Test 5: Search functionality
    console.log('5️⃣ Testing search functionality...');
    const searchResults = await redditService.searchPosts('artificial intelligence', {
      limit: 5,
      sort: 'relevance',
      timeframe: 'week'
    });
    
    console.log(`✅ Found ${searchResults.length} posts about "artificial intelligence"`);
    if (searchResults.length > 0) {
      console.log('Top result:', searchResults[0].title);
    }
    console.log('');

    // Test 6: Create AI content from a post
    if (tilPosts.length > 0) {
      console.log('6️⃣ Creating AI content entry from Reddit post...');
      const testPost = tilPosts[0];
      
      // Check if already exists
      const existing = await AIContent.findOne({
        sourceType: 'reddit',
        sourceId: testPost.id
      });
      
      if (existing) {
        console.log('⚠️  AI content already exists for this post');
      } else {
        const aiContent = new AIContent({
          sourceType: 'reddit',
          sourceId: testPost.id,
          sourceData: testPost,
          status: 'pending',
          aiEnhancements: {
            summary: '',
            script: '',
            keywords: [],
            viralScore: Math.min(100, (testPost.score / 10000) * 100)
          }
        });
        
        await aiContent.save();
        console.log('✅ AI content created with ID:', aiContent._id);
      }
    }
    
    console.log('\n✨ All tests completed successfully!');
    console.log('\nNext steps:');
    console.log('1. Set up Reddit app at https://www.reddit.com/prefs/apps');
    console.log('2. Add credentials to .env file');
    console.log('3. Run the cron job to start fetching content regularly');
    console.log('4. Implement AI enhancement pipeline (Phase 2)');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    console.error(error);
  } finally {
    process.exit(0);
  }
}

// Run the test
testRedditAPI();