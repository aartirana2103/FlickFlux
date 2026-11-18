// FlickFlux entry point: sets up every part of the app and starts the first data load.

import {
  exploreButton,
  homeLink,
  discoverLink,
  watchlistLink,
  moviesSection,
} from "./dom.js";
import { state } from "./state.js";
import { initTheme } from "./theme.js";
import { initHero } from "./hero.js";
import { initDialog, openMovieDetails } from "./dialog.js";
import { initRows, loadHomepageRows } from "./rows.js";
import {
  initDiscover,
  showDiscover,
  showWatchlist,
  updateActiveNav,
  loadTrendingMovies,
} from "./discover.js";

// ---- set up each part of the app ----
initTheme();
initHero(openMovieDetails);
initRows(openMovieDetails);
initDiscover(openMovieDetails);

// When a watchlist button inside the dialog changes the list,
// the Watchlist page behind it must refresh too.
initDialog(function () {
  if (state.currentView === "watchlist") {
    showWatchlist();
  }
});

// ---- navigation ----
exploreButton.addEventListener("click", function () {
  showDiscover();
  moviesSection.scrollIntoView({ behavior: "smooth" });
});

homeLink.addEventListener("click", function (event) {
  event.preventDefault();

  state.hasSearchScrolled = false;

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

// ---- start ----
loadTrendingMovies().then(() => {
  loadHomepageRows();
});
