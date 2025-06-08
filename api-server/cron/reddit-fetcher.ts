import cron from 'node-cron';
import { redditService } from '../services/reddit.service';
import { AIContent } from '../models/AIContent';
import { connectDB } from '../db/connection';

/**
 * Fetch trending Reddit posts and create AI content entries
 */
async function fetchAndStoreRedditPosts() {
  console.log('Starting Reddit content fetch...');
  
  try {
    // Ensure database connection
    await connectDB();
    
    // Fetch posts from priority subreddits
    const posts = await redditService.fetchFromPrioritySubreddits();
    console.log(`Fetched ${posts.length} Reddit posts`);
    
    let created = 0;
    let skipped = 0;
    
    // Process each post
    for (const post of posts) {
      try {
        // Check if we already have this post
        const existing = await AIContent.findOne({
          sourceType: 'reddit',
          sourceId: post.id
        });
        
        if (existing) {
          skipped++;
          continue;
        }
        
        // Create new AI content entry
        const aiContent = new AIContent({
          sourceType: 'reddit',
          sourceId: post.id,
          sourceData: post,
          status: 'pending',
          aiEnhancements: {
            summary: '',
            script: '',
            keywords: [],
            viralScore: Math.min(100, (post.score / 10000) * 100) // Basic viral score
          }
        });
        
        await aiContent.save();
        created++;
        
      } catch (error) {
        console.error(`Error processing post ${post.id}:`, error);
      }
    }
    
    console.log(`Reddit fetch complete: ${created} created, ${skipped} skipped`);
    
    // TODO: In Phase 2+, trigger AI enhancement pipeline for pending content
    
  } catch (error) {
    console.error('Reddit fetch error:', error);
  }
}

/**
 * Schedule Reddit content fetching
 * Runs every 6 hours
 */
export function scheduleRedditFetcher() {
  // Run every 6 hours
  cron.schedule('0 */6 * * *', async () => {
    console.log('Running scheduled Reddit fetch...');
    await fetchAndStoreRedditPosts();
  });
  
  console.log('Reddit fetcher scheduled to run every 6 hours');
}

/**
 * Manual trigger for Reddit fetching (useful for testing)
 */
export async function triggerRedditFetch() {
  return fetchAndStoreRedditPosts();
}

// If running this file directly
if (require.main === module) {
  fetchAndStoreRedditPosts()
    .then(() => {
      console.log('Manual Reddit fetch completed');
      process.exit(0);
    })
    .catch(error => {
      console.error('Manual Reddit fetch failed:', error);
      process.exit(1);
    });
}