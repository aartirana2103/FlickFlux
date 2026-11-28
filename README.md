# FlickFlux

A movie discovery application built with **HTML, CSS and Vanilla JavaScript**, powered by the [TMDB API](https://www.themoviedb.org/).

**Live Demo:** [flickflux.vercel.app](https://flickflux.vercel.app)

## Features

- **Movie Discovery:** Trending, popular, top-rated and upcoming movie collections.
- **Hero Carousel:** Auto-playing featured movies with navigation controls and hover interaction.
- **Search & Filters:** Debounced search, genre filtering and sorting.
- **Infinite Scroll:** Automatically loads more movies as you browse.
- **Movie Details:** Trailers, cast, director, reviews and similar movies.
- **Watchlist:** Save and manage movies using browser storage.
- **URL Navigation:** Shareable search URLs (`/?q=avatar`) and watchlist routes (`/#/watchlist`).
- **Themes:** Dark and light modes with saved preferences.
- **Responsive UI:** Keyboard-accessible navigation and custom 404 page.

## JavaScript & Browser Concepts

| Concept | Implementation |
| :--- | :--- |
| Array Methods | `map`, `filter`, `find`, `some`, `sort` |
| Promises & Async/Await | `Promise.allSettled`, `try/catch/finally` |
| Request Cancellation | `AbortController` for cancelling previous searches |
| Debouncing & Closures | Delayed search execution using `setTimeout` and closures |
| Race Conditions | Request IDs to ignore outdated responses |
| Caching | `Map` with promise-based caching and 5-minute TTL |
| DOM & Event Delegation | `createElement`, `replaceChildren`, `closest()` |
| ES Modules | 14 modules using `import` and `export` |
| History API | `pushState` and `popstate` for URL synchronization |
| IntersectionObserver | Automatic pagination through infinite scroll |
| Web Storage | `localStorage` for watchlist and theme preferences |

## How It Works

```text
Browser → /api/tmdb → Vercel Serverless Function → TMDB
```

FlickFlux uses a serverless proxy to handle TMDB requests. The API token is stored as a Vercel environment variable and never exposed in browser code.

The proxy restricts requests to allowed TMDB endpoints and caches responses for 5 minutes.

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **API:** TMDB API
- **Backend:** Vercel Serverless Functions
- **Deployment:** Vercel
- **Version Control:** Git & GitHub

## Run Locally

### Prerequisites

- [Node.js](https://nodejs.org/)
- A free [TMDB account](https://www.themoviedb.org/)
- [Vercel CLI](https://vercel.com/docs/cli)

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/aartirana2103/FlickFlux.git
   cd FlickFlux
   ```

2. Create a `.env.local` file in the project root and add your TMDB API Read Access Token:

   ```env
   TMDB_TOKEN=your_tmdb_access_token
   ```

3. Install the Vercel CLI:

   ```bash
   npm install -g vercel
   ```

4. Start the development server:

   ```bash
   vercel dev
   ```

5. Open the local URL displayed in the terminal.

**Note:** A plain static server such as Live Server will not work because the application requires the `/api` serverless function.

## Project Structure

```text
FlickFlux/
├── api/
│   └── tmdb.js              # Serverless API proxy
│
├── assets/                  # Icons and images
│
├── css/
│   └── style.css            # Application styles
│
├── js/
│   ├── main.js              # Application entry point
│   ├── router.js            # URL and view handling
│   ├── discover.js          # Search, filters and pagination
│   ├── hero.js              # Hero carousel
│   ├── rows.js              # Homepage movie rows
│   ├── dialog.js            # Movie details dialog
│   ├── api.js               # API requests and caching
│   ├── ui.js                # UI rendering
│   ├── storage.js           # Local storage helpers
│   ├── state.js             # Shared application state
│   ├── dom.js               # DOM element references
│   ├── watchlist.js         # Watchlist functionality
│   ├── theme.js             # Theme management
│   └── formatters.js        # Data formatting
│
├── 404.html                 # Custom error page
├── index.html               # Main HTML document
├── manifest.json
├── robots.txt
├── sitemap.xml
└── .env.example
```

## Engineering Highlights

- **API Security:** Moved API authentication to a serverless proxy to keep credentials out of client-side code.
- **Modular Architecture:** Separated application responsibilities into smaller ES modules.
- **Asynchronous Operations:** Managed concurrent requests, cancelled outdated searches and handled stale responses.
- **Performance:** Reduced unnecessary API calls through caching, debouncing and incremental loading.
- **Accessibility:** Improved keyboard navigation, focus handling and interactive elements.
- **Deployment:** Configured environment variables and deployed the application using Vercel.

## Performance & Accessibility

- Audited using Google Lighthouse.
- Reviewed performance, accessibility, SEO and best practices.
- Optimized loading, navigation and interactive elements.

## Known Limitations

- Genre filtering and sorting operate on currently loaded movies.
- The movie details dialog is not represented in the URL.
- The hero carousel does not have a dedicated pause button.

---

## Credits

<img src="assets/tmdb-logo.svg" alt="TMDB logo" height="14" />

This product uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.

Built by Aarti ([@aartirana2103](https://github.com/aartirana2103)).