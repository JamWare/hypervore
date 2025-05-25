# HyperVore App - Complete Project Synthesis

## Core Concept
**HyperVore** is a dual-purpose social media content aggregator with an innovative twist: it's simultaneously an entertainment platform and an anti-social media educational tool.

### Dual Nature
- **Free Side (Public)**: Content aggregator showing trending content from multiple platforms
- **Paid Side ($1 + retention)**: Anti-social media platform revealing dark patterns, usage analytics, and digital wellness tools

## Technical Stack
- **Frontend**: Nuxt.js
- **Database**: MongoDB
- **Content Processing**: Local LLM (Ollama) or API calls for summarization
- **Deployment**: Single VPS recommended initially

## Core Mechanics

### Gesture System (Revolutionary Prediction Game)
- **Swipe Left**: "OH!" - Predict content is **Overhyped** (won't gain more traction)
- **Swipe Right**: "UH!" - Predict content is **Underhyped** (will gain more traction)
- **Swipe Up**: "HyperLike" - Add to favorites + super signal for recommendations
- **Swipe Down**: Customizable action (share, save to collection, etc.)
- **Button (Top Right)**: Save to collections

### Visual Feedback System
- **Comics-style speech bubbles** with "UH!" and "OH!" text
- **Haptic feedback** for each action type
- **Card animations** (tilting) following swipe direction
- **Floating particles** for enhanced feedback
- **Color coding**: Green for UH!, Orange/sepia for OH!, Pink/red for HyperLike

### Content Types & Sources
1. **YouTube** (MVP implemented): Most viewed videos by category
2. **Reddit** (planned): Popular posts from various subreddits
3. **News Articles** (planned): AI-summarized for quick consumption
4. **Bluesky/Instagram** (future): Additional social platforms

## Content Classification System

### Hype Score Algorithm
- **Underhyped Content**: Bright/saturated tint (deserves more attention)
- **Overhyped Content**: Darker/sepia tint (getting too much attention)
- **Based on**: App engagement vs original platform performance

### Content Mixing Strategy
- Smart injection of news content (1 news per 5-7 entertainment posts)
- Category-based filtering
- Time-based personalization
- User preference ratios

## Prediction & Scoring System

### Hyper Teller Gamification
- Users predict content trajectory (UH!/OH!)
- **Scoring windows**: 24h (primary), 7d (secondary), 30d (bonus)
- **Point calculation**: Base points + accuracy bonus + confidence multiplier + difficulty bonus
- **Levels**: Novice → Trend Spotter → Viral Oracle → Hype Teller
- **Specializations**: Category-specific expertise (Comedy Teller, Music Oracle, etc.)

### Daily Results Dashboard
```
🔮 Yesterday's Predictions:
✅ "UH!" - Cat video: +127 points (2.3M → 8.7M views)
❌ "OH!" - Tech review: +5 points (500K → 1.2M views)
⭐ "UH!" - Dance trend: +250 points (VIRAL! 10K → 5M views)
Accuracy: 67% | Hyper Teller Score: 2,847
```

## User Analytics & Retention

### Data Collection
```javascript
// MongoDB Collections:
- users: Basic info, preferences, streaks
- sessions: Duration, content viewed, interactions
- analytics: Individual interactions with timestamp
- predictions: User predictions with scoring
- user_recommendations: Pre-computed personalized content
```

### Retention Features
1. **Taste Maker Streaks**: Daily prediction accuracy tracking
2. **Taste Twin System**: Find users with similar prediction patterns
3. **Discovery Stats**: "You found 12 underhyped gems this week"
4. **Missed Gems Digest**: Weekly FOMO content (optional)
5. **Invisible Progression**: Unlock features naturally through usage

### Performance Optimization
- **Batched analytics**: 10-30 second buffers, batch API calls
- **Smart indexing**: MongoDB compound indexes for user queries
- **Selective tracking**: Only track content with predictions
- **TTL indexes**: Auto-cleanup old data (90 days)

## Recommendation System

### Three-Phase Approach
1. **Phase 1 (MVP)**: Category-based preferences from user likes
2. **Phase 2**: Collaborative filtering ("taste twins" recommendations)
3. **Phase 3**: Hybrid system with time decay and negative signals

### Implementation
- Pre-compute recommendations every 2 hours
- Cache results for instant serving
- Fallback to popular content for new users

## Content Processing Pipeline

### Automated Fetching (Every 2 Hours)
1. Fetch trending content from all platforms
2. Extract article text for news content
3. Generate AI summaries for news articles
4. Store with metadata in MongoDB
5. Update content metrics for prediction scoring

### AI Summarization
- **Local LLM Option**: Ollama with Llama3.2:3b or Qwen2.5:7b
- **API Option**: GPT-4o-mini or Claude Haiku
- **Strategy**: Start with APIs, migrate to local when volume justifies cost
- **Dual implementation**: Environment variable switching between modes

## Anti-Social Media Features (Paid Tier)

### Access System
- **Cost**: $1 one-time + retention requirement (login every 2 days)
- **Alternative**: Coupon system for events/chosen users
- **No advertising**: Secret feature discovered organically

### Features
- Dark pattern education and examples
- Personal usage analytics and time tracking
- Preference analysis ("detected you like Asian models 25-45yo")
- Industry monetization transparency
- Infinite scroll toggle
- Personal data insights

## Technical Considerations

### Performance Optimization
- **Analytics Impact**: Minimal with batching and async processing
- **Database**: Proper indexing for sub-100ms query times
- **Content Tracking**: ~95% prediction rate, optimized batch API calls
- **Estimated Costs**: $60-120/month with optimization

### Deployment Strategy
1. **Start**: Single VPS with all services
2. **Scale**: Separate services as needed
3. **Alternative**: Docker Compose for containerization

## Key Innovations
1. **Prediction-based engagement**: Turning consumption into trend prediction game
2. **Dual platform nature**: Entertainment + education in one app
3. **Hype visualization**: Content tinting based on algorithmic assessment
4. **Taste maker gamification**: Expertise building through prediction accuracy
5. **Comics-style feedback**: Playful UI that makes interactions feel game-like

## Development Priorities
1. ✅ YouTube content aggregation (MVP completed)
2. 🔄 Prediction system with visual feedback
3. 🔄 User analytics and dashboard
4. 📋 Reddit integration
5. 📋 News content with AI summarization
6. 📋 Recommendation system (Phase 1)
7. 📋 Collections and favorites system
8. 📋 Anti-social media paid features

## Success Metrics
- **Primary**: Daily prediction accuracy and user retention
- **Secondary**: Content discovery rate, taste twin connections
- **Engagement**: Time spent, predictions made, HyperLikes given
- **Educational**: Paid tier adoption, dark pattern awareness

This synthesis captures the full vision and technical implementation strategy for HyperVore as discussed.