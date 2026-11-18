# FlickFlux 🎬

A movie discovery app built with **plain HTML, CSS and JavaScript** (no frameworks) to learn how JavaScript really works: promises, async/await, events, the DOM, modules and more.

**🔗 Live demo:** https://flickflux.vercel.app

> This is a learning project. Every feature was chosen to practice a specific JavaScript concept (see [JavaScript concepts I practiced](#javascript-concepts-i-practiced)).

---

## Screenshots

| Home with hero carousel | Trending, top rated, popular rows |
| :---: | :---: |
| ![Home hero](docs/screenshots/home-hero.png) | ![Streaming rows](docs/screenshots/streaming-rows.png) |

| Discover: search, filters and sorting | Movie details with trailer |
| :---: | :---: |
| ![Discover and search](docs/screenshots/discover-search.png) | ![Movie details](docs/screenshots/movie-details.png) |

| Cast and reviews | Watchlist |
| :---: | :---: |
| ![Cast and reviews](docs/screenshots/cast-reviews.png) | ![Watchlist](docs/screenshots/watchlist.png) |

| Light theme | Mobile |
| :---: | :---: |
| ![Light theme](docs/screenshots/light-theme.png) | ![Mobile view](docs/screenshots/mobile.png) |

---

## Features

- **Hero carousel** with the top 10 trending movies: auto-plays every 6 seconds, pauses on hover, has arrows and clickable indicators.
- **Four movie rows** (Trending, Critically Acclaimed, Popular, Coming Soon) with scroll arrows.
- **Discover section**
  - Live search with a 500 ms debounce (there is a search box in the navbar and one in the page, kept in sync).
  - Genre filter and sorting (rating, release year, popularity).
  - "Load More" pagination.
- **Movie details dialog**: overview, runtime, rating, genres, official trailer, director and cast, user reviews with "Read more", and similar movies.
- **Watchlist** saved in the browser (`localStorage`). Add or remove from any card, row or dialog.
- **Dark and light theme**, remembered between visits.
- **Responsive layout** for desktop, tablet and mobile.
- **Keyboard accessible**: movie titles are real buttons, visible focus rings, and the app respects `prefers-reduced-motion`.
- **Error handling** with clear loading, empty and error messages. If one homepage row fails, the others still load.

---

## JavaScript concepts I practiced

| Concept | Where it appears in FlickFlux |
| --- | --- |
| **Callbacks** | `map`, `filter`, `find`, `some`, `sort`, `forEach`, event listeners, `setTimeout` and `setInterval` |
| **Promises** | `Promise.allSettled` loads the 4 homepage rows together, so one failure does not break the rest; `.then()` chaining after the first load |
| **async / await** | All API calls and loaders, with `try / catch / finally` for errors |
| **Fetch API** | `api.js` checks `response.ok` and throws a useful error |
| **Debouncing** | Search waits 500 ms after the last key press (`setTimeout` + `clearTimeout`) |
| **Race conditions** | Request-ID counters (`searchRequestId`, `movieDetailsRequestId`) ignore responses that arrive late for an old search or old movie |
| **Closures and module state** | Variables like the search timer and current page are shared between functions |
| **DOM manipulation** | `createElement`, `append`, `replaceChildren`, `classList`, `dataset`, `textContent` (API data is never inserted as HTML) |
| **Event delegation and bubbling** | One click listener per grid or row, using `event.target.closest()` to find the clicked card |
| **ES modules** | `import` / `export` across `main.js`, `api.js`, `ui.js` and `storage.js` |
| **Web storage** | `localStorage` with `JSON.parse` / `JSON.stringify` for the watchlist and the theme, wrapped in `try / catch` |
| **Set and Map** | A `Set` of saved movie IDs for fast lookups, a `Map` of homepage movies by ID |
| **Modern syntax** | Template literals, destructuring, spread, default parameters, arrow functions |
| **Sorting and filtering** | Custom comparator functions for rating, year and popularity |
| **Browser APIs** | `URLSearchParams`, the native `<dialog>` element, `requestAnimationFrame`, `scrollIntoView` |
| **Pagination** | Page tracking, duplicate removal, and knowing when there are no more pages |
| **Serverless basics** | `api/tmdb.js` (Node): environment variables, regex allow-list, HTTP status codes, cache headers |
| **Accessibility** | `aria-live` status messages, `aria-current`, keyboard-operable buttons, `:focus-visible`, reduced motion |

---

## Tech stack

- **Frontend:** HTML5, CSS3 (Grid, Flexbox, CSS variables for theming), vanilla JavaScript (ES modules)
- **Data:** [TMDB API](https://www.themoviedb.org/)
- **Backend:** one Vercel serverless function (`api/tmdb.js`)
- **Hosting:** Vercel
- **Version control:** Git and GitHub (one branch and pull request per fix)

---

## How it works

```
Browser  ──►  /api/tmdb?path=/movie/popular  ──►  Vercel function  ──►  TMDB
         (no secret)                              (token from env var)
```

The browser never talks to TMDB directly and never sees the API token. It calls its own `/api/tmdb` endpoint, and the Vercel function adds the token from an environment variable, forwards the request, and returns the answer.

The function only allows the TMDB endpoints this app needs (trending, popular, search, details and so on) and only forwards the `page`, `query` and `language` parameters. Successful answers are cached for 5 minutes at Vercel's CDN, which reduces calls to TMDB.

---

## Project structure

```
FlickFlux/
├── api/
│   └── tmdb.js          # Vercel serverless function (the proxy)
├── assets/
│   └── tmdb-logo.svg    # TMDB attribution logo
├── css/
│   └── style.css        # Styles, themes, responsive layout
├── docs/
│   └── screenshots/     # Images used in this README
├── js/
│   ├── main.js          # App state, events, search, hero, dialog
│   ├── api.js           # Calls to /api/tmdb
│   ├── ui.js            # Functions that build the cards in the DOM
│   └── storage.js       # Watchlist in localStorage
├── index.html
└── README.md
```

---

## Run it locally

You need a free TMDB account and the [Vercel CLI](https://vercel.com/docs/cli).

1. Clone the repo:
   ```bash
   git clone https://github.com/aartirana2103/FlickFlux.git
   cd FlickFlux
   ```
2. On TMDB, open **Settings, then API**, and copy your **API Read Access Token**.
3. Create a file named `.env.local` in the project root (it is git-ignored):
   ```
   TMDB_TOKEN=your_read_access_token
   ```
4. Install the CLI and start the dev server:
   ```bash
   npm i -g vercel
   vercel dev
   ```
   The first run asks you to log in and link a project.
5. Open the address shown in the terminal.

A plain static server such as Live Server will not work, because it does not run the `/api` function.

---

## Deploy on Vercel

1. Push the repo to GitHub.
2. In Vercel, choose **Add New, then Project**, and import the repo.
3. Set **Framework Preset** to `Other`. Leave the build settings empty.
4. Add an environment variable named `TMDB_TOKEN` with your token.
5. Deploy. After changing an environment variable, redeploy.

Every pull request also gets its own preview link.

---

## Security notes

- The API token lives only in a Vercel environment variable (and in `.env.local` on my computer). It is never in the repository or in browser code.
- `.gitignore` excludes `.env*` files, except `.env.example`.
- The proxy uses an allow-list of TMDB paths and parameters, so it cannot be used as an open relay.
- Text from the API is inserted with `textContent`, not `innerHTML`.
- External review links use `rel="noopener noreferrer"`.

---

## Bugs I found and fixed

Part of the learning was reviewing my own code. Each fix was a separate branch and pull request.

- The Load More button stayed visible while a new search was loading, so page 2 could be requested before page 1.
- The Load More button stayed visible on the last page because a function was referenced without calling it (`hasMorePages` instead of `hasMorePages()`).
- The details dialog stayed scrolled down when opening a similar movie.
- Movie ratings showed too many decimals.
- Movie cards in the rows and in "Similar movies" could not be opened with the keyboard.
- One failed request used to break the whole homepage. Now each row handles its own error.
- Searching from the Watchlist view could leave watchlist data in the Discover grid.
- The API token was in client-side code, so I moved it behind a serverless proxy.

---

## Known limitations and next steps

- Genre filtering and sorting work on the movies already loaded, not on all of TMDB.
- Planned: cache API responses with a `Map`, cancel old requests with `AbortController`, URL routing (`?q=` and `#/watchlist`), infinite scroll with `IntersectionObserver`, and splitting `main.js` into smaller modules.

---

## Credits

<img src="assets/tmdb-logo.svg" alt="TMDB logo" height="14" />

This product uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.

Built by Aarti ([@aartirana2103](https://github.com/aartirana2103)) as a JavaScript learning project.
