# HyperVore Reddit Pivot Plan

## Executive Summary

HyperVore is pivoting from YouTube content aggregation to AI-generated video content sourced from Reddit posts. This pivot addresses legal concerns, reduces operational costs, and creates a unique value proposition through original content generation.

## Phase 1: Foundation (Week 1-2)
**Budget: $500 test budget**

### 1.1 Reddit API Integration
- [ ] Set up Reddit API authentication using OAuth2
- [ ] Implement Reddit post fetching service
- [ ] Create content filtering system for quality posts
- [ ] Design database schema for Reddit content storage

### 1.2 Content Selection Algorithm
Priority subreddits:
- r/todayilearned - Educational facts
- r/explainlikeimfive - Complex topics simplified
- r/showerthoughts - Philosophical concepts
- r/AskReddit - Story-rich threads
- r/science - Latest discoveries
- r/technology - Tech news and innovations

Selection criteria:
- Post score > 1000
- Comment count > 50
- Text length: 100-500 words
- Recency: < 48 hours for trending, < 30 days for evergreen

### 1.3 Technical Setup
```typescript
// Reddit Service Architecture
interface RedditPost {
  id: string;
  title: string;
  content: string;
  subreddit: string;
  score: number;
  comments: number;
  created_utc: number;
  author: string;
  url: string;
}

interface AIVideo {
  id: string;
  sourcePost: RedditPost;
  script: string;
  videoUrl: string;
  thumbnailUrl: string;
  generatedAt: Date;
  predictionStats: PredictionStats;
}
```

## Phase 2: AI-Enhanced Text Cards (Week 3-8)
**Budget: $50/month**

### 2.1 Zero-Video MVP
- [ ] Local LLM integration (Ollama) for script enhancement
- [ ] AI-generated summaries (3-5 bullet points)
- [ ] Keyword extraction for viral potential scoring
- [ ] Text-based prediction cards with enhanced formatting

### 2.2 User Testing
- Launch with 100 beta users
- Track engagement metrics:
  - Swipe completion rate
  - Prediction accuracy
  - Session duration
  - Return rate

### 2.3 Feedback Loop
- User voting on which posts deserve video treatment
- A/B test different summary formats
- Measure viral prediction accuracy baseline

## Phase 3: AI Thumbnail Generation (Month 2)
**Budget: $150/month**

### 3.1 Visual Enhancement
- [ ] Integrate DALL-E 3 or Stable Diffusion for thumbnails
- [ ] Create visual style guide for consistency
- [ ] Implement caching system for generated images
- [ ] Add motion graphics for card transitions

### 3.2 Performance Optimization
- Batch generation during off-peak hours
- CDN integration for image delivery
- Progressive loading for mobile users

## Phase 4: Audio Summaries (Month 2-3)
**Budget: $300/month**

### 4.1 Voice Synthesis
- [ ] ElevenLabs integration for narration
- [ ] Create distinct voice profiles for different content types
- [ ] 30-second audio summaries with background music
- [ ] Implement audio player with swipe compatibility

### 4.2 Content Pipeline
```bash
Reddit Post → LLM Enhancement → Script Generation → 
Audio Synthesis → User Prediction → Performance Tracking
```

## Phase 5: Full Video Generation (Month 3+)
**Budget: Revenue-driven scaling**

### 5.1 Video Generation Stack
- **Option A**: RunwayML Gen-2 ($0.65/video)
- **Option B**: Pika Labs ($1.20/video)
- **Option C**: Stable Video Diffusion (self-hosted)

### 5.2 Production Pipeline
1. **Script Processing**: 
   - Extract key points from Reddit post
   - Generate 30-60 second script
   - Create scene breakdowns

2. **Visual Generation**:
   - 3-5 scenes per video
   - Consistent visual style
   - Text overlays for key points

3. **Audio Integration**:
   - Narration sync
   - Background music
   - Sound effects

### 5.3 Quality Control
- Automated content moderation
- Human review for top 10% posts
- Community reporting system

## Phase 6: Secret Features & Gamification

### 6.1 Card Battle System
- Transform successful predictions into collectible cards
- 3-second clip selection from AI videos
- Power based on prediction accuracy × engagement
- Weekly tournaments with small prizes

### 6.2 Creator Partnership
- Users suggest Reddit posts for AI treatment
- Revenue share for viral suggestions
- Leaderboard for top content curators

## Technical Implementation Priority

### Week 1: Reddit Integration
```javascript
// api-server/services/reddit.service.ts
import axios from 'axios';
import { RedditPost } from '../types';

export class RedditService {
  private accessToken: string;
  
  async fetchTrendingPosts(subreddit: string): Promise<RedditPost[]> {
    // Implementation
  }
  
  async enhanceWithAI(post: RedditPost): Promise<string> {
    // LLM enhancement
  }
}
```

### Week 2: Database Schema Update
```javascript
// api-server/models/AIContent.ts
const AIContentSchema = new Schema({
  sourceType: { type: String, enum: ['reddit', 'news'], required: true },
  sourceId: { type: String, required: true },
  sourceData: { type: Schema.Types.Mixed, required: true },
  aiEnhancements: {
    summary: String,
    keywords: [String],
    viralScore: Number,
    generatedScript: String
  },
  mediaAssets: {
    thumbnail: String,
    audioUrl: String,
    videoUrl: String
  },
  predictionStats: {
    totalPredictions: Number,
    uhCount: Number,
    ohCount: Number,
    accuracyRate: Number
  }
});
```

### Week 3-4: Frontend Updates
- Modify VideoCard component for AI content
- Add Reddit attribution UI
- Implement voting system for video generation
- Update swipe mechanics for text-only cards

## Success Metrics

### Phase 1-2 (Text Only)
- 80% swipe completion rate
- 60% day-1 retention
- 40% week-1 retention
- Cost per user < $0.05/month

### Phase 3-4 (With Media)
- 85% swipe completion rate
- 65% day-1 retention
- 45% week-1 retention
- 20% vote for video generation
- Cost per user < $0.15/month

### Phase 5+ (Full Videos)
- 90% swipe completion rate
- 70% day-1 retention
- 50% week-1 retention
- 15% premium conversion at $1/month
- Cost per user < $0.30/month

## Risk Mitigation

### Legal Compliance
- Clear transformation of content (fair use)
- Attribution to original Reddit posts
- Community guidelines enforcement
- DMCA response procedures

### Technical Risks
- Redis caching for API rate limits
- Fallback to text-only during outages
- Progressive enhancement approach
- Multiple AI provider redundancy

### Financial Risks
- Revenue-gated video generation
- User voting determines video budget
- Start with proven viral posts only
- Strict cost-per-user monitoring

## Timeline Summary

**Week 1-2**: Reddit API integration, basic infrastructure
**Week 3-4**: Launch text-only MVP with AI summaries
**Week 5-8**: Iterate based on user feedback, add thumbnails
**Month 2-3**: Audio summaries, voting system
**Month 3+**: Revenue-driven video generation

## Next Steps

1. Create Reddit developer application
2. Set up development environment for AI services
3. Design UI mockups for text-based cards
4. Recruit 100 beta testers
5. Establish cost monitoring dashboard

This phased approach ensures sustainable growth while validating each feature before scaling costs.