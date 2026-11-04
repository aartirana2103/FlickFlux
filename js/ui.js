export function createMovieCard(movie) {

    const movieCard = document.createElement("article");

    movieCard.classList.add("movie-card");

    const poster = document.createElement("img");

    poster.classList.add("movie-poster");

    poster.src = movie.poster;

    poster.alt = movie.title + " poster";

    poster.loading = "lazy";

    const movieInfo = document.createElement("div");

    movieInfo.classList.add("movie-info");

    const title = document.createElement("h3");

    title.textContent = movie.title;

    const year = document.createElement("p");

    year.textContent = movie.year;

    const rating = document.createElement("p");

    rating.textContent = "⭐ " + movie.rating;

    const genre = document.createElement("p");

    genre.textContent = movie.genre;

    movieInfo.append(title, year, rating, genre);

    movieCard.append(poster, movieInfo);

    return movieCard;
}


export function displayMovies(movies, movieGrid) {

    movieGrid.replaceChildren();

    movies.forEach(function (movie) {

        const movieCard = createMovieCard(movie);

        movieGrid.appendChild(movieCard);

    });

}