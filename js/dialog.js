import {
  getMovieGenres,
  getMovieDetails,
  getSimilarMovies,
  getMovieVideos,
  getMovieCredits,
  getMovieReviews,
} from "./api.js";
import {
  movieDialog,
  closeDialogButton,
  dialogLoading,
  dialogError,
  dialogBackdrop,
  dialogTitle,
  dialogTagline,
  dialogOverview,
  dialogReleaseDate,
  dialogRuntime,
  dialogRating,
  dialogGenres,
  similarMoviesGrid,
  movieTrailer,
  trailerMessage,
  castGrid,
  reviewsContainer,
} from "./dom.js";
import { state } from "./state.js";
import { formatMovies } from "./formatters.js";
import { toggleWatchlist } from "./watchlist.js";
import { displaySimilarMovies, displayCast, displayReviews } from "./ui.js";
import { renderRating } from "./icons.js";

let movieDetailsRequestId = 0;
let currentSimilarMovies = [];

function renderMovieDetails(movieDetails) {
  dialogLoading.hidden = true;
  dialogError.hidden = true;
  dialogBackdrop.hidden = false;

  const backdropPath = movieDetails.backdrop_path || movieDetails.poster_path;

  dialogBackdrop.src = backdropPath
    ? `https://image.tmdb.org/t/p/w780${backdropPath}`
    : "https://placehold.co/780x440/1b2c35/ffffff?text=No+Image";

  dialogBackdrop.alt = movieDetails.title + " backdrop";
  dialogTitle.textContent = movieDetails.title;
  dialogTagline.textContent = movieDetails.tagline || "";
  dialogOverview.textContent =
    movieDetails.overview || "No overview available.";
  dialogReleaseDate.textContent =
    "Release Date: " + (movieDetails.release_date || "Unknown");
  dialogRuntime.textContent =
    "Runtime: " +
    (movieDetails.runtime ? movieDetails.runtime + " minutes" : "Unknown");
  renderRating(
    dialogRating,
    (Number.isFinite(movieDetails.vote_average)
      ? movieDetails.vote_average.toFixed(1)
      : "N/A") + "/10",
  );
  dialogGenres.textContent =
    "Genres: " +
    (Array.isArray(movieDetails.genres)
      ? movieDetails.genres
          .map(function (genre) {
            return genre.name;
          })
          .join(", ")
      : "Unavailable");
}

async function loadSimilarMovies(movieId, currentRequestId) {
  currentSimilarMovies = [];
  similarMoviesGrid.replaceChildren();

  const loadingMessage = document.createElement("p");
  loadingMessage.textContent = "Loading similar movies...";
  similarMoviesGrid.appendChild(loadingMessage);

  try {
    const similarMovies = await getSimilarMovies(movieId);

    if (currentRequestId !== movieDetailsRequestId) {
      return;
    }

    if (similarMovies.length === 0) {
      similarMoviesGrid.textContent = "No similar movies found.";
      return;
    }

    // Reuse loaded genres to avoid an unnecessary API request.
    const genres =
      state.availableGenres.length > 0
        ? state.availableGenres
        : await getMovieGenres();

    if (currentRequestId !== movieDetailsRequestId) {
      return;
    }
    currentSimilarMovies = formatMovies(similarMovies, genres);
    displaySimilarMovies(currentSimilarMovies, similarMoviesGrid);
  } catch (error) {
    if (currentRequestId === movieDetailsRequestId) {
      similarMoviesGrid.textContent =
        "Unable to load similar movies. Please try again.";
      console.error("Failed to load similar movies:", error.message);
    }
  }
}

export async function openMovieDetails(movieId) {
  const currentRequestId = ++movieDetailsRequestId;

  movieDialog.scrollTop = 0;

  movieTrailer.removeAttribute("src");
  movieTrailer.hidden = true;

  trailerMessage.hidden = false;
  trailerMessage.textContent = "Loading trailer...";

  dialogLoading.hidden = false;
  dialogError.hidden = true;
  dialogBackdrop.hidden = true;
  dialogBackdrop.removeAttribute("src");
  dialogTitle.textContent = "";
  dialogTagline.textContent = "";
  dialogOverview.textContent = "";
  dialogReleaseDate.textContent = "";
  dialogRuntime.textContent = "";
  dialogRating.textContent = "";
  dialogGenres.textContent = "";
  similarMoviesGrid.replaceChildren();
  castGrid.replaceChildren();
  reviewsContainer.replaceChildren();

  if (!movieDialog.open) {
    movieDialog.showModal();
  }

  try {
    const movieDetails = await getMovieDetails(movieId);

    // Ignore responses from an older dialog request.
    if (currentRequestId !== movieDetailsRequestId) {
      return;
    }

    renderMovieDetails(movieDetails);
    loadMovieTrailer(movieId, currentRequestId);
    loadMovieCredits(movieId, currentRequestId);
    loadMovieReviews(movieId, currentRequestId);
    loadSimilarMovies(movieId, currentRequestId);
  } catch (error) {
    if (currentRequestId === movieDetailsRequestId) {
      dialogLoading.hidden = true;
      dialogError.hidden = false;
      console.error("Failed to load movie details:", error.message);
    }
  }
}

async function loadMovieTrailer(movieId, currentRequestId) {
  movieTrailer.removeAttribute("src");
  movieTrailer.hidden = true;

  trailerMessage.hidden = false;
  trailerMessage.textContent = "Loading trailer...";

  try {
    const videos = await getMovieVideos(movieId);

    if (currentRequestId !== movieDetailsRequestId) {
      return;
    }

    // Prefer an official trailer, then any trailer, and finally a teaser.
    const trailer =
      videos.find(function (video) {
        return (
          video.site === "YouTube" &&
          video.type === "Trailer" &&
          video.official &&
          video.key
        );
      }) ||
      videos.find(function (video) {
        return (
          video.site === "YouTube" && video.type === "Trailer" && video.key
        );
      }) ||
      videos.find(function (video) {
        return video.site === "YouTube" && video.type === "Teaser" && video.key;
      });

    if (!trailer) {
      trailerMessage.textContent = "No trailer available for this movie.";
      return;
    }

    movieTrailer.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailer.key)}`;

    movieTrailer.hidden = false;
    trailerMessage.hidden = true;
  } catch (error) {
    if (currentRequestId === movieDetailsRequestId) {
      trailerMessage.textContent =
        "Unable to load the trailer. Please try again.";

      console.error("Failed to load movie trailer:", error.message);
    }
  }
}

async function loadMovieCredits(movieId, currentRequestId) {
  castGrid.replaceChildren();

  const loadingMessage = document.createElement("p");
  loadingMessage.textContent = "Loading cast...";
  castGrid.appendChild(loadingMessage);

  try {
    const credits = await getMovieCredits(movieId);

    if (currentRequestId !== movieDetailsRequestId) {
      return;
    }

    displayCast(credits.cast, castGrid);

    const director = credits.crew.find(function (person) {
      return person.job === "Director";
    });

    if (director) {
      const directorInfo = document.createElement("p");
      directorInfo.textContent = "Director: " + director.name;

      castGrid.prepend(directorInfo);
    }

    if (credits.cast.length === 0 && !director) {
      castGrid.textContent = "No cast information available.";
    }
  } catch (error) {
    if (currentRequestId === movieDetailsRequestId) {
      castGrid.textContent = "Unable to load cast information.";

      console.error("Failed to load movie credits:", error.message);
    }
  }
}

async function loadMovieReviews(movieId, currentRequestId) {
  reviewsContainer.textContent = "Loading reviews...";

  try {
    const reviews = await getMovieReviews(movieId);

    if (currentRequestId !== movieDetailsRequestId) {
      return;
    }

    displayReviews(reviews, reviewsContainer);
  } catch (error) {
    if (currentRequestId === movieDetailsRequestId) {
      reviewsContainer.textContent = "Unable to load movie reviews.";

      console.error("Failed to load movie reviews:", error.message);
    }
  }
}

function closeMovieDetails() {
  movieDetailsRequestId++;

  movieTrailer.removeAttribute("src");

  if (movieDialog.open) {
    movieDialog.close();
  }
}

export function initDialog(onWatchlistChange) {
  similarMoviesGrid.addEventListener("click", function (event) {
    const watchlistButton = event.target.closest(".similar-watchlist-button");

    if (watchlistButton) {
      const movieId = Number(watchlistButton.dataset.movieId);

      const movie = currentSimilarMovies.find(function (currentMovie) {
        return currentMovie.id === movieId;
      });

      if (!movie) {
        return;
      }

      const result = toggleWatchlist(movie);

      if (!result) {
        console.error("Unable to update watchlist.");
        return;
      }

      onWatchlistChange();

      return;
    }

    const movieCard = event.target.closest(".similar-movie-card");

    if (!movieCard) {
      return;
    }

    const movieId = Number(movieCard.dataset.movieId);

    openMovieDetails(movieId);
  });

  closeDialogButton.addEventListener("click", closeMovieDetails);

  movieDialog.addEventListener("click", function (event) {
    if (event.target === movieDialog) {
      closeMovieDetails();
    }
  });

  movieDialog.addEventListener("close", function () {
    // Invalidate pending responses so they cannot update a closed dialog.
    movieDetailsRequestId++;
    movieTrailer.removeAttribute("src");
  });
}
