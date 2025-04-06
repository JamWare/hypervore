import { Schema, model, type Document } from 'mongoose';

// Interface describing the DB document properties
export interface VideoDocument extends Document {
  sourceId: string;
  source: string;
  title: string;
  description: string;
  publishedAt: Date;
  channelId: string;
  channelTitle: string;
  thumbnails: {
    default?: string;
    medium?: string;
    high?: string;
    standard?: string;
    maxres?: string;
  };
  duration: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  videoUrl: string;
  embeddable: boolean;
  categories: string[];
  formattedDuration?: string;
  formattedViewCount?: string;
  formattedLikeCount?: string;
  formattedCommentCount?: string;
  fetchedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Schema definition
const videoSchema = new Schema<VideoDocument>(
  {
    sourceId: {
      type: String,
      required: true,
    },
    source: {
      type: String,
      required: true,
      enum: ['youtube'], // For future extensibility (instagram, bluesky, etc)
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    publishedAt: {
      type: Date,
      required: true,
    },
    channelId: {
      type: String,
      required: true,
    },
    channelTitle: {
      type: String,
      required: true,
    },
    thumbnails: {
      default: String,
      medium: String,
      high: String,
      standard: String,
      maxres: String,
    },
    duration: {
      type: String,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    likeCount: {
      type: Number,
      default: 0,
    },
    commentCount: {
      type: Number,
      default: 0,
    },
    videoUrl: {
      type: String,
      required: true,
    },
    embeddable: {
      type: Boolean,
      default: true,
    },
    categories: {
      type: [String],
      default: [],
    },
    // Formatted fields for display
    formattedDuration: String,
    formattedViewCount: String,
    formattedLikeCount: String,
    formattedCommentCount: String,
    fetchedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt
    toJSON: {
      virtuals: true,
      transform: (_doc, ret) => {
        delete ret._id;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

// Add compound index for efficient queries
videoSchema.index({ source: 1, sourceId: 1 }, { unique: true });
videoSchema.index({ publishedAt: -1 });
videoSchema.index({ viewCount: -1 });
videoSchema.index({ createdAt: -1 });

// Create and export the model
const Video = model<VideoDocument>('Video', videoSchema);

export default Video; 