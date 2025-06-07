# HyperVore: Advanced Hype Scoring System

## Core Formula

```javascript
HypeScore = UH_votes * Keyword_Multiplier * Time_Decay + Engagement_Bonus;

// Where:
Keyword_Multiplier = Math.log(1 + related_articles_count) * keyword_strength;
Time_Decay = Math.exp(-time_hours / 48); // Decay over 48 hours
Engagement_Bonus = comments + shares + social_mentions;
```

## Multi-Dimensional Hype Detection

### 1. Keyword Tracking System

**Track 3 types of keywords from each article:**

- **Primary Keywords**: Main subjects (person names, company names, locations)
- **Semantic Keywords**: Concepts and themes (AI, climate, election, etc.)
- **Action Keywords**: What happened (launched, resigned, discovered, crashed)

### 2. Related Articles Detection

```javascript
// Example scoring
Original Article: "OpenAI launches new ChatGPT model"
Keywords: ["OpenAI", "ChatGPT", "AI model", "artificial intelligence"]

24h Later:
- 15 articles mention "OpenAI" → +15 points
- 8 articles mention "ChatGPT" → +8 points
- 25 articles mention "AI model" → +25 points
- 12 articles about "artificial intelligence" → +12 points

Keyword_Multiplier = log(1 + 60) = 4.1
```

### 3. Prediction Accuracy Calculation

#### For UH! (Underhyped) Predictions:

```javascript
// User predicted story would gain more traction
accuracy_score = Math.min(100, (final_hype_score / initial_hype_score) * 25);

// Example:
// Initial: 5 related articles
// Final: 45 related articles
// Score: (45/5) * 25 = 225 points (capped at 100)
```

#### For OH! (Overhyped) Predictions:

```javascript
// User predicted story wouldn't gain much more traction
accuracy_score = Math.max(
  0,
  100 - (final_hype_score / initial_hype_score) * 25
);

// Example:
// Initial: 20 related articles
// Final: 22 related articles
// Score: 100 - ((22/20) * 25) = 72.5 points
```

## Advanced Scoring Features

### 1. Keyword Evolution Tracking

**Track how keywords change over time:**

- **Day 1**: "Tesla recalls" (factual)
- **Day 2**: "Tesla safety concerns" (broader)
- **Day 3**: "Electric vehicle safety" (industry-wide)
- **Day 7**: "Autonomous driving risks" (concept evolution)

**Scoring**: Stories that spawn broader conversations get higher hype multipliers.

### 2. Source Quality Weighting

```javascript
source_weights = {
  major_news: 3.0, // BBC, Reuters, AP
  tech_media: 2.5, // TechCrunch, Ars Technica
  mainstream: 2.0, // CNN, NYT, WSJ
  specialized: 1.5, // Industry publications
  blogs: 1.0, // Individual blogs
  social: 0.5, // Social media posts
};
```

### 3. Geographic Spread Bonus

- **Local story**: +1.0x multiplier
- **National story**: +1.5x multiplier
- **International story**: +2.0x multiplier
- **Global phenomenon**: +3.0x multiplier

### 4. Time-Sensitive Decay

```javascript
// Different decay rates for different story types
decay_rates = {
  breaking_news: 12_hours,    // Fast burn
  political: 72_hours,        // Medium burn
  tech_launches: 48_hours,    // Standard
  cultural: 168_hours,        // Slow burn (1 week)
  scientific: 720_hours      // Very slow burn (1 month)
}
```

## Implementation Strategy

### Phase 1: Basic Keyword Tracking

1. **Extract keywords** from each article using NLP
2. **Monitor news feeds** every 2 hours
3. **Match keywords** across new articles
4. **Calculate simple multiplier**: log(1 + matches)

### Phase 2: Enhanced Analytics

1. **Add source weighting** based on publication authority
2. **Implement geographic tracking** for story spread
3. **Add semantic similarity** detection (not just exact matches)
4. **Track social media mentions** of keywords

### Phase 3: Predictive Modeling

1. **ML model** predicts hype trajectory based on early signals
2. **User expertise tracking** in different news categories
3. **Personalized difficulty adjustment** for scoring
4. **Real-time hype visualization** for users

## User Experience

### Real-Time Feedback

```
🔮 Your Prediction: "UH!" - Will gain more traction
📊 Current Status (12h later):
   • Original keywords appearing in 8 new articles (+60%)
   • Story spread to 3 major publications
   • International coverage detected

🎯 Prediction Confidence: 78% (Looking good!)
⏰ Final scoring in 12 hours
```

### 24-Hour Results

```
✅ "UH!" Prediction CORRECT!
📈 Hype Score: 15 → 67 (+347%)
🎯 Your Score: 94/100 points
💡 Why it worked: Story evolved from "local incident"
   to "industry-wide safety review"

🏆 Category Bonus: +20 points (Tech Safety Expert)
```

## Competitive Advantages

### 1. Measures Actual Virality

Unlike simple view counts, this system tracks **idea propagation** - the real measure of cultural impact.

### 2. Immune to Gaming

Can't artificially inflate by refreshing one article. Requires genuine story evolution across multiple sources.

### 3. Educational Value

Users learn to recognize the difference between:

- **Flash-in-the-pan** stories (high initial, low evolution)
- **Slow burns** (steady growth over time)
- **Viral explosions** (exponential keyword spread)

### 4. Category Expertise

Users develop specialization in:

- **Breaking News** prediction
- **Tech Launch** assessment
- **Political Story** evolution
- **Cultural Trend** identification

## Technical Implementation

### Database Schema

```javascript
// Articles table
{
  id: string,
  title: string,
  content: string,
  source: string,
  published: timestamp,
  keywords: {
    primary: string[],
    semantic: string[],
    actions: string[]
  },
  hype_score: number,
  related_articles: string[] // IDs of related articles
}

// Predictions table
{
  user_id: string,
  article_id: string,
  prediction: 'UH' | 'OH',
  timestamp: timestamp,
  initial_hype_score: number,
  final_hype_score: number,
  accuracy_score: number
}
```

### API Endpoints

```javascript
// Track hype evolution
GET /api/articles/:id/hype-evolution
// Returns: hourly hype scores + related articles

// User prediction accuracy
GET /api/users/:id/prediction-stats
// Returns: accuracy by category, trending expertise

// Real-time hype tracking
WebSocket: /ws/hype-updates/:article_id
// Live updates as related articles are found
```

## Why This System is Perfect for HyperVore

1. **Captures Real Virality**: Measures cultural spread, not just clicks
2. **Educational**: Teaches users how stories actually propagate
3. **Gamifiable**: Multiple dimensions for skill expression
4. **Scalable**: Automated keyword detection and matching
5. **Legally Safe**: Uses public news sources and fair use analysis
6. **Community-Driven**: Users help identify important stories
7. **Revenue-Positive**: Premium features around advanced analytics

This system transforms news prediction from guessing pageviews into understanding cultural momentum - exactly what HyperVore should be about!
