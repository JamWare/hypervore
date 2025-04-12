import mongoose from 'mongoose'

const videoSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  thumbnail: {
    type: String,
    required: true,
  },
  duration: {
    type: Number,
    required: true,
  },
  views: {
    type: Number,
    default: 0,
  },
  publishedAt: {
    type: Date,
    required: true,
  },
  channelTitle: {
    type: String,
    required: true,
  },
  channelThumbnail: {
    type: String,
    required: true,
  },
  source: {
    type: String,
    enum: ['youtube', 'instagram', 'tiktok'],
    required: true,
  },
  sourceId: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

// Add indexes for better query performance
videoSchema.index({ publishedAt: -1 })
videoSchema.index({ views: -1 })
videoSchema.index({ source: 1, sourceId: 1 }, { unique: true })

// Define and export the document type
export type VideoDocument = mongoose.InferSchemaType<typeof videoSchema> & mongoose.Document;

export const Video = mongoose.model<VideoDocument>('Video', videoSchema) 