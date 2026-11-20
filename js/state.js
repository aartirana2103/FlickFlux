// Shared, changeable data. Modules that import `state` read and write its properties.
// (An imported `let` variable is read-only for the importer, but properties of an object are not.)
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
