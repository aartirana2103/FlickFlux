# FlickFlux

A movie discovery app built with plain HTML, CSS and JavaScript (no frameworks), using the [TMDB](https://www.themoviedb.org/) API.

**Live Demo:** https://flickflux.vercel.app

I built it to learn how JavaScript really works. Every feature was picked to practice one idea: promises, events, the DOM, modules, caching and more.

---

## Features

- Hero carousel with the top trending movies (auto-play, arrows, pauses on hover)
- Rows for Trending, Critically Acclaimed, Popular and Coming Soon
- Search with debounce, genre filter, sorting, and infinite scroll (with a Load More button as backup)
- Movie details: trailer, cast, director, reviews and similar movies
- Watchlist saved in the browser
- Shareable links: `/?q=avatar` opens a search, `/#/watchlist` opens the watchlist, and Back / Forward work
- Dark and light theme, responsive layout, keyboard friendly

---

## JavaScript Concepts I Practiced

| Concept | Where it is used |
|---|---|
| Callbacks and array methods | `map`, `filter`, `find`, `some`, `sort`, event listeners, timers |
| Promises and async / await | `Promise.allSettled` for the homepage rows, `try / catch / finally` everywhere |
| Cancelling requests | `AbortController` stops the old search when a new one starts |
| Debounce and closures | the search waits 500 ms after the last key |
| Race conditions | request-ID counters ignore answers that arrive late |
| Caching | a `Map` of promises with a 5 minute expiry, so repeated calls cost nothing |
| DOM and event delegation | `createElement`, `replaceChildren`, one listener per grid using `closest()` |
| ES modules | 14 small files with `import` / `export` |
| History API | `pushState`, `replaceState` and `popstate` keep the URL and the view in sync |
| IntersectionObserver | loads the next page when the end of the list comes into view |
| Web Storage | `localStorage` for the watchlist and the theme |

---

## How It Works

```text
Browser  →  /api/tmdb  →  Vercel serverless function  →  TMDB
            (no secret)  (adds the token from an env var)
```

The browser never talks to TMDB directly, so the API token is never exposed. The function only allows the TMDB endpoints the app needs, and Vercel caches the answers for 5 minutes.

---

## Run It Locally

You need a free TMDB account and the [Vercel CLI](https://vercel.com/docs/cli).

1. `git clone https://github.com/aartirana2103/FlickFlux.git` and open the folder
2. Copy `.env.example` to `.env.local` and paste your TMDB **API Read Access Token** (TMDB: Settings, then API)
3. `npm i -g vercel`
4. `vercel dev`
5. Open the address shown in the terminal

A plain static server (like Live Server) will not work, because it does not run the `/api` function.

---

## Project Structure

```text
FlickFlux/
│
├── api/
│   └── tmdb.js
│
├── assets/
│   └── tmdb-logo.svg
│
├── css/
│   └── style.css
│
├── js/
│   ├── main.js
│   ├── router.js
│   ├── discover.js
│   ├── hero.js
│   ├── rows.js
│   ├── dialog.js
│   ├── api.js
│   ├── ui.js
│   ├── storage.js
│   ├── state.js
│   ├── dom.js
│   ├── watchlist.js
│   ├── theme.js
│   └── formatters.js
│
└── index.html
```

---

## What I Learned

- An API key must never be in browser code, so I moved it behind a serverless function.
- Reviewing my own code found real bugs. I fixed each one in its own branch and pull request.
- Splitting one 1,200 line file into small modules made every later feature easier to add.

---

## Known Limitations

- Genre filter and sorting only work on the movies that are already loaded.
- The details dialog is not part of the URL.

---

## Credits

<img src="assets/tmdb-logo.svg" alt="TMDB logo" height="14" />

This product uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.

Built by Aarti ([@aartirana2103](https://github.com/aartirana2103)).