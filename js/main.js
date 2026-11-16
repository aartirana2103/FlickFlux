import {
  displayMovies,
  displaySimilarMovies,
  displayCast,
  displayReviews,
  displayStreamingMovies,
} from "./ui.js";
import {
  getWatchlist,
  addToWatchlist,
  removeFromWatchlist,
} from "./storage.js";
import {
  getTrendingMovies,
  getMovieGenres,
  searchMovies,
  getMovieDetails,
  getSimilarMovies,
  getMovieVideos,
  getMovieCredits,
  getMovieReviews,
  getTopRatedMovies,
  getPopularMovies,
  getUpcomingMovies,
} from "./api.js";

console.log("Welcome to FlickFlux!");

let searchTimer;
let searchRequestId = 0;
let movieDetailsRequestId = 0;
let allMovies = [];
let currentMovies = [];
let currentView = "discover";
let availableGenres = [];
let currentQuery = "";
let currentPage = 0;
let totalPages = 1;
let isLoadingMore = false;
let currentSimilarMovies = [];
let heroMovies = [];
let currentHeroIndex = 0;
let heroAutoPlayTimer;
let heroTransitionTimer;
let streamingMoviesById = new Map();
let hasSearchScrolled = false;

const exploreButton = document.getElementById("explore-btn");
const movieGrid = document.getElementById("movie-grid");
const loadMoreButton = document.getElementById("load-more-btn");
const searchInput = document.getElementById("search-input");
const navbarSearchInput = document.getElementById("navbar-search-input");
const searchContainer = document.getElementById("search-container");
const filterControls = document.getElementById("filter-controls");
const genreFilter = document.getElementById("genre-filter");
const sortSelect = document.getElementById("sort-select");
const statusMessage = document.getElementById("status-message");
const moviesHeading = document.getElementById("movies-heading");
const moviesSection = document.getElementById("discover");
const homeLink = document.getElementById("home-nav");
const discoverLink = document.getElementById("discover-link");
const watchlistLink = document.getElementById("watchlist-link");
const themeToggle = document.getElementById("theme-toggle");

const movieDialog = document.getElementById("movie-dialog");
const closeDialogButton = document.getElementById("close-dialog");
const dialogLoading = document.getElementById("dialog-loading");
const dialogError = document.getElementById("dialog-error");
const dialogBackdrop = document.getElementById("dialog-backdrop");
const dialogTitle = document.getElementById("dialog-title");
const dialogTagline = document.getElementById("dialog-tagline");
const dialogOverview = document.getElementById("dialog-overview");
const dialogReleaseDate = document.getElementById("dialog-release-date");
const dialogRuntime = document.getElementById("dialog-runtime");
const dialogRating = document.getElementById("dialog-rating");
const dialogGenres = document.getElementById("dialog-genres");

const similarMoviesGrid = document.getElementById("similar-movies-grid");

const movieTrailer = document.getElementById("movie-trailer");
const trailerMessage = document.getElementById("trailer-message");

const castGrid = document.getElementById("cast-grid");

const reviewsContainer = document.getElementById("reviews-container");

const trendingRow = document.getElementById("trending-row");
const topRatedRow = document.getElementById("top-rated-row");
const popularRow = document.getElementById("popular-row");
const upcomingRow = document.getElementById("upcoming-row");

const heroBackdrop = document.getElementById("hero-backdrop");
const heroTitle = document.getElementById("hero-title");
const heroOverview = document.getElementById("hero-overview");
const heroRating = document.getElementById("hero-rating");
const heroYear = document.getElementById("hero-year");
const heroGenre = document.getElementById("hero-genre");
const heroDetailsButton = document.getElementById("hero-details-btn");

const heroPrevButton = document.getElementById("hero-prev");
const heroNextButton = document.getElementById("hero-next");
const heroIndicators = document.getElementById("hero-indicators");
const heroCarousel = document.getElementById("hero-carousel");

function showStatus(message, state = "") {
  statusMessage.className = state;
  statusMessage.textContent = message;
}

function updateActiveNav(activeLink) {
  homeLink.classList.remove("active");
  discoverLink.classList.remove("active");
  watchlistLink.classList.remove("active");

  activeLink.classList.add("active");
}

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

  const formattedMovies = formatMovies(movies, availableGenres);
  displayStreamingMovies(formattedMovies, row);

  return formattedMovies;
}

async function loadHomepageRows() {
  try {
    const [trendingResult, topRatedResult, popularResult, upcomingResult] =
      await Promise.allSettled([
        getTrendingMovies(1, "week"),
        getTopRatedMovies(1),
        getPopularMovies(1),
        getUpcomingMovies(1),
      ]);

    if (trendingResult.status === "fulfilled") {
      heroMovies = trendingResult.value.results.slice(0, 10);
      currentHeroIndex = 0;

      createHeroIndicators();
      startHeroAutoPlay();
    }

    const homepageMovies = [
      ...renderHomepageRow(trendingResult, trendingRow, "trending movies"),
      ...renderHomepageRow(topRatedResult, topRatedRow, "top rated movies"),
      ...renderHomepageRow(popularResult, popularRow, "popular movies"),
      ...renderHomepageRow(upcomingResult, upcomingRow, "upcoming movies"),
    ];

    streamingMoviesById = new Map();

    homepageMovies.forEach(function (movie) {
      streamingMoviesById.set(movie.id, movie);
    });
  } catch (error) {
    console.error("Failed to load homepage movies:", error);
  }
}

function updateHeroMovie() {
  const movie = heroMovies[currentHeroIndex];

  if (!movie) {
    return;
  }

  displayHeroMovie(movie);

  const indicators = heroIndicators.querySelectorAll(".hero-indicator");

  indicators.forEach((indicator, index) => {
    indicator.classList.toggle("active", index === currentHeroIndex);
  });
}

function createHeroIndicators() {
  heroIndicators.innerHTML = "";

  heroMovies.slice(0, 10).forEach((movie, index) => {
    const indicator = document.createElement("button");

    indicator.className = "hero-indicator";
    indicator.setAttribute("aria-label", `Show featured movie ${index + 1}`);

    indicator.addEventListener("click", () => {
      currentHeroIndex = index;
      updateHeroMovie();
    });

    heroIndicators.appendChild(indicator);
  });

  updateHeroMovie();
}

function startHeroAutoPlay() {
  clearInterval(heroAutoPlayTimer);

  if (heroMovies.length <= 1) {
    return;
  }

  heroAutoPlayTimer = setInterval(() => {
    currentHeroIndex++;

    if (currentHeroIndex >= heroMovies.length) {
      currentHeroIndex = 0;
    }

    updateHeroMovie();
  }, 6000);
}

function hasMorePages() {
  return currentPage < totalPages && currentPage < 500;
}

function updateLoadMoreButton() {
  const shouldShowButton =
    currentView === "discover" && allMovies.length > 0 && hasMorePages;

  loadMoreButton.hidden = !shouldShowButton;
  loadMoreButton.disabled = isLoadingMore;
  loadMoreButton.textContent = isLoadingMore
    ? "Loading..."
    : "Load More Movies";
}

function formatMovies(movies, genres) {
  return movies.map(function (movie) {
    const genreIds = movie.genre_ids || [];

    const movieGenres = genreIds
      .map(function (genreId) {
        const matchedGenre = genres.find(function (genre) {
          return genre.id === genreId;
        });

        return matchedGenre ? matchedGenre.name : null;
      })
      .filter(Boolean)
      .join(", ");

    return {
      id: movie.id,
      title: movie.title,
      year: movie.release_date ? movie.release_date.split("-")[0] : "Unknown",
      releaseYear: movie.release_date
        ? Number(movie.release_date.split("-")[0])
        : null,
      rating: Number(movie.vote_average) || 0,
      popularity: Number(movie.popularity) || 0,
      genreIds: genreIds,
      genre: movieGenres || "Genre unavailable",
      poster: movie.poster_path
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : "https://placehold.co/500x750/1b2c35/ffffff?text=No+Poster",
    };
  });
}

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

function toggleWatchlist(movie) {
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

function populateGenreFilter(genres) {
  const previouslySelectedGenre = genreFilter.value;
  availableGenres = genres;
  genreFilter.replaceChildren();

  const allGenresOption = document.createElement("option");
  allGenresOption.value = "all";
  allGenresOption.textContent = "All Genres";
  genreFilter.appendChild(allGenresOption);

  genres.forEach(function (genre) {
    const option = document.createElement("option");
    option.value = genre.id;
    option.textContent = genre.name;
    genreFilter.appendChild(option);
  });

  const genreStillExists = Array.from(genreFilter.options).some(
    function (option) {
      return option.value === previouslySelectedGenre;
    },
  );

  genreFilter.value = genreStillExists ? previouslySelectedGenre : "all";
}

function applyMovieControls() {
  const selectedGenre = genreFilter.value;
  const selectedSort = sortSelect.value;

  let filteredMovies = allMovies;

  if (selectedGenre !== "all") {
    const genreId = Number(selectedGenre);

    filteredMovies = filteredMovies.filter(function (movie) {
      return movie.genreIds.includes(genreId);
    });
  }

  const sortedMovies = [...filteredMovies];

  if (selectedSort === "rating-desc") {
    sortedMovies.sort(function (movieA, movieB) {
      return movieB.rating - movieA.rating;
    });
  } else if (selectedSort === "rating-asc") {
    sortedMovies.sort(function (movieA, movieB) {
      return movieA.rating - movieB.rating;
    });
  } else if (selectedSort === "year-desc") {
    sortedMovies.sort(function (movieA, movieB) {
      return (movieB.releaseYear || 0) - (movieA.releaseYear || 0);
    });
  } else if (selectedSort === "year-asc") {
    sortedMovies.sort(function (movieA, movieB) {
      const yearA = movieA.releaseYear || Number.MAX_SAFE_INTEGER;
      const yearB = movieB.releaseYear || Number.MAX_SAFE_INTEGER;
      return yearA - yearB;
    });
  } else if (selectedSort === "popularity-desc") {
    sortedMovies.sort(function (movieA, movieB) {
      return movieB.popularity - movieA.popularity;
    });
  }

  currentMovies = sortedMovies;
  displayMovies(currentMovies, movieGrid);

  if (currentMovies.length === 0) {
    if (allMovies.length > 0 && hasMorePages()) {
      showStatus(
        "None of the movies loaded so far match these filters. Click Load More to look further, or change the filters.",
        "empty",
      );
    } else {
      showStatus(
        "No movies match your selected filters. Try changing them.",
        "empty",
      );
    }
  } else {
    showStatus("");
  }

  updateLoadMoreButton();
}

function displayHeroMovie(movie) {
  if (!movie) {
    return;
  }

  const heroContent = document.querySelector(".hero-content");

  clearTimeout(heroTransitionTimer);

  heroBackdrop.classList.add("is-changing");
  heroContent.classList.add("is-changing");

  heroTransitionTimer = setTimeout(() => {
    const formattedMovie = formatMovies([movie], availableGenres)[0];

    heroTitle.textContent = formattedMovie.title;
    heroOverview.textContent = movie.overview || "No overview available.";

    heroRating.textContent = `⭐ ${formattedMovie.rating.toFixed(1)}`;
    heroYear.textContent = formattedMovie.year;
    heroGenre.textContent = formattedMovie.genre;
    heroDetailsButton.hidden = false;

    if (movie.backdrop_path) {
      heroBackdrop.src = `https://image.tmdb.org/t/p/original${movie.backdrop_path}`;

      heroBackdrop.alt = `${formattedMovie.title} backdrop`;
    } else {
      heroBackdrop.removeAttribute("src");
      heroBackdrop.alt = "";
    }

    requestAnimationFrame(() => {
      heroBackdrop.classList.remove("is-changing");
      heroContent.classList.remove("is-changing");
    });
  }, 450);
}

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
  dialogRating.textContent =
    "⭐ " +
    (Number.isFinite(movieDetails.vote_average)
      ? movieDetails.vote_average.toFixed(1)
      : "N/A") +
    "/10";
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

    const genres =
      availableGenres.length > 0 ? availableGenres : await getMovieGenres();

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

async function openMovieDetails(movieId) {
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

function showWatchlist() {
  clearTimeout(searchTimer);
  searchRequestId++;
  currentView = "watchlist";

  // Search session ends here: no stale text left in the search boxes
  currentQuery = "";
  searchInput.value = "";
  navbarSearchInput.value = "";
  hasSearchScrolled = false;
  updateActiveNav(watchlistLink);
  moviesHeading.textContent = "My Watchlist";
  searchContainer.hidden = true;
  filterControls.hidden = true;
  loadMoreButton.hidden = true;
  isLoadingMore = false;

  allMovies = getWatchlist();
  currentMovies = allMovies;
  displayMovies(currentMovies, movieGrid);

  if (currentMovies.length === 0) {
    showStatus("Your watchlist is empty. Start adding movies!", "empty");
  } else {
    showStatus("");
  }
}

function enterDiscoverView() {
  clearTimeout(searchTimer);

  // Coming from Watchlist: drop the saved-movies data so it can never show
  // (or be filtered/toggled) inside the Discover view.
  if (currentView === "watchlist") {
    allMovies = [];
    currentMovies = [];
    displayMovies(currentMovies, movieGrid);
  }

  currentView = "discover";
  updateActiveNav(discoverLink);
  moviesHeading.textContent = "Trending Movies";
  searchContainer.hidden = false;
  filterControls.hidden = false;
}

function showDiscover() {
  enterDiscoverView();

  searchInput.value = "";
  navbarSearchInput.value = "";

  genreFilter.value = "all";
  sortSelect.value = "popularity-desc";

  hasSearchScrolled = false;

  loadTrendingMovies();
}

async function loadTrendingMovies() {
  const currentRequestId = ++searchRequestId;
  currentQuery = "";
  currentPage = 0;
  totalPages = 1;
  isLoadingMore = false;
  allMovies = [];
  currentMovies = [];
  updateLoadMoreButton();
  showStatus("Loading trending movies...", "loading");

  try {
    const moviePage = await getTrendingMovies(1);

    if (currentRequestId !== searchRequestId) {
      return;
    }

    const genres = await getMovieGenres();

    if (currentRequestId !== searchRequestId) {
      return;
    }

    populateGenreFilter(genres);
    allMovies = formatMovies(moviePage.results, genres);
    currentPage = moviePage.page;
    totalPages = Math.min(moviePage.totalPages, 500);
    applyMovieControls();
  } catch (error) {
    if (currentRequestId === searchRequestId) {
      showStatus("Something went wrong. Please try again.", "error");
      console.error(error.message);
    }
  }
}

async function performMovieSearch(query, currentRequestId) {
  showStatus("Searching for movies...", "loading");

  try {
    const moviePage = await searchMovies(query, 1);

    if (currentRequestId !== searchRequestId) {
      return;
    }

    const genres =
      availableGenres.length > 0 ? availableGenres : await getMovieGenres();

    if (currentRequestId !== searchRequestId) {
      return;
    }

    populateGenreFilter(genres);
    allMovies = formatMovies(moviePage.results, genres);
    currentPage = moviePage.page;
    totalPages = Math.min(moviePage.totalPages, 500);
    applyMovieControls();

    if (allMovies.length === 0) {
      showStatus(`No movies found for "${query}".`, "empty");
    }
  } catch (error) {
    if (currentRequestId === searchRequestId) {
      showStatus("Something went wrong. Please try again.", "error");
      console.error(error.message);
    }
  }
}

async function loadMoreMovies() {
  if (
    isLoadingMore ||
    currentView !== "discover" ||
    currentPage >= totalPages ||
    currentPage >= 500
  ) {
    return;
  }

  const currentRequestId = searchRequestId;
  const nextPage = currentPage + 1;
  isLoadingMore = true;
  updateLoadMoreButton();
  showStatus("Loading more movies...", "loading");

  try {
    const moviePage = currentQuery
      ? await searchMovies(currentQuery, nextPage)
      : await getTrendingMovies(nextPage);

    if (currentRequestId !== searchRequestId) {
      return;
    }

    const existingMovieIds = new Set(
      allMovies.map(function (movie) {
        return movie.id;
      }),
    );

    const newMovies = formatMovies(moviePage.results, availableGenres).filter(
      function (movie) {
        if (existingMovieIds.has(movie.id)) {
          return false;
        }

        existingMovieIds.add(movie.id);
        return true;
      },
    );

    allMovies = allMovies.concat(newMovies);
    currentPage = moviePage.page;
    totalPages = Math.min(moviePage.totalPages, 500);
    applyMovieControls();

    if (newMovies.length === 0 && currentPage < totalPages) {
      showStatus(
        "No new movies on this page. You can try loading more.",
        "empty",
      );
    }
  } catch (error) {
    if (currentRequestId === searchRequestId) {
      showStatus("Unable to load more movies. Please try again.", "error");
      console.error("Failed to load more movies:", error.message);
    }
  } finally {
    if (currentRequestId === searchRequestId) {
      isLoadingMore = false;
      updateLoadMoreButton();
    }
  }
}

function initializeTheme() {
  let savedTheme = "dark";

  try {
    savedTheme = localStorage.getItem("flickflux-theme") || "dark";
  } catch (error) {
    console.error("Unable to read saved theme:", error.message);
  }

  applyTheme(savedTheme, false);
}

function applyTheme(theme, savePreference = true) {
  const selectedTheme = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = selectedTheme;

  const isLightTheme = selectedTheme === "light";
  themeToggle.textContent = isLightTheme ? "🌙 Dark Mode" : "☀️ Light Mode";
  themeToggle.setAttribute("aria-pressed", String(isLightTheme));

  if (savePreference) {
    try {
      localStorage.setItem("flickflux-theme", selectedTheme);
    } catch (error) {
      console.error("Unable to save theme preference:", error.message);
    }
  }
}

exploreButton.addEventListener("click", function () {
  showDiscover();
  moviesSection.scrollIntoView({ behavior: "smooth" });
});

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

function openCardOnKeyboard(event, cardSelector) {
  if (event.key !== "Enter" && event.key !== " ") return;
  if (!event.target.matches(cardSelector)) return;
  event.preventDefault();
  openMovieDetails(event.target.dataset.movieId);
}

const streamingRows = [trendingRow, topRatedRow, popularRow, upcomingRow];

streamingRows.forEach((row) => {
  row.addEventListener("click", (event) => {
    const watchlistButton = event.target.closest(".streaming-watchlist-button");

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

    openMovieDetails(movieCard.dataset.movieId);
  });
  row.addEventListener("keydown", (event) => {
    openCardOnKeyboard(event, ".streaming-movie-card");
  });
});

heroDetailsButton.addEventListener("click", () => {
  const movie = heroMovies[currentHeroIndex];

  if (movie) {
    openMovieDetails(movie.id);
  }
});

homeLink.addEventListener("click", function (event) {
  event.preventDefault();

  hasSearchScrolled = false;

  showDiscover();
  updateActiveNav(homeLink);

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});

discoverLink.addEventListener("click", function (event) {
  event.preventDefault();
  showDiscover();
  moviesSection.scrollIntoView({ behavior: "smooth" });
});

watchlistLink.addEventListener("click", function (event) {
  event.preventDefault();
  showWatchlist();
  moviesSection.scrollIntoView({ behavior: "smooth" });
});

movieGrid.addEventListener("click", function (event) {
  const detailsButton = event.target.closest(".details-button");

  if (detailsButton && movieGrid.contains(detailsButton)) {
    openMovieDetails(detailsButton.dataset.movieId);
    return;
  }

  const watchlistButton = event.target.closest(".watchlist-button");

  if (!watchlistButton || !movieGrid.contains(watchlistButton)) {
    return;
  }

  const movieId = Number(watchlistButton.dataset.movieId);

  const movie = currentMovies.find(function (currentMovie) {
    return currentMovie.id === movieId;
  });

  if (!movie) {
    return;
  }

  const result = toggleWatchlist(movie);

  if (!result) {
    showStatus("Unable to update your watchlist. Please try again.", "error");
    return;
  }

  if (currentView === "watchlist") {
    showWatchlist();
  } else {
    displayMovies(currentMovies, movieGrid);

    showStatus(
      result.wasSaved
        ? "Movie removed from watchlist."
        : "Movie added to watchlist.",
      "success",
    );
  }
});

heroPrevButton.addEventListener("click", () => {
  currentHeroIndex--;

  if (currentHeroIndex < 0) {
    currentHeroIndex = Math.min(heroMovies.length, 10) - 1;
  }

  updateHeroMovie();
});

heroNextButton.addEventListener("click", () => {
  currentHeroIndex++;

  if (currentHeroIndex >= Math.min(heroMovies.length, 10)) {
    currentHeroIndex = 0;
  }

  updateHeroMovie();
});

heroCarousel.addEventListener("mouseenter", () => {
  clearInterval(heroAutoPlayTimer);
});

heroCarousel.addEventListener("mouseleave", () => {
  startHeroAutoPlay();
});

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

    if (currentView === "watchlist") {
      showWatchlist();
    }

    return;
  }

  const movieCard = event.target.closest(".similar-movie-card");

  if (!movieCard) {
    return;
  }

  const movieId = Number(movieCard.dataset.movieId);

  openMovieDetails(movieId);
});

similarMoviesGrid.addEventListener("keydown", (event) => {
  openCardOnKeyboard(event, ".similar-movie-card");
});

genreFilter.addEventListener("change", function () {
  if (currentView === "discover") {
    applyMovieControls();
  }
});

sortSelect.addEventListener("change", function () {
  if (currentView === "discover") {
    applyMovieControls();
  }
});

closeDialogButton.addEventListener("click", closeMovieDetails);

movieDialog.addEventListener("click", function (event) {
  if (event.target === movieDialog) {
    closeMovieDetails();
  }
});

movieDialog.addEventListener("close", function () {
  movieDetailsRequestId++;
  movieTrailer.removeAttribute("src");
});

/* =========================================
   SEARCH (single flow for both inputs)
   - typing never scrolls the page
   - page scrolls to results at most ONCE per search session,
     and only if the user is still up on Home
   - old results stay on screen until new ones arrive
========================================= */

function scrollToResultsOnce() {
  if (hasSearchScrolled) {
    return;
  }

  hasSearchScrolled = true;

  const top = moviesSection.getBoundingClientRect().top;

  // Already looking at Discover -> do not move the page at all
  if (top < window.innerHeight * 0.5) {
    return;
  }

  moviesSection.scrollIntoView({ behavior: "instant", block: "start" });
}

function handleSearch(rawValue, source, immediate = false) {
  // keep both inputs in sync without firing fake events
  if (source !== "main") {
    searchInput.value = rawValue;
  }

  if (source !== "navbar") {
    navbarSearchInput.value = rawValue;
  }

  const query = rawValue.trim();

  clearTimeout(searchTimer);

  if (currentView !== "discover") {
    enterDiscoverView();
  }

  if (query === "") {
    hasSearchScrolled = false;
    currentQuery = "";
    isLoadingMore = false;
    moviesHeading.textContent = "Trending Movies";
    updateLoadMoreButton();
    loadTrendingMovies();
    return;
  }

  const currentRequestId = ++searchRequestId;
  isLoadingMore = false;
  loadMoreButton.hidden = true;

  currentQuery = query;
  moviesHeading.textContent = "Search Results";
  showStatus("Searching for movies...", "loading");

  if (source === "navbar") {
    scrollToResultsOnce();
  }

  searchTimer = setTimeout(
    function () {
      performMovieSearch(query, currentRequestId);
    },
    immediate ? 0 : 500,
  );
}

searchInput.addEventListener("input", function () {
  handleSearch(searchInput.value, "main");
});

navbarSearchInput.addEventListener("input", function () {
  handleSearch(navbarSearchInput.value, "navbar");
});

navbarSearchInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    handleSearch(navbarSearchInput.value, "navbar", true);
  }
});

themeToggle.addEventListener("click", function () {
  const currentTheme = document.documentElement.dataset.theme || "dark";
  applyTheme(currentTheme === "dark" ? "light" : "dark");
});

loadMoreButton.addEventListener("click", loadMoreMovies);

initializeTheme();

loadTrendingMovies().then(() => {
  loadHomepageRows();
});
