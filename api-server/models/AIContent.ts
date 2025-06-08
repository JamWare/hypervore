import mongoose, { Schema, Document } from 'mongoose';
import { AIContent as IAIContent } from '../../types';

export interface AIContentDocument extends Omit<IAIContent, '_id'>, Document {}

const AIContentSchema = new Schema<AIContentDocument>({
  sourceType: {
    type: String,
    enum: ['reddit', 'news'],
    required: true,
    index: true
  },
  sourceId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  sourceData: {
    type: Schema.Types.Mixed,
    required: true
  },
  aiEnhancements: {
    summary: {
      type: String,
      default: ''
    },
    script: {
      type: String,
      default: ''
    },
    keywords: [{
      type: String
    }],
    viralScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    generatedAt: {
      type: Date,
      default: Date.now
    }
  },
  mediaAssets: {
    thumbnail: {
      type: String,
      default: null
    },
    audioUrl: {
      type: String,
      default: null
    },
    videoUrl: {
      type: String,
      default: null
    }
  },
  predictionStats: {
    totalPredictions: {
      type: Number,
      default: 0
    },
    uhCount: {
      type: Number,
      default: 0
    },
    ohCount: {
      type: Number,
      default: 0
    },
    accuracyRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'ready', 'failed'],
    default: 'pending',
    index: true
  }
}, {
  timestamps: true,
  collection: 'ai_contents'
});

// Indexes for efficient querying
AIContentSchema.index({ status: 1, createdAt: -1 });
AIContentSchema.index({ 'aiEnhancements.viralScore': -1 });
AIContentSchema.index({ sourceType: 1, status: 1 });
AIContentSchema.index({ 'predictionStats.totalPredictions': -1 });

// Virtual for determining if content is ready for display
AIContentSchema.virtual('isReady').get(function() {
  return this.status === 'ready' && 
         (this.aiEnhancements.summary || this.mediaAssets.videoUrl);
});

// Virtual for prediction ratio
AIContentSchema.virtual('predictionRatio').get(function() {
  const total = this.predictionStats.totalPredictions;
  if (total === 0) return null;
  
  return {
    uh: (this.predictionStats.uhCount / total) * 100,
    oh: (this.predictionStats.ohCount / total) * 100
  };
});

// Method to update prediction stats
AIContentSchema.methods.updatePredictionStats = async function(
  predictionType: 'uh' | 'oh',
  actualOutcome?: boolean
) {
  this.predictionStats.totalPredictions += 1;
  
  if (predictionType === 'uh') {
    this.predictionStats.uhCount += 1;
  } else {
    this.predictionStats.ohCount += 1;
  }
  
  // Update accuracy if we have actual outcome data
  if (actualOutcome !== undefined) {
    // This would be implemented when we have viral tracking logic
    // For now, we'll leave it as a placeholder
  }
  
  return this.save();
};

// Static method to find content ready for prediction
AIContentSchema.statics.findReadyContent = function(limit = 10) {
  return this.find({ status: 'ready' })
    .sort({ 'aiEnhancements.viralScore': -1, createdAt: -1 })
    .limit(limit);
};

// Static method to find trending AI content
AIContentSchema.statics.findTrending = function(hours = 24, limit = 10) {
  const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
  
  return this.find({
    status: 'ready',
    createdAt: { $gte: cutoff }
  })
  .sort({ 'predictionStats.totalPredictions': -1 })
  .limit(limit);
};

export const AIContent = mongoose.model<AIContentDocument>('AIContent', AIContentSchema);