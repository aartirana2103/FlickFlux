// Add or remove a movie from the watchlist and keep every Watchlist button in sync.

import {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
} from "./storage.js";

function updateWatchlistButtons(movieId, isSaved) {
  const buttons = document.querySelectorAll(
    ".watchlist-button, .similar-watchlist-button, .streaming-watchlist-button",
  );

  buttons.forEach(function (button) {
    if (Number(button.dataset.movieId) === Number(movieId)) {
      button.textContent = isSaved
        ? "Remove from Watchlist"
        : "Add to Watchlist";
    }
  });
}

export function toggleWatchlist(movie) {
  const movieId = Number(movie.id);

  const isAlreadySaved = getWatchlist().some(function (savedMovie) {
    return Number(savedMovie.id) === movieId;
  });

  const operationSuccessful = isAlreadySaved
    ? removeFromWatchlist(movieId)
    : addToWatchlist(movie);

  if (!operationSuccessful) {
    return null;
  }

  const isSaved = !isAlreadySaved;

  updateWatchlistButtons(movieId, isSaved);

  return {
    wasSaved: isAlreadySaved,
    isSaved: isSaved,
  };
}
