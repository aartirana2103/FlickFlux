const WATCHLIST_HASH = "#/watchlist";
const DEFAULT_TITLE = document.title;

function getTitle({ view, query }) {
  if (view === "watchlist") {
    return "My Watchlist | FlickFlux";
  }

  return query ? `Search: ${query} | FlickFlux` : DEFAULT_TITLE;
}

export function readRoute() {
  const view = location.hash === WATCHLIST_HASH ? "watchlist" : "discover";

  const query =
    view === "discover"
      ? (new URLSearchParams(location.search).get("q") || "").trim()
      : "";

  return { view, query };
}

export function buildUrl({ view, query }) {
  if (view === "watchlist") {
    return location.pathname + WATCHLIST_HASH;
  }

  const search = query ? "?" + new URLSearchParams({ q: query }) : "";

  return location.pathname + search;
}

export function isSameRoute(routeA, routeB) {
  return routeA.view === routeB.view && routeA.query === routeB.query;
}

export function updateUrl(route) {
  document.title = getTitle(route);

  const url = buildUrl(route);
  const currentUrl = location.pathname + location.search + location.hash;

  if (url === currentUrl) {
    return;
  }

  const viewChanged = readRoute().view !== route.view;

  // Keep view changes in browser history, but replace entries for search updates.
  if (viewChanged) {
    history.pushState(null, "", url);
  } else {
    history.replaceState(null, "", url);
  }
}
