console.log("Welcome to FlickFlux!");

const exploreButton = document.getElementById("explore-btn");
exploreButton.addEventListener("click", function () {
    console.log("Let's discover some movies!");
});

import { movies } from "./movies.js";
import { displayMovies } from "./ui.js";

const movieGrid = document.getElementById("movie-grid");
displayMovies(movies, movieGrid);