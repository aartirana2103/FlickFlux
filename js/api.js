const PROXY_URL = "/api/tmdb";

const CACHE_TTL_MS = 5 * 60 * 1000;
const CACHE_MAX_ENTRIES = 100;

const cache = new Map();

export function clearApiCache() {
  cache.clear();
}

async function fetchJson(url, errorMessage, signal) {
  const response = await fetch(url, {
    headers: { accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error(`${errorMessage}: ${response.status}`);
  }

  return response.json();
}

function saveInCache(key, promise) {
  if (cache.size >= CACHE_MAX_ENTRIES) {
    // Remove the oldest entry to keep the cache within its size limit.
    cache.delete(cache.keys().next().value);
  }

  cache.set(key, { promise, expiresAt: Date.now() + CACHE_TTL_MS });
}

function makeApiRequest(
  path,
  params = {},
  errorMessage = "TMDB request failed",
  signal,
) {
  const query = new URLSearchParams({ path });

  Object.entries(params).forEach(function ([name, value]) {
    query.set(name, String(value));
  });

  const key = query.toString();
  const cached = cache.get(key);

  if (cached && cached.expiresAt > Date.now()) {
    return cached.promise;
  }

  const promise = fetchJson(`${PROXY_URL}?${query}`, errorMessage, signal);

  if (signal) {
    // Avoid caching the original promise because an aborted request must not affect other callers.
    promise.then(
      function (data) {
        saveInCache(key, Promise.resolve(data));
      },
      function () {},
    );
  } else {
    // Cache the pending promise so identical requests can share one network call.
    saveInCache(key, promise);
    promise.catch(function () {
      if (cache.get(key)?.promise === promise) {
        cache.delete(key);
      }
    });
  }

  return promise;
}

export async function getTrendingMovies(page = 1, timeWindow = "day") {
  const data = await makeApiRequest(
    `/trending/movie/${timeWindow}`,
    { page },
    "TMDB trending request failed",
  );

  return {
    results: data.results,
    page: data.page,
    totalPages: data.total_pages,
  };
}

export async function getTopRatedMovies(page = 1) {
  const data = await makeApiRequest(
    "/movie/top_rated",
    { page },
    "Top rated movies request failed",
  );
  return data.results;
}

export async function getPopularMovies(page = 1) {
  const data = await makeApiRequest(
    "/movie/popular",
    { page },
    "Popular movies request failed",
  );
  return data.results;
}

export async function getUpcomingMovies(page = 1) {
  const data = await makeApiRequest(
    "/movie/upcoming",
    { page },
    "Upcoming movies request failed",
  );
  return data.results;
}

export async function getMovieGenres() {
  const data = await makeApiRequest(
    "/genre/movie/list",
    {},
    "Genre request failed",
  );
  return data.genres;
}

export async function searchMovies(query, page = 1, { signal } = {}) {
  const data = await makeApiRequest(
    "/search/movie",
    { query, page },
    "Search request failed",
    signal,
  );

  return {
    results: data.results,
    page: data.page,
    totalPages: data.total_pages,
  };
}

export async function getMovieDetails(movieId) {
  return makeApiRequest(
    `/movie/${movieId}`,
    {},
    "Failed to fetch movie details",
  );
}

export async function getSimilarMovies(movieId) {
  const data = await makeApiRequest(
    `/movie/${movieId}/similar`,
    {},
    "Similar movies request failed",
  );
  return data.results;
}

export async function getMovieVideos(movieId) {
  const data = await makeApiRequest(
    `/movie/${movieId}/videos`,
    {},
    "Movie videos request failed",
  );
  return data.results;
}

export async function getMovieCredits(movieId) {
  return makeApiRequest(
    `/movie/${movieId}/credits`,
    {},
    "Movie credits request failed",
  );
}

export async function getMovieReviews(movieId) {
  const data = await makeApiRequest(
    `/movie/${movieId}/reviews`,
    {},
    "Movie reviews request failed",
  );
  return data.results;
}
