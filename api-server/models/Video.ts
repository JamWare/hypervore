import mongoose from "mongoose";

// Define the schema with all fields required by the tests
const videoSchema = new mongoose.Schema(
  {
    sourceId: {
      type: String,
      required: true,
    },
    source: {
      type: String,
      enum: ["youtube", "instagram", "tiktok"],
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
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
      default: { type: String },
      medium: { type: String },
      high: { type: String },
    },
    videoUrl: {
      type: String,
      required: true,
    },
    publishedAt: {
      type: Date,
      required: true,
    },
    duration: {
      type: Number,
      default: 0,
    },
    formattedDuration: {
      type: String,
      default: "",
    },
    formattedViewCount: {
      type: String,
      default: "",
    },
    formattedLikeCount: {
      type: String,
      default: "",
    },
    formattedCommentCount: {
      type: String,
      default: "",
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
    embeddable: {
      type: Boolean,
      default: true,
    },
    categories: {
      type: [String],
      default: [],
    },
    fetchedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Enforce uniqueness of source and sourceId at application level
videoSchema.pre("save", async function () {
  if (this.isNew) {
    const model = this.constructor as mongoose.Model<VideoDocument>;
    const existing = await model
      .findOne({
        source: this.source,
        sourceId: this.sourceId,
      })
      .exec();
    if (existing) {
      throw new Error("duplicate key error");
    }
  }
});

// Add indexes for query performance
videoSchema.index({ publishedAt: -1 });
videoSchema.index({ viewCount: -1 });
videoSchema.index({ source: 1, sourceId: 1 }, { unique: true });

// Define the document type
export type VideoDocument = mongoose.InferSchemaType<typeof videoSchema> &
  mongoose.Document;

// Create and export the model
const Video = mongoose.model<VideoDocument>("Video", videoSchema);
export { Video };
export default Video;
