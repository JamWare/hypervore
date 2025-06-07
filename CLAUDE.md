# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

HyperVore is a gamified viral content prediction platform where users predict whether content will go viral (Underhyped) or not (Overhyped). The project uses a full-stack architecture with Nuxt 3 frontend and Express.js backend.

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
- **Models**: `/api-server/models` - MongoDB schemas (Video, UserInteraction)
- **Repositories**: `/api-server/repositories` - Data access layer with MongoDB queries
- **Routes**: `/api-server/routes` - API endpoint definitions
- **Services**: `/api-server/services` - External integrations (YouTube API)
- **Cron Jobs**: `/api-server/cron` - Scheduled tasks for content fetching

### Key Design Patterns
1. **Repository Pattern**: Separates data access from business logic
2. **Service Layer**: Handles external API integrations
3. **Proxy Configuration**: Frontend proxies `/api` requests to backend (port 3001)
4. **Error Handling**: Centralized error handler in `/api-server/utils/errorHandler.ts`

## Core Features & Implementation

### Swipe Gesture System
- **Right Swipe**: Underhyped (UH!) - user predicts content will go viral
- **Left Swipe**: Overhyped (OH!) - user predicts content won't go viral
- **Up Swipe**: HyperLike - special appreciation action
- **Down Swipe**: Reserved for future features

Implementation in `/composables/useSwipeGesture.ts` with haptic feedback support.

### Gamification System
- Users earn points based on prediction accuracy
- Tracking system monitors content performance over time
- Future features: leaderboards, achievements, social sharing

### Content Pipeline
1. YouTube content fetched via cron jobs (`/api-server/cron/youtube-fetcher.ts`)
2. Videos stored in MongoDB with metadata
3. Frontend fetches videos in batches for smooth swiping
4. User interactions tracked for scoring and analytics

## Important Context

### Recent Pivot
The project pivoted from a simple content consumption app to a gamified prediction platform. Key changes:
- Swipe actions now represent predictions (UH!/OH!) instead of likes/dislikes
- Added point system and gamification elements
- Focus on viral content prediction mechanics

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
  - `YOUTUBE_API_KEY` (for YouTube integration)
  - `PORT` (defaults to 3001)