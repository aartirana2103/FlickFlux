
const WATCHLIST_KEY = "flickflux-watchlist";


export function getWatchlist() {
    try {
        const watchlist = localStorage.getItem(WATCHLIST_KEY);

        if (!watchlist) {
            return [];
        }

        const parsedWatchlist = JSON.parse(watchlist);

        return Array.isArray(parsedWatchlist) ? parsedWatchlist : [];

    } catch (error) {
        console.error("Failed to read watchlist:", error.message);
        return [];
    }
}


export function addToWatchlist(movie) {
    const watchlist = getWatchlist();

    const movieExists = watchlist.some(function (savedMovie) {
        return savedMovie.id === movie.id;
    });

    if (movieExists) {
        return false;
    }

    watchlist.push(movie);

    try {
        localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist));
        return true;

    } catch (error) {
        console.error("Failed to save movie:", error.message);
        return false;
    }
}


export function removeFromWatchlist(movieId) {
    const watchlist = getWatchlist();

    const updatedWatchlist = watchlist.filter(function (movie) {
        return movie.id !== Number(movieId);
    });

    try {
        localStorage.setItem(WATCHLIST_KEY, JSON.stringify(updatedWatchlist));
        return true;

    } catch (error) {
        console.error("Failed to remove movie:", error.message);
        return false;
    }
}