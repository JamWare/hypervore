# HyperVore - Viral Content Prediction Platform

**Predict the future of viral content and compete with other users!**

HyperVore is a gamified social media content aggregation platform where users predict whether content is **Underhyped** or **Overhyped**, earning points based on their prediction accuracy.

## 🎯 Core Concept

### The Prediction Game

Instead of simply liking or disliking content, HyperVore users become **content analysts** who predict viral potential:

- **👍 Underhyped (UH!)**: Swipe right when you think content will gain more traction
- **👎 Overhyped (OH!)**: Swipe left when you think content has peaked or won't grow much more

### Scoring System

- **🎯 Correct Predictions**: Earn significant points when your prediction proves right
- **📈 Growth Tracking**: We monitor view counts, likes, and engagement over time
- **🏆 Leaderboards**: Compete with other users on prediction accuracy
- **📊 Statistics**: Track your prediction success rate across different content types

## 🚀 Why HyperVore?

### For Users

- **Skill Development**: Develop your "viral content radar"
- **Gamification**: Points, achievements, and leaderboards keep you engaged
- **Community**: Connect with other content prediction enthusiasts
- **Early Discovery**: Find trending content before it goes mainstream

### For Content Creators

- **Market Research**: Understand what audiences think will go viral
- **Early Feedback**: Get predictions on your content's potential
- **Trend Analysis**: See what types of content are predicted to succeed

### For Brands & Marketers

- **Viral Prediction Data**: Access aggregated user predictions for market insights
- **Trend Forecasting**: Identify content patterns before they explode
- **Audience Intelligence**: Understand what resonates with different demographics

## 🎮 How It Works

1. **Swipe Through Content**: Browse videos from YouTube, Reddit, Giphy, and more
2. **Make Predictions**: Swipe right (Underhyped) or left (Overhyped)
3. **Track Results**: Check back to see if your predictions were accurate
4. **Earn Points**: Get rewarded for correct predictions
5. **Climb Leaderboards**: Compete with friends and the community
6. **Improve Skills**: Learn what makes content go viral

## 🏗️ Technical Architecture

- **Frontend**: Nuxt 3 (Vue.js) with TypeScript and Tailwind CSS
- **Backend**: Express.js with MongoDB for data storage
- **APIs**: YouTube Data API, Reddit API, Giphy API, Bluesky AT Protocol
- **Real-time**: Cron jobs track content metrics and update prediction results
- **Mobile-First**: Optimized for mobile with swipe gestures and haptic feedback

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev
docker-compose up -d
npm run dev:api



# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
