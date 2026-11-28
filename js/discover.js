import { getTrendingMovies, getMovieGenres, searchMovies } from "./api.js";
import { updateUrl } from "./router.js";
import {
  movieGrid,
  loadMoreButton,
  scrollSentinel,
  searchInput,
  navbarSearchInput,
  searchContainer,
  filterControls,
  genreFilter,
  sortSelect,
  statusMessage,
  moviesHeading,
  moviesSection,
  homeLink,
  discoverLink,
  watchlistLink,
} from "./dom.js";
import { state } from "./state.js";
import { formatMovies } from "./formatters.js";
import { toggleWatchlist } from "./watchlist.js";
import { getWatchlist } from "./storage.js";
import { displayMovies } from "./ui.js";

function showStatus(message, type = "") {
  statusMessage.className = type;
  statusMessage.textContent = message;
}

export function updateActiveNav(activeLink) {
  [homeLink, discoverLink, watchlistLink].forEach(function (link) {
    link.classList.remove("active");
    link.removeAttribute("aria-current");
  });

  activeLink.classList.add("active");
  activeLink.setAttribute("aria-current", "page");
}

function hasMorePages() {
  return state.currentPage < state.totalPages && state.currentPage < 500;
}

function updateLoadMoreButton() {
  const shouldShowButton =
    state.currentView === "discover" &&
    state.allMovies.length > 0 &&
    hasMorePages();

  loadMoreButton.hidden = !shouldShowButton;
  loadMoreButton.disabled = state.isLoadingMore;
  loadMoreButton.textContent = state.isLoadingMore
    ? "Loading..."
    : "Load More Movies";
}

function populateGenreFilter(genres) {
  const previouslySelectedGenre = genreFilter.value;
  state.availableGenres = genres;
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

  // Keep the current selection if it still exists in the updated genre list.
  const genreStillExists = Array.from(genreFilter.options).some(
    function (option) {
      return option.value === previouslySelectedGenre;
    },
  );

  genreFilter.value = genreStillExists ? previouslySelectedGenre : "all";
}

export async function ensureGenres() {
  if (state.availableGenres.length > 0) {
    return;
  }

  try {
    populateGenreFilter(await getMovieGenres());
  } catch (error) {
    console.error("Failed to load genres:", error.message);
  }
}

function applyMovieControls() {
  const selectedGenre = genreFilter.value;
  const selectedSort = sortSelect.value;

  let filteredMovies = state.allMovies;

  if (selectedGenre !== "all") {
    const genreId = Number(selectedGenre);

    filteredMovies = filteredMovies.filter(function (movie) {
      return movie.genreIds.includes(genreId);
    });
  }

  // Sort a copy so the original movie list remains unchanged.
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

  state.currentMovies = sortedMovies;
  displayMovies(state.currentMovies, movieGrid);

  if (state.currentMovies.length === 0) {
    if (state.allMovies.length > 0 && hasMorePages()) {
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

function abortSearch() {
  if (state.searchController) {
    state.searchController.abort();
    state.searchController = null;
  }
}

export function showWatchlist() {
  clearTimeout(state.searchTimer);
  abortSearch();
  state.searchRequestId++;
  state.currentView = "watchlist";
  updateUrl({ view: "watchlist", query: "" });

  state.currentQuery = "";
  searchInput.value = "";
  navbarSearchInput.value = "";
  state.hasSearchScrolled = false;
  updateActiveNav(watchlistLink);
  moviesHeading.textContent = "My Watchlist";
  searchContainer.hidden = true;
  filterControls.hidden = true;
  loadMoreButton.hidden = true;
  state.isLoadingMore = false;

  state.allMovies = getWatchlist();
  state.currentMovies = state.allMovies;
  displayMovies(state.currentMovies, movieGrid);

  if (state.currentMovies.length === 0) {
    showStatus("Your watchlist is empty. Start adding movies!", "empty");
  } else {
    showStatus("");
  }
}

function enterDiscoverView() {
  clearTimeout(state.searchTimer);

  if (state.currentView === "watchlist") {
    state.allMovies = [];
    state.currentMovies = [];
    displayMovies(state.currentMovies, movieGrid);
  }

  state.currentView = "discover";
  updateActiveNav(discoverLink);
  moviesHeading.textContent = "Trending Movies";
  searchContainer.hidden = false;
  filterControls.hidden = false;
}

export function showDiscover() {
  enterDiscoverView();

  searchInput.value = "";
  navbarSearchInput.value = "";

  genreFilter.value = "all";
  sortSelect.value = "default";

  state.hasSearchScrolled = false;

  updateUrl({ view: "discover", query: "" });
  loadTrendingMovies();
}

export async function loadTrendingMovies() {
  abortSearch();
  const currentRequestId = ++state.searchRequestId;
  state.currentQuery = "";
  state.currentPage = 0;
  state.totalPages = 1;
  state.isLoadingMore = false;
  state.allMovies = [];
  state.currentMovies = [];
  updateLoadMoreButton();
  showStatus("Loading trending movies...", "loading");

  try {
    const moviePage = await getTrendingMovies(1);

    if (currentRequestId !== state.searchRequestId) {
      return;
    }

    const genres = await getMovieGenres();

    if (currentRequestId !== state.searchRequestId) {
      return;
    }

    populateGenreFilter(genres);
    state.allMovies = formatMovies(moviePage.results, genres);
    state.currentPage = moviePage.page;
    state.totalPages = Math.min(moviePage.totalPages, 500);
    applyMovieControls();
  } catch (error) {
    if (currentRequestId === state.searchRequestId) {
      showStatus("Something went wrong. Please try again.", "error");
      console.error(error.message);
    }
  }
}

async function performMovieSearch(query, currentRequestId) {
  showStatus("Searching for movies...", "loading");

  const controller = new AbortController();
  state.searchController = controller;

  try {
    const moviePage = await searchMovies(query, 1, {
      signal: controller.signal,
    });

    if (currentRequestId !== state.searchRequestId) {
      return;
    }

    const genres =
      state.availableGenres.length > 0
        ? state.availableGenres
        : await getMovieGenres();

    if (currentRequestId !== state.searchRequestId) {
      return;
    }

    populateGenreFilter(genres);
    state.allMovies = formatMovies(moviePage.results, genres);
    state.currentPage = moviePage.page;
    state.totalPages = Math.min(moviePage.totalPages, 500);
    applyMovieControls();

    if (state.allMovies.length === 0) {
      showStatus(`No movies found for "${query}".`, "empty");
    }
  } catch (error) {
    if (error.name === "AbortError") {
      return;
    }

    if (currentRequestId === state.searchRequestId) {
      showStatus("Something went wrong. Please try again.", "error");
      console.error(error.message);
    }
  }
}

let infiniteScrollObserver;
function canLoadMore() {
  return !loadMoreButton.hidden && !state.isLoadingMore;
}

function initInfiniteScroll() {
  if (!("IntersectionObserver" in window)) {
    return;
  }

  // Load another page when the user scrolls close to the results' end.
  infiniteScrollObserver = new IntersectionObserver(
    function (entries) {
      if (entries[0].isIntersecting && canLoadMore()) {
        loadMoreMovies();
      }
    },
    { rootMargin: "400px 0px" },
  );

  infiniteScrollObserver.observe(scrollSentinel);
}

function checkSentinelAgain() {
  if (!infiniteScrollObserver || genreFilter.value !== "all") {
    return;
  }

  infiniteScrollObserver.unobserve(scrollSentinel);
  infiniteScrollObserver.observe(scrollSentinel);
}

async function loadMoreMovies() {
  if (
    state.isLoadingMore ||
    state.currentView !== "discover" ||
    state.currentPage >= state.totalPages ||
    state.currentPage >= 500
  ) {
    return;
  }

  const currentRequestId = state.searchRequestId;
  const nextPage = state.currentPage + 1;
  state.isLoadingMore = true;
  updateLoadMoreButton();
  showStatus("Loading more movies...", "loading");

  try {
    const moviePage = state.currentQuery
      ? await searchMovies(state.currentQuery, nextPage)
      : await getTrendingMovies(nextPage);

    if (currentRequestId !== state.searchRequestId) {
      return;
    }

    // TMDB pages can contain IDs already loaded, so skip duplicates before appending.
    const existingMovieIds = new Set(
      state.allMovies.map(function (movie) {
        return movie.id;
      }),
    );

    const newMovies = formatMovies(
      moviePage.results,
      state.availableGenres,
    ).filter(function (movie) {
      if (existingMovieIds.has(movie.id)) {
        return false;
      }

      existingMovieIds.add(movie.id);
      return true;
    });

    state.allMovies = state.allMovies.concat(newMovies);
    state.currentPage = moviePage.page;
    state.totalPages = Math.min(moviePage.totalPages, 500);
    applyMovieControls();

    if (newMovies.length === 0 && state.currentPage < state.totalPages) {
      showStatus(
        "No new movies on this page. You can try loading more.",
        "empty",
      );
    }
    checkSentinelAgain();
  } catch (error) {
    if (currentRequestId === state.searchRequestId) {
      showStatus("Unable to load more movies. Please try again.", "error");
      console.error("Failed to load more movies:", error.message);
    }
  } finally {
    if (currentRequestId === state.searchRequestId) {
      state.isLoadingMore = false;
      updateLoadMoreButton();
    }
  }
}

function scrollToResultsOnce() {
  if (state.hasSearchScrolled) {
    return;
  }

  state.hasSearchScrolled = true;

  const top = moviesSection.getBoundingClientRect().top;

  if (top < window.innerHeight * 0.5) {
    return;
  }

  moviesSection.scrollIntoView({ behavior: "instant", block: "start" });
}

export function handleSearch(rawValue, source, immediate = false) {
  if (source !== "main") {
    searchInput.value = rawValue;
  }

  if (source !== "navbar") {
    navbarSearchInput.value = rawValue;
  }

  const query = rawValue.trim();

  clearTimeout(state.searchTimer);
  abortSearch();

  if (state.currentView !== "discover") {
    enterDiscoverView();
  }

  if (query === "") {
    state.hasSearchScrolled = false;
    state.currentQuery = "";
    state.isLoadingMore = false;
    moviesHeading.textContent = "Trending Movies";
    updateLoadMoreButton();
    updateUrl({ view: "discover", query: "" });
    loadTrendingMovies();
    return;
  }

  const currentRequestId = ++state.searchRequestId;
  state.isLoadingMore = false;
  loadMoreButton.hidden = true;

  state.currentQuery = query;
  moviesHeading.textContent = "Search Results";
  showStatus("Searching for movies...", "loading");

  if (source === "navbar") {
    scrollToResultsOnce();
  }

  // Wait briefly after typing stops to avoid sending a request for every keystroke.
  state.searchTimer = setTimeout(
    function () {
      updateUrl({ view: "discover", query });
      performMovieSearch(query, currentRequestId);
    },
    immediate ? 0 : 500,
  );
}

export function initDiscover(onOpenDetails) {
  movieGrid.addEventListener("click", function (event) {
    const detailsButton = event.target.closest(".details-button");

    if (detailsButton && movieGrid.contains(detailsButton)) {
      onOpenDetails(detailsButton.dataset.movieId);
      return;
    }

    const watchlistButton = event.target.closest(".watchlist-button");

    if (!watchlistButton || !movieGrid.contains(watchlistButton)) {
      return;
    }

    const movieId = Number(watchlistButton.dataset.movieId);

    const movie = state.currentMovies.find(function (currentMovie) {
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

    if (state.currentView === "watchlist") {
      showWatchlist();
    } else {
      displayMovies(state.currentMovies, movieGrid);

      showStatus(
        result.wasSaved
          ? "Movie removed from watchlist."
          : "Movie added to watchlist.",
        "success",
      );
    }
  });

  genreFilter.addEventListener("change", function () {
    if (state.currentView === "discover") {
      applyMovieControls();
    }
  });

  sortSelect.addEventListener("change", function () {
    if (state.currentView === "discover") {
      applyMovieControls();
    }
  });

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

  loadMoreButton.addEventListener("click", loadMoreMovies);
  initInfiniteScroll();
}
