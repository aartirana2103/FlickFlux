# FlickFlux
 
A movie discovery app built with plain HTML, CSS and JavaScript (no frameworks), using the [TMDB](https://www.themoviedb.org/) API.
 
**Live Demo:** https://flickflux.vercel.app
 
I built it to learn JavaScript. Each feature was chosen to practice one idea: promises, events, the DOM, modules, caching and more.
 
## Features
 
- Hero carousel with trending movies (auto-play, arrows, pauses on hover)
- Rows for Trending, Critically Acclaimed, Popular and Coming Soon
- Search with debounce, genre filter, sorting, and infinite scroll
- Movie details: trailer, cast, director, reviews and similar movies
- Watchlist saved in the browser
- Shareable links: `/?q=avatar` opens a search, `/#/watchlist` opens the watchlist
- Dark and light theme, responsive layout, keyboard friendly
Lighthouse score on the live site: 100 for Performance, Accessibility, Best Practices and SEO.
 
## JavaScript Concepts Practiced
 
| Concept | Where it is used |
|---|---|
| Array methods | `map`, `filter`, `find`, `some`, `sort` |
| Promises and async / await | `Promise.allSettled` for the homepage rows, `try / catch / finally` |
| Cancelling requests | `AbortController` stops the old search when a new one starts |
| Debounce and closures | the search waits 500 ms after the last key |
| Race conditions | request IDs ignore answers that arrive late |
| Caching | a `Map` of promises with a 5 minute expiry |
| DOM and event delegation | `createElement`, `replaceChildren`, one listener per grid using `closest()` |
| ES modules | 14 small files using `import` / `export` |
| History API | `pushState` and `popstate` keep the URL and the view in sync |
| IntersectionObserver | loads the next page when the end of the list is visible |
| Web Storage | `localStorage` for the watchlist and the theme |
 
## How It Works
 
```text
Browser  →  /api/tmdb  →  Vercel serverless function  →  TMDB
```
 
The browser never calls TMDB directly. The serverless function adds the API token from an environment variable, so the token is never exposed. It only allows the TMDB endpoints the app needs, and answers are cached for 5 minutes.
 
## Run It Locally
 
You need a free TMDB account, [Node.js](https://nodejs.org/) and the [Vercel CLI](https://vercel.com/docs/cli).
 
1. Clone the project:
```bash
git clone https://github.com/aartirana2103/FlickFlux.git
cd FlickFlux
```
2. Copy `.env.example` to `.env.local` and add your TMDB **API Read Access Token**.
3. Install the Vercel CLI and start the app:
```bash
npm i -g vercel
vercel dev
```
4. Open the address shown in the terminal.
A plain static server (like Live Server) will not work, because it does not run the `/api` function.
 
## Project Structure
 
```text
FlickFlux/
├── api/tmdb.js          serverless proxy to TMDB
├── assets/              icons, preview image, TMDB logo
├── css/style.css
├── js/
│   ├── main.js          starts the app
│   ├── router.js        URL and view handling
│   ├── discover.js      search, filters, infinite scroll
│   ├── hero.js          hero carousel
│   ├── rows.js          homepage rows
│   ├── dialog.js        movie details dialog
│   ├── api.js           requests and caching
│   ├── ui.js            builds cards, cast and reviews
│   ├── storage.js       localStorage helpers
│   ├── state.js         shared app state
│   ├── dom.js           element references
│   ├── watchlist.js     add / remove logic
│   ├── theme.js         dark / light theme
│   └── formatters.js    cleans up TMDB data
├── index.html
├── manifest.json
├── robots.txt
└── sitemap.xml
```
 
## What I Learned
 
- An API key must never be in browser code, so I moved it behind a serverless function.
- Reviewing my own code found real bugs. I fixed each one in its own branch and pull request.
- Splitting one 1,200 line file into small modules made every later feature easier to add.
- Small accessibility details, like tap size and image dimensions, made the difference between a score of 96 and 100.

## Known Limitations
 
- Genre filter and sorting only work on the movies that are already loaded.
- The details dialog is not part of the URL.
- The hero carousel has no pause button.

---

## Credits

<img src="assets/tmdb-logo.svg" alt="TMDB logo" height="14" />

This product uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.

Built by Aarti ([@aartirana2103](https://github.com/aartirana2103)).