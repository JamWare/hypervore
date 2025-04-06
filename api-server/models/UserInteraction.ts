import { Schema, model, type Document } from 'mongoose';

// Interface for the user interaction document
export interface UserInteractionDocument extends Document {
  videoId: Schema.Types.ObjectId; // Reference to Video model
  ipAddress?: string;
  userId?: string; // For future authentication
  action: 'like' | 'dislike' | 'skip' | 'view';
  createdAt: Date;
  updatedAt: Date;
}

// Schema definition
const userInteractionSchema = new Schema<UserInteractionDocument>(
  {
    videoId: {
      type: Schema.Types.ObjectId,
      ref: 'Video',
      required: true,
    },
    ipAddress: {
      type: String,
    },
    userId: {
      type: String,
    },
    action: {
      type: String,
      enum: ['like', 'dislike', 'skip', 'view'],
      required: true,
    },
  },
  {
    timestamps: true,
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

// Add compound index for efficient queries and aggregations
userInteractionSchema.index({ videoId: 1, action: 1 });
userInteractionSchema.index({ createdAt: -1 });
userInteractionSchema.index({ userId: 1 }, { sparse: true });
userInteractionSchema.index({ ipAddress: 1 }, { sparse: true });

// Ensure one user can have only one interaction type per video (except for views)
// If IP address is used to identify users
userInteractionSchema.index(
  { videoId: 1, ipAddress: 1, action: 1 },
  { 
    unique: true, 
    partialFilterExpression: { 
      action: { $in: ['like', 'dislike'] },
      ipAddress: { $exists: true }
    }
  }
);

// If userId is used to identify users
userInteractionSchema.index(
  { videoId: 1, userId: 1, action: 1 },
  { 
    unique: true, 
    partialFilterExpression: { 
      action: { $in: ['like', 'dislike'] },
      userId: { $exists: true }
    }
  }
);

// Create and export the model
const UserInteraction = model<UserInteractionDocument>('UserInteraction', userInteractionSchema);

export default UserInteraction; 