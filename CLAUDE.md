# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HyperVore is an AI-powered viral prediction platform where users predict whether AI-generated content (created from Reddit posts and news) will go viral (Underhyped) or not (Overhyped). The project is transitioning from YouTube aggregation to original AI content generation, using a full-stack architecture with Nuxt 3 frontend and Express.js backend.

## Development Commands

```bash
# Database (required first)
docker-compose up -d         # Start MongoDB on port 27017

# Development
npm run dev                  # Frontend only (port 3000)
npm run dev:api             # Backend API only (port 3001)
npm run dev:full            # Both frontend and backend

# Testing
npm run test:all            # Run all tests (frontend + backend)
npm run test:api            # Backend tests only
npm run test:frontend       # Frontend tests only

# Build Commands
npm run build               # Build frontend
npm run build:api           # Build backend

# Linting and Type Checking
npm run lint                # Run ESLint
npm run typecheck           # TypeScript type checking
```

## Architecture

### Frontend (Nuxt 3)
- **Pages**: `/pages` - Nuxt file-based routing
- **Components**: `/components` - Reusable Vue components organized by feature
- **Stores**: `/stores` - Pinia state management (videos, interactions, settings)
- **Composables**: `/composables` - Vue composition API utilities (useApi, useSwipeGesture, useHaptics)
- **API Client**: `/services/api.service.ts` - Centralized API communication

### Backend (Express.js)
- **Controllers**: `/api-server/controllers` - Request handlers with business logic
- **Models**: `/api-server/models` - MongoDB schemas (Video, UserInteraction, AIContent)
- **Repositories**: `/api-server/repositories` - Data access layer with MongoDB queries
- **Routes**: `/api-server/routes` - API endpoint definitions
- **Services**: `/api-server/services` - External integrations (Reddit API, AI services)
- **Cron Jobs**: `/api-server/cron` - Scheduled tasks for Reddit fetching and AI generation

### Key Design Patterns
1. **Repository Pattern**: Separates data access from business logic
2. **Service Layer**: Handles external API integrations
3. **Proxy Configuration**: Frontend proxies `/api` requests to backend (port 3001)
4. **Error Handling**: Centralized error handler in `/api-server/utils/errorHandler.ts`

## Core Features & Implementation

### Swipe Gesture System
- **Right Swipe**: Underhyped (UH!) - user predicts content will go viral
- **Left Swipe**: Overhyped (OH!) - user predicts content won't go viral
- **Up Swipe**: HyperLike - special appreciation action (unlocks card battles at 50+ with 70% accuracy)
- **Down Swipe**: Reserved for future features

Implementation in `/composables/useSwipeGesture.ts` with haptic feedback support.

### Gamification System
- Users earn points based on prediction accuracy
- Advanced keyword tracking monitors idea propagation across internet
- Card battle system with collectible prediction cards
- Hype Book for curating favorite moments
- Tournament infrastructure with real prizes

### AI Content Pipeline (NEW)
1. Reddit posts fetched via API (`/api-server/services/reddit.service.ts`)
2. LLM enhancement for script generation
3. AI video generation (phased approach):
   - Phase 1: Text cards with AI summaries
   - Phase 2: AI-generated thumbnails
   - Phase 3: Audio narration
   - Phase 4: Full video generation
4. Performance tracking across multiple platforms
5. User predictions and scoring

### Reddit Integration Architecture
```typescript
// New service structure
interface RedditPost {
  id: string;
  title: string;
  content: string;
  subreddit: string;
  score: number;
  created_utc: number;
}

interface AIContent {
  sourceType: 'reddit' | 'news';
  sourceData: RedditPost;
  aiEnhancements: {
    summary: string;
    script: string;
    keywords: string[];
    viralScore: number;
  };
  mediaAssets: {
    thumbnail?: string;
    audioUrl?: string;
    videoUrl?: string;
  };
}
```

## Important Context

### Major Pivot to AI Content (CURRENT FOCUS)
The project is undergoing a revolutionary pivot from aggregating existing content to generating original AI videos:
- **From**: YouTube/social media aggregation (legal risks, high bandwidth costs)
- **To**: AI-generated videos from Reddit posts and news (100% original content)
- **Phased rollout**: Starting with text → thumbnails → audio → full videos
- **Cost-conscious**: Each phase validated before adding expensive features
- **Reddit priority subreddits**: r/todayilearned, r/explainlikeimfive, r/showerthoughts

### Mobile-First Design
- Touch-optimized swipe gestures
- Haptic feedback for native feel
- Responsive design with Tailwind CSS
- Performance optimized for mobile devices

### Testing Strategy
- Comprehensive test suite (99.1% passing)
- Unit tests for components, controllers, and services
- Integration tests for API endpoints
- Mock implementations for external services

## Common Development Tasks

### Reddit Integration Tasks (PRIORITY)
1. Create Reddit service in `/api-server/services/reddit.service.ts`
2. Add AIContent model in `/api-server/models/AIContent.ts`
3. Create Reddit controller and routes
4. Implement OAuth2 authentication flow
5. Add Reddit post fetching cron job

### AI Pipeline Implementation
1. Create AI enhancement service for LLM integration
2. Add media generation service (thumbnails, audio, video)
3. Implement phased content generation based on user engagement
4. Create cost tracking and monitoring system

### Adding New API Endpoints
1. Create controller in `/api-server/controllers`
2. Add route in `/api-server/routes`
3. Update repository if needed in `/api-server/repositories`
4. Add TypeScript types in `/types/index.ts`
5. Write tests in `/api-server/tests`

### Creating New Components
1. Add component in appropriate `/components` subdirectory
2. Follow existing naming conventions (PascalCase)
3. Use TypeScript and define props interface
4. Leverage existing UI components in `/components/ui`

### Working with State Management
1. Stores located in `/stores` using Pinia
2. Access stores via `useVideosStore()`, `useInteractionsStore()`, etc.
3. API calls should go through `/services/api.service.ts`

## Environment Variables
- Frontend env vars in `.env` (Nuxt auto-loads)
- Backend env vars needed:
  - `MONGODB_URI` (defaults to local Docker instance)
  - `REDDIT_CLIENT_ID` (for Reddit OAuth)
  - `REDDIT_CLIENT_SECRET` (for Reddit OAuth)
  - `OPENAI_API_KEY` (for LLM enhancement - Phase 1+)
  - `ELEVENLABS_API_KEY` (for audio generation - Phase 3+)
  - `RUNWAY_API_KEY` (for video generation - Phase 4+)
  - `PORT` (defaults to 3001)

## Monetization Strategy
- **Free Tier**: Full access to prediction game, basic features
- **Premium ($1/month)**: No ads, enhanced customization, early access
- **Revenue streams**: Subscriptions, strategic ads, tournaments, B2B insights
- **Target**: 15-30% conversion rate at $1/month pricing