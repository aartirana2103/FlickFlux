console.log("Welcome to FlickFlux!");

const exploreButton = document.getElementById("explore-btn");
exploreButton.addEventListener("click", function () {
    console.log("Let's discover some movies!");
});

const movieGrid = document.getElementById("movie-grid");

const movies = [
    {
        id: 1,
        title: "Interstellar",
        year: 2014,
        rating: 8.7,
        genre: "Sci-Fi"
    },
    {
        id: 2,
        title: "Inception",
        year: 2010,
        rating: 8.8,
        genre: "Thriller"
    },
    {
        id: 3,
        title: "The Dark Knight",
        year: 2008,
        rating: 9.0,
        genre: "Action"
    }
];

function displayMovies() {
    movies.forEach(function (movie) {
        const movieCard = document.createElement("div");
        movieCard.classList.add("movie-card");
        movieCard.innerHTML = `
            <h3>${movie.title}</h3>
            <p>Year: ${movie.year}</p>
            <p>Rating: ${movie.rating}</p>
            <p>Genre: ${movie.genre}</p>
        `;
        movieGrid.appendChild(movieCard);
    });
}
displayMovies();

