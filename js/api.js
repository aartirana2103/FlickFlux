const PROXY_URL = "/api/tmdb";

async function makeApiRequest(
  path,
  params = {},
  errorMessage = "TMDB request failed",
) {
  const query = new URLSearchParams({ path });

  Object.entries(params).forEach(function ([name, value]) {
    query.set(name, String(value));
  });

  const response = await fetch(`${PROXY_URL}?${query}`, {
    headers: { accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`${errorMessage}: ${response.status}`);
  }

  return response.json();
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

export async function searchMovies(query, page = 1) {
  const data = await makeApiRequest(
    "/search/movie",
    { query, page },
    "Search request failed",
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
