export interface Video {
  id: string; // YouTube video ID (for display and YouTube embed)
  _id?: string; // MongoDB ObjectID (for backend interactions)
  title: string;
  thumbnail: string;
  duration: number;
  views: number;
  publishedAt: string;
  channelTitle: string;
  channelThumbnail: string;
}

// Reddit Integration Types
export interface RedditPost {
  id: string;
  title: string;
  content: string;
  subreddit: string;
  author: string;
  score: number;
  comments: number;
  created_utc: number;
  url: string;
  thumbnail: string | null;
  is_video: boolean;
  media_url: string;
}

export interface RedditTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

export interface RedditApiResponse {
  kind: string;
  data: {
    after: string | null;
    children: Array<{
      kind: string;
      data: any;
    }>;
  };
}

// AI Content Types
export interface AIContent {
  _id?: string;
  sourceType: 'reddit' | 'news';
  sourceId: string;
  sourceData: RedditPost | any; // Can be extended for news sources
  aiEnhancements: {
    summary: string;
    script: string;
    keywords: string[];
    viralScore: number;
    generatedAt: Date;
  };
  mediaAssets: {
    thumbnail?: string;
    audioUrl?: string;
    videoUrl?: string;
  };
  predictionStats: {
    totalPredictions: number;
    uhCount: number;
    ohCount: number;
    accuracyRate: number;
  };
  status: 'pending' | 'processing' | 'ready' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

export interface AIContentCreationRequest {
  sourceType: 'reddit' | 'news';
  sourceId: string;
  sourceData: RedditPost | any;
}
