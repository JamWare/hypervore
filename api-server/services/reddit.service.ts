import axios, { AxiosInstance } from 'axios';
import { RedditPost, RedditTokenResponse, RedditApiResponse } from '../../types';

export class RedditService {
  private accessToken: string | null = null;
  private tokenExpiry: Date | null = null;
  private axiosInstance: AxiosInstance;
  private readonly userAgent: string;

  constructor() {
    this.userAgent = `HyperVore/1.0 by ${process.env.REDDIT_USERNAME || 'hypervore'}`;
    this.axiosInstance = axios.create({
      baseURL: 'https://oauth.reddit.com',
      headers: {
        'User-Agent': this.userAgent
      }
    });
  }

  /**
   * Get OAuth2 access token using client credentials
   */
  private async authenticate(): Promise<void> {
    if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
      return; // Token is still valid
    }

    const clientId = process.env.REDDIT_CLIENT_ID;
    const clientSecret = process.env.REDDIT_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new Error('Reddit API credentials not configured');
    }

    try {
      const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
      const response = await axios.post<RedditTokenResponse>(
        'https://www.reddit.com/api/v1/access_token',
        'grant_type=client_credentials',
        {
          headers: {
            'Authorization': `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': this.userAgent
          }
        }
      );

      this.accessToken = response.data.access_token;
      // Set token expiry with 5 minute buffer
      this.tokenExpiry = new Date(Date.now() + (response.data.expires_in - 300) * 1000);
      
      // Update axios instance with new token
      this.axiosInstance.defaults.headers.common['Authorization'] = `Bearer ${this.accessToken}`;
    } catch (error) {
      console.error('Reddit authentication failed:', error);
      throw new Error('Failed to authenticate with Reddit API');
    }
  }

  /**
   * Fetch trending posts from specified subreddit
   */
  async fetchTrendingPosts(
    subreddit: string,
    options: {
      limit?: number;
      timeframe?: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all';
      minScore?: number;
      minComments?: number;
    } = {}
  ): Promise<RedditPost[]> {
    await this.authenticate();

    const {
      limit = 25,
      timeframe = 'day',
      minScore = 1000,
      minComments = 50
    } = options;

    try {
      const response = await this.axiosInstance.get<RedditApiResponse>(
        `/r/${subreddit}/top`,
        {
          params: {
            t: timeframe,
            limit: Math.min(limit * 2, 100) // Fetch extra to filter
          }
        }
      );

      const posts: RedditPost[] = response.data.data.children
        .map(child => ({
          id: child.data.id,
          title: child.data.title,
          content: child.data.selftext || '',
          subreddit: child.data.subreddit,
          author: child.data.author,
          score: child.data.score,
          comments: child.data.num_comments,
          created_utc: child.data.created_utc,
          url: `https://reddit.com${child.data.permalink}`,
          thumbnail: child.data.thumbnail === 'self' ? null : child.data.thumbnail,
          is_video: child.data.is_video || false,
          media_url: child.data.url
        }))
        .filter(post => {
          // Filter based on criteria
          return post.score >= minScore &&
                 post.comments >= minComments &&
                 post.content.length >= 100 && // Minimum content length
                 post.content.length <= 500;   // Maximum content length
        })
        .slice(0, limit);

      return posts;
    } catch (error) {
      console.error(`Failed to fetch posts from r/${subreddit}:`, error);
      throw error;
    }
  }

  /**
   * Fetch posts from multiple priority subreddits
   */
  async fetchFromPrioritySubreddits(
    subreddits: string[] = [
      'todayilearned',
      'explainlikeimfive',
      'showerthoughts',
      'AskReddit',
      'science',
      'technology'
    ],
    postsPerSubreddit: number = 10
  ): Promise<RedditPost[]> {
    const allPosts: RedditPost[] = [];

    for (const subreddit of subreddits) {
      try {
        const posts = await this.fetchTrendingPosts(subreddit, {
          limit: postsPerSubreddit,
          timeframe: 'day'
        });
        allPosts.push(...posts);
      } catch (error) {
        console.error(`Failed to fetch from r/${subreddit}, continuing...`);
      }
    }

    // Sort by score and return
    return allPosts.sort((a, b) => b.score - a.score);
  }

  /**
   * Search Reddit for specific keywords
   */
  async searchPosts(
    query: string,
    options: {
      limit?: number;
      sort?: 'relevance' | 'hot' | 'top' | 'new' | 'comments';
      timeframe?: 'hour' | 'day' | 'week' | 'month' | 'year' | 'all';
    } = {}
  ): Promise<RedditPost[]> {
    await this.authenticate();

    const { limit = 25, sort = 'relevance', timeframe = 'week' } = options;

    try {
      const response = await this.axiosInstance.get<RedditApiResponse>('/search', {
        params: {
          q: query,
          sort,
          t: timeframe,
          limit,
          type: 'link'
        }
      });

      return response.data.data.children.map(child => ({
        id: child.data.id,
        title: child.data.title,
        content: child.data.selftext || '',
        subreddit: child.data.subreddit,
        author: child.data.author,
        score: child.data.score,
        comments: child.data.num_comments,
        created_utc: child.data.created_utc,
        url: `https://reddit.com${child.data.permalink}`,
        thumbnail: child.data.thumbnail === 'self' ? null : child.data.thumbnail,
        is_video: child.data.is_video || false,
        media_url: child.data.url
      }));
    } catch (error) {
      console.error('Reddit search failed:', error);
      throw error;
    }
  }

  /**
   * Get a single post by ID (useful for tracking updates)
   */
  async getPost(postId: string): Promise<RedditPost | null> {
    await this.authenticate();

    try {
      const response = await this.axiosInstance.get<any>(`/api/info`, {
        params: {
          id: `t3_${postId}`
        }
      });

      if (response.data.data.children.length === 0) {
        return null;
      }

      const child = response.data.data.children[0];
      return {
        id: child.data.id,
        title: child.data.title,
        content: child.data.selftext || '',
        subreddit: child.data.subreddit,
        author: child.data.author,
        score: child.data.score,
        comments: child.data.num_comments,
        created_utc: child.data.created_utc,
        url: `https://reddit.com${child.data.permalink}`,
        thumbnail: child.data.thumbnail === 'self' ? null : child.data.thumbnail,
        is_video: child.data.is_video || false,
        media_url: child.data.url
      };
    } catch (error) {
      console.error(`Failed to get post ${postId}:`, error);
      return null;
    }
  }
}

// Export singleton instance
export const redditService = new RedditService();