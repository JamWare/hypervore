import { Request, Response } from 'express';
import { redditService } from '../services/reddit.service';
import { AIContent } from '../models/AIContent';
import { RedditPost } from '../../types';

export class RedditController {
  /**
   * Fetch trending posts from priority subreddits
   */
  async fetchTrendingPosts(req: Request, res: Response) {
    try {
      const { subreddit, limit = 10, timeframe = 'day' } = req.query;
      
      let posts: RedditPost[];
      
      if (subreddit && typeof subreddit === 'string') {
        // Fetch from specific subreddit
        posts = await redditService.fetchTrendingPosts(subreddit, {
          limit: Number(limit),
          timeframe: timeframe as any
        });
      } else {
        // Fetch from priority subreddits
        posts = await redditService.fetchFromPrioritySubreddits(
          undefined,
          Number(limit)
        );
      }
      
      res.json({
        success: true,
        data: posts,
        count: posts.length
      });
    } catch (error) {
      console.error('Error fetching Reddit posts:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch Reddit posts'
      });
    }
  }
  
  /**
   * Search Reddit posts
   */
  async searchPosts(req: Request, res: Response) {
    try {
      const { q, limit = 25, sort = 'relevance', timeframe = 'week' } = req.query;
      
      if (!q || typeof q !== 'string') {
        return res.status(400).json({
          success: false,
          error: 'Search query is required'
        });
      }
      
      const posts = await redditService.searchPosts(q, {
        limit: Number(limit),
        sort: sort as any,
        timeframe: timeframe as any
      });
      
      res.json({
        success: true,
        data: posts,
        count: posts.length
      });
    } catch (error) {
      console.error('Error searching Reddit posts:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to search Reddit posts'
      });
    }
  }
  
  /**
   * Create AI content from Reddit post
   */
  async createAIContent(req: Request, res: Response) {
    try {
      const { postId } = req.body;
      
      if (!postId) {
        return res.status(400).json({
          success: false,
          error: 'Post ID is required'
        });
      }
      
      // Check if content already exists
      const existingContent = await AIContent.findOne({
        sourceType: 'reddit',
        sourceId: postId
      });
      
      if (existingContent) {
        return res.json({
          success: true,
          data: existingContent,
          message: 'AI content already exists for this post'
        });
      }
      
      // Fetch the Reddit post
      const post = await redditService.getPost(postId);
      
      if (!post) {
        return res.status(404).json({
          success: false,
          error: 'Reddit post not found'
        });
      }
      
      // Create AI content entry (Phase 1: Just store the post)
      const aiContent = new AIContent({
        sourceType: 'reddit',
        sourceId: postId,
        sourceData: post,
        status: 'pending',
        aiEnhancements: {
          // These will be populated by AI service in next phases
          summary: '',
          script: '',
          keywords: [],
          viralScore: 0
        }
      });
      
      await aiContent.save();
      
      // TODO: In next phases, trigger AI enhancement pipeline here
      
      res.status(201).json({
        success: true,
        data: aiContent,
        message: 'AI content created successfully'
      });
    } catch (error) {
      console.error('Error creating AI content:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create AI content'
      });
    }
  }
  
  /**
   * Get AI content for display
   */
  async getAIContent(req: Request, res: Response) {
    try {
      const { 
        status = 'ready',
        limit = 10,
        offset = 0,
        sortBy = 'viralScore'
      } = req.query;
      
      const query: any = {};
      if (status !== 'all') {
        query.status = status;
      }
      
      const sortOptions: any = {};
      if (sortBy === 'viralScore') {
        sortOptions['aiEnhancements.viralScore'] = -1;
      } else if (sortBy === 'predictions') {
        sortOptions['predictionStats.totalPredictions'] = -1;
      } else {
        sortOptions.createdAt = -1;
      }
      
      const content = await AIContent.find(query)
        .sort(sortOptions)
        .limit(Number(limit))
        .skip(Number(offset));
      
      const total = await AIContent.countDocuments(query);
      
      res.json({
        success: true,
        data: content,
        pagination: {
          total,
          limit: Number(limit),
          offset: Number(offset),
          hasMore: Number(offset) + Number(limit) < total
        }
      });
    } catch (error) {
      console.error('Error fetching AI content:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch AI content'
      });
    }
  }
  
  /**
   * Update prediction stats for AI content
   */
  async updatePrediction(req: Request, res: Response) {
    try {
      const { contentId } = req.params;
      const { prediction } = req.body;
      
      if (!prediction || !['uh', 'oh'].includes(prediction)) {
        return res.status(400).json({
          success: false,
          error: 'Valid prediction type (uh/oh) is required'
        });
      }
      
      const content = await AIContent.findById(contentId);
      
      if (!content) {
        return res.status(404).json({
          success: false,
          error: 'Content not found'
        });
      }
      
      await content.updatePredictionStats(prediction);
      
      res.json({
        success: true,
        data: content,
        message: 'Prediction recorded successfully'
      });
    } catch (error) {
      console.error('Error updating prediction:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to update prediction'
      });
    }
  }
}

export const redditController = new RedditController();