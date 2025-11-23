# Smart News Analysis

Smart News Analysis is an Expo Router application that lets analysts drop any source link and receive an AI-powered briefing. The app now integrates with a real News Analysis API that provides comprehensive article analysis with bilingual support (English + Khmer).

## 🎯 Features

### ✅ **Complete CRUD Operations**

- **Create**: Analyze new articles with `/news-analysis/analyze?url={url}`
- **Read**: Fetch all analyzed news from database
- **Update**: Edit existing news items (UI ready, backend integrated)
- **Delete**: Remove news items with confirmation

### ✅ **Smart UI/UX**

- **Empty State**: Friendly message when no news exists
- **Loading Animation**: AI robot with bouncing dots during analysis
- **Pull-to-Refresh**: Swipe down to reload news list
- **Real-time Updates**: Automatic list refresh after operations

### ✅ **Analysis Features**

- Bilingual support (English + Khmer summaries)
- Automatic sentiment analysis (positive/neutral/negative)
- Risk score calculation (0-100)
- Key highlights extraction
- Auto-generated tags
- Article metadata (author, word count, source)

### ✅ **User Actions**

- Analyze and save news articles
- View detailed analysis in modal
- Delete with confirmation
- Edit button for future enhancements
- Swipe to refresh data

## 📚 Documentation

- **[Complete API Guide](./COMPLETE_API_GUIDE.md)** - Full CRUD operations and UI features
- **[API Integration](./API_INTEGRATION.md)** - Technical integration details
- **[Network Troubleshooting](./NETWORK_TROUBLESHOOTING.md)** - Fix connection issues
- **[Integration Summary](./INTEGRATION_SUMMARY.md)** - Quick overview

## Getting Started

```bash
npm install
npm run start # expo start
```

**Important:** Make sure your News Analysis API server is running on `http://localhost:3000` before testing the app.

Scripts:

- `npm run android` / `npm run ios` – launch native builds
- `npm run web` – run Expo on the web target
- `npm run lint` – static analysis via `expo lint`

## API Integration

The app is now connected to a real News Analysis API. See [API_INTEGRATION.md](./API_INTEGRATION.md) for complete documentation.

**Quick Start:**

1. Start your API server: `http://localhost:3000`
2. The app calls `GET /news-analysis?url={article_url}`
3. Displays analysis with sentiment, risk score, highlights, and bilingual summaries

## Project Structure

```
app/                     # Expo Router entry points and navigation
└── (tabs)/              # Tab navigator screens (home + settings)
src/
 ├─ components/          # Primitive layout helpers (e.g. ScreenContainer)
 ├─ config/              # API configuration
 ├─ features/
 │   ├─ home/            # Home tab with link input + AI summary/detail views
 │   └─ settings/        # Personal profile + admin upload form
 ├─ services/            # News analysis service (API integrated)
 ├─ theme/               # Centralised colors + typography tokens
 └─ types/               # TypeScript type definitions
```

### Feature Overview

- **Home** – accepts any URL, calls the `analyzeSourceLink` service which connects to the real API, and displays analyzed briefings as tappable cards (each opens a detail modal with hero imagery, highlights, and bilingual summaries).
- **Settings** – captures name, role, organization, email, location, and bio, and exposes an admin-only form for manually publishing vetted news.

The analysis service with API integration lives in `src/services/news-service.ts`. It includes:

- ✅ Real API integration with fallback to mock data
- ✅ Automatic sentiment analysis
- ✅ Risk score calculation
- ✅ Highlight extraction
- ✅ Auto-tagging
- ✅ Bilingual support (English + Khmer)

## API Response Features

- **Article Metadata**: Title, author, site name, word count, excerpt
- **AI Analysis**: Comprehensive summary in English and Khmer
- **Sentiment Analysis**: Positive, neutral, or negative classification
- **Risk Scoring**: 0-100 risk assessment
- **Key Highlights**: Extracted important points
- **Auto-tagging**: Contextual tags for organization

## Dependency Health

The project targets **Expo SDK 54**. Run `npx expo-doctor` to validate native dependency compatibility and rely on `expo install <pkg>` when introducing new native modules.

## Configuration

To change the API endpoint, edit `src/config/api.config.ts`:

```typescript
export const API_CONFIG = {
  BASE_URL: "http://localhost:3000", // Change for production
  ENDPOINTS: {
    NEWS_ANALYSIS: "/news-analysis",
  },
};
```

## Next Steps

- ✅ ~~Hook `analyzeSourceLink` into your API gateway~~ **DONE**
- Configure production API endpoint in `api.config.ts`
- Persist profile edits (AsyncStorage, SecureStore, or server-side preference store)
- Add analytics/error tracking for API monitoring
