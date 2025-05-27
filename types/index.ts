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
