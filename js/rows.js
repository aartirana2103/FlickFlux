import {
  getTrendingMovies,
  getTopRatedMovies,
  getPopularMovies,
  getUpcomingMovies,
} from "./api.js";
import { trendingRow, topRatedRow, popularRow, upcomingRow } from "./dom.js";
import { state } from "./state.js";
import { formatMovies } from "./formatters.js";
import { toggleWatchlist } from "./watchlist.js";
import { showHeroMovies } from "./hero.js";
import { displayStreamingMovies } from "./ui.js";

let streamingMoviesById = new Map();

function renderHomepageRow(result, row, rowName) {
  if (result.status !== "fulfilled") {
    console.error(`Failed to load ${rowName}:`, result.reason);

    const message = document.createElement("p");
    message.textContent = `Could not load ${rowName}. Please refresh the page.`;
    row.replaceChildren(message);

    return [];
  }

  const movies = Array.isArray(result.value)
    ? result.value
    : result.value.results;

  const formattedMovies = formatMovies(movies, state.availableGenres);
  displayStreamingMovies(formattedMovies, row);

  return formattedMovies;
}

export async function loadHomepageRows() {
  try {
    // Load each section independently so one failed request doesn't block the others.
    const [trendingResult, topRatedResult, popularResult, upcomingResult] =
      await Promise.allSettled([
        getTrendingMovies(1, "week"),
        getTopRatedMovies(1),
        getPopularMovies(1),
        getUpcomingMovies(1),
      ]);

    if (trendingResult.status === "fulfilled") {
      showHeroMovies(trendingResult.value.results);
    }

    const homepageMovies = [
      ...renderHomepageRow(trendingResult, trendingRow, "trending movies"),
      ...renderHomepageRow(topRatedResult, topRatedRow, "top rated movies"),
      ...renderHomepageRow(popularResult, popularRow, "popular movies"),
      ...renderHomepageRow(upcomingResult, upcomingRow, "upcoming movies"),
    ];

    // Store movies by ID for quick lookup when a card's watchlist button is clicked.
    streamingMoviesById = new Map();

    homepageMovies.forEach(function (movie) {
      streamingMoviesById.set(movie.id, movie);
    });
  } catch (error) {
    console.error("Failed to load homepage movies:", error);
  }
}

export function initRows(onOpenDetails) {
  const rowArrowButtons = document.querySelectorAll(".row-arrow");

  rowArrowButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const targetId = button.dataset.target.replace("#", "");
      const direction = button.dataset.direction;

      const movieRow = document.getElementById(targetId);

      if (!movieRow) {
        return;
      }

      const scrollAmount = movieRow.clientWidth * 0.8;

      movieRow.scrollBy({
        left: direction === "right" ? scrollAmount : -scrollAmount,
        behavior: "smooth",
      });
    });
  });

  const streamingRows = [trendingRow, topRatedRow, popularRow, upcomingRow];

  streamingRows.forEach((row) => {
    row.addEventListener("click", (event) => {
      const watchlistButton = event.target.closest(
        ".streaming-watchlist-button",
      );

      if (watchlistButton) {
        const movieId = Number(watchlistButton.dataset.movieId);

        const movie = streamingMoviesById.get(movieId);

        if (!movie) {
          console.error("Movie not found in homepage collection:", movieId);
          return;
        }

        const result = toggleWatchlist(movie);

        if (!result) {
          console.error("Unable to update watchlist.");
          return;
        }

        return;
      }

      const movieCard = event.target.closest(".streaming-movie-card");

      if (!movieCard) {
        return;
      }

      onOpenDetails(movieCard.dataset.movieId);
    });
  });
}
