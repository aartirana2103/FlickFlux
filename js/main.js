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
import { readRoute, isSameRoute } from "./router.js";
import {
  initDiscover,
  showDiscover,
  showWatchlist,
  updateActiveNav,
  loadTrendingMovies,
  handleSearch,
  ensureGenres,
} from "./discover.js";

// Initialize the app features and connect shared event handlers.
initTheme();
initHero(openMovieDetails);
initRows(openMovieDetails);
initDiscover(openMovieDetails);

initDialog(function () {
  if (state.currentView === "watchlist") {
    showWatchlist();
  }
});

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

// ---- URL routing ----

function openRoute(route, initial = false) {
  if (route.view === "watchlist") {
    showWatchlist();
  } else if (route.query) {
    updateActiveNav(discoverLink);
    handleSearch(route.query, "url", true);
  } else if (initial) {
    loadTrendingMovies();
  } else {
    showDiscover();
  }
}

window.addEventListener("popstate", function () {
  const route = readRoute();
  const shownNow = { view: state.currentView, query: state.currentQuery };

  if (isSameRoute(route, shownNow)) {
    return;
  }
  openRoute(route);
});

const firstRoute = readRoute();
const startedOnDefaultRoute =
  firstRoute.view === "discover" && !firstRoute.query;

openRoute(firstRoute, true);

ensureGenres().then(function () {
  loadHomepageRows();

  if (!startedOnDefaultRoute) {
    moviesSection.scrollIntoView({ behavior: "instant" });
  }
});
