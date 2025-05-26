# HyperVore App - Complete Functionality Guide

## 🎯 App Overview

**HyperVore** is a gamified viral content prediction platform where users predict whether content is **Underhyped** (UH!) or **Overhyped** (OH!), earning points based on their prediction accuracy. The app transforms content consumption into an engaging prediction game.

## 🏗️ Architecture Overview

### Tech Stack
- **Frontend**: Nuxt 3 (Vue.js) with TypeScript and Tailwind CSS
- **Backend**: Express.js with MongoDB for data storage
- **APIs**: YouTube Data API, Reddit API, Giphy API, Bluesky AT Protocol
- **Real-time**: Cron jobs track content metrics and update prediction results
- **Mobile-First**: Optimized for mobile with swipe gestures and haptic feedback

### Development Commands
```bash
npm run dev          # Start frontend (localhost:3000)
npm run dev:api      # Start backend API (localhost:3001)
docker-compose up -d # Start MongoDB database
```

## 📱 Core Functionality

### 1. Video Prediction System
**Files**: `components/video/VideoSwiper.vue`, `stores/videos.ts`, `stores/interactions.ts`

The heart of the app where users make predictions:
- **Swipe Left (OH!)**: Predict content has peaked or won't grow much more
- **Swipe Right (UH!)**: Predict content will gain more traction
- **Swipe Up**: HyperLike for exceptional content
- **Swipe Down**: Custom actions (share, save, report, not interested)

#### Enhanced Swipe Indicators
**File**: `components/video/VideoSwiper.vue` (lines 33-175)
- **Positioning**: Indicators appear far beyond card boundaries on screen sides
- **Visual Effects**: Glow effects, particle animations, ripple effects
- **Responsive**: Adapts from mobile (close to edges) to ultra-wide screens (15% from edges)
- **Performance**: Simplified animations on mobile devices for better performance

### 2. Video Management
**Files**: `stores/videos.ts`, `services/api.service.ts`

#### Video Store (`stores/videos.ts`)
- **State Management**: Videos array, pagination, loading states, history
- **Functions**:
  - `fetchVideos(category?)`: Fetch videos with optional category filter
  - `recordPrediction(videoId, prediction)`: Record user predictions
  - `addToHistory(video)`: Track video history for back navigation
  - `goBack()`: Navigate to previous video
  - `canGoBack()`: Check if back navigation is possible

#### API Service (`services/api.service.ts`)
- **Video Fetching**: `getTopVideos(page, limit, category)`
- **Interaction Recording**: `recordInteraction(videoId, action)`
- **Data Transformation**: Converts API responses to app format

### 3. Settings System
**Files**: `stores/settings.ts`, `components/ui/SettingsToggle.vue`

#### Settings Store (`stores/settings.ts`)
- **Swipe Modes**: 
  - `prediction`: OH!/UH! prediction mode (default)
  - `navigation`: Traditional navigation mode
- **Preferences**: Haptic feedback, video quality, theme, swipe hints
- **Actions**: Toggle settings, reset to defaults

#### Settings UI (`components/ui/SettingsToggle.vue`)
- **Toggle Panel**: Floating settings button with expandable panel
- **Controls**: Radio buttons for swipe mode, toggles for features
- **Persistence**: Settings saved automatically

### 4. Interaction Tracking
**File**: `stores/interactions.ts`

Comprehensive interaction management:
- **Predictions**: Track UH!/OH! predictions with timestamps and initial metrics
- **HyperLikes**: Special likes for exceptional content
- **Collections**: User-created collections (watch-later, favorites)
- **Offline Support**: Queue interactions when offline, sync when online

### 5. Gesture System
**File**: `composables/useSwipeGesture.ts`

Advanced swipe detection:
- **Multi-directional**: Left, right, up, down swipe detection
- **Cross-platform**: Touch events for mobile, mouse events for desktop
- **Configurable**: Threshold, timeout, and callback options
- **Progress Tracking**: Real-time swipe progress for visual feedback

### 6. Haptic Feedback
**File**: `composables/useHaptics.ts`

Enhanced mobile experience:
- **Patterns**: Different vibration patterns for each action
  - Left (OH!): Quick double tap `[0, 50, 50, 50]`
  - Right (UH!): Strong single vibration `[0, 100]`
  - Up (HyperLike): Three quick pulses `[0, 30, 30, 30, 30, 30]`
- **Fallback**: Graceful degradation when not supported

## 🎨 UI Components

### 1. Video Display
**File**: `components/video/VideoCard.vue`

Rich video presentation:
- **Thumbnail Display**: YouTube thumbnails with play overlay
- **Metadata**: Title, channel, views, duration, publish date
- **Video Playback**: Modal YouTube embed player
- **Error Handling**: Fallback images and retry mechanisms

### 2. Navigation
**File**: `components/video/BackButton.vue`

Smart back navigation:
- **Conditional Display**: Only shows when history exists
- **Visual Feedback**: Pulse animation on hover
- **State Awareness**: Disabled during loading

### 3. Notifications
**File**: `components/ui/ToastNotification.vue`

User feedback system:
- **Types**: Success, error, info notifications
- **Auto-dismiss**: Configurable duration
- **Responsive**: Adapts to mobile screens
- **Event-driven**: Triggered via custom events

## 📄 Pages & Routing

### 1. Main Feed
**File**: `pages/index.vue`

Primary user interface:
- **Header**: App title and category filter dropdown
- **Main Area**: VideoSwiper component
- **Category Filtering**: 13 predefined categories
- **Event Handling**: Prediction recording, navigation, loading

### 2. App Shell
**File**: `app.vue`

Global layout:
- **Navigation**: Fixed header with app branding
- **Settings Link**: Access to settings page
- **Toast Container**: Global notification system

## 🔧 Configuration

### 1. Nuxt Configuration
**File**: `nuxt.config.ts`

- **Modules**: Tailwind CSS, Pinia state management, ESLint
- **API Proxy**: Routes `/api` requests to backend
- **Environment**: Configurable ports and API URLs

### 2. Type Definitions
**File**: `types/index.ts`

Core data structures:
- **Video**: Complete video metadata interface
- **Prediction**: User prediction with metrics
- **Settings**: App configuration options

## 🎮 User Interactions

### Prediction Flow
1. User sees video card with thumbnail and metadata
2. User swipes left (OH!) or right (UH!) to make prediction
3. Enhanced indicators appear with animations and effects
4. Prediction recorded with timestamp and initial metrics
5. Video added to history for potential back navigation
6. Next video automatically loaded

### Settings Management
1. User taps settings icon (top-right)
2. Settings panel slides out with options
3. Changes applied immediately
4. Settings persisted automatically

### Back Navigation
1. User can go back to previous videos using back button
2. History limited to last 20 videos for performance
3. Previous video re-inserted at beginning of queue

## 🚀 Performance Optimizations

### Mobile Optimizations
- **Reduced Effects**: Particle effects disabled on mobile
- **Simplified Animations**: Complex animations removed on small screens
- **Optimized Positioning**: Indicators positioned closer to edges on mobile

### Loading Strategy
- **Pagination**: Videos loaded in batches of 10
- **Preloading**: Next videos loaded when approaching end
- **Error Recovery**: Retry mechanisms for failed requests

## 🔮 Future Enhancements

### Planned Features
- **User Authentication**: JWT-based login system
- **Leaderboards**: Global and category-specific rankings
- **Prediction Tracking**: Real-time accuracy scoring
- **Multi-platform**: Reddit, Giphy, Bluesky integration
- **Offline Support**: Full offline functionality with sync

### Technical Improvements
- **PWA**: Progressive Web App capabilities
- **Push Notifications**: Prediction result notifications
- **Analytics**: User behavior tracking
- **A/B Testing**: Feature experimentation framework

---

*This guide covers the complete functionality of the HyperVore app as of the latest refactor with enhanced OH!/UH! indicators.*
