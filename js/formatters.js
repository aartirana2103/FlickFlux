// Turns raw TMDB movie objects into the simpler objects the UI uses.
export function formatMovies(movies, genres) {
  return movies.map(function (movie) {
    const genreIds = movie.genre_ids || [];

    // Convert genre IDs from the movie response into readable genre names.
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
