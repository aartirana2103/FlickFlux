// Shared application state used across modules.
export const state = {
  searchTimer: undefined,
  searchRequestId: 0,
  allMovies: [],
  currentMovies: [],
  currentView: "discover",
  availableGenres: [],
  currentQuery: "",
  currentPage: 0,
  totalPages: 1,
  isLoadingMore: false,
  hasSearchScrolled: false,
  searchController: null,
};
