import mongoose from "mongoose";

export interface IUserInteraction {
  videoId: mongoose.Types.ObjectId;
  interactionType: "underhyped" | "overhyped";
  sessionId: string; // For anonymous users
  createdAt?: Date;
  updatedAt?: Date;
}

const userInteractionSchema = new mongoose.Schema<IUserInteraction>(
  {
    videoId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Video",
      required: true,
    },
    interactionType: {
      type: String,
      enum: ["underhyped", "overhyped"],
      required: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true, // For faster lookups by session
    },
  },
  {
    timestamps: true,
  }
);

// Create compound index for unique interactions per session and video
userInteractionSchema.index({ sessionId: 1, videoId: 1 }, { unique: true });

// Add index for analytics queries
userInteractionSchema.index({ interactionType: 1, createdAt: -1 });

const UserInteraction = mongoose.model<IUserInteraction>(
  "UserInteraction",
  userInteractionSchema
);

export default UserInteraction;
