import {
  heroBackdrop,
  heroTitle,
  heroOverview,
  heroRating,
  heroYear,
  heroGenre,
  heroDetailsButton,
  heroPrevButton,
  heroNextButton,
  heroIndicators,
  heroCarousel,
} from "./dom.js";
import { state } from "./state.js";
import { formatMovies } from "./formatters.js";
import { renderRating } from "./icons.js";

let heroMovies = [];
let currentHeroIndex = 0;
let heroAutoPlayTimer;
let heroTransitionTimer;

function updateHeroMovie() {
  const movie = heroMovies[currentHeroIndex];

  if (!movie) {
    return;
  }

  displayHeroMovie(movie);

  const indicators = heroIndicators.querySelectorAll(".hero-indicator");

  indicators.forEach((indicator, index) => {
    indicator.classList.toggle("active", index === currentHeroIndex);
  });
}

function createHeroIndicators() {
  heroIndicators.innerHTML = "";

  heroMovies.slice(0, 10).forEach((movie, index) => {
    const indicator = document.createElement("button");

    indicator.className = "hero-indicator";
    indicator.setAttribute("aria-label", `Show featured movie ${index + 1}`);

    indicator.addEventListener("click", () => {
      currentHeroIndex = index;
      updateHeroMovie();
    });

    heroIndicators.appendChild(indicator);
  });

  updateHeroMovie();
}

function startHeroAutoPlay() {
  clearInterval(heroAutoPlayTimer);

  if (heroMovies.length <= 1) {
    return;
  }

  heroAutoPlayTimer = setInterval(() => {
    currentHeroIndex++;

    if (currentHeroIndex >= heroMovies.length) {
      currentHeroIndex = 0;
    }

    updateHeroMovie();
  }, 6000);
}

function displayHeroMovie(movie) {
  if (!movie) {
    return;
  }

  const heroContent = document.querySelector(".hero-content");

  // Cancel the previous transition if the user switches movies quickly.
  clearTimeout(heroTransitionTimer);

  heroBackdrop.classList.add("is-changing");
  heroContent.classList.add("is-changing");

  heroTransitionTimer = setTimeout(() => {
    const formattedMovie = formatMovies([movie], state.availableGenres)[0];

    heroTitle.textContent = formattedMovie.title;
    heroOverview.textContent = movie.overview || "No overview available.";

    renderRating(heroRating, formattedMovie.rating.toFixed(1));
    heroYear.textContent = formattedMovie.year;
    heroGenre.textContent = formattedMovie.genre;
    heroDetailsButton.hidden = false;

    if (movie.backdrop_path) {
      heroBackdrop.src = `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}`;

      heroBackdrop.alt = `${formattedMovie.title} backdrop`;
    } else {
      heroBackdrop.removeAttribute("src");
      heroBackdrop.alt = "";
    }

    requestAnimationFrame(() => {
      heroBackdrop.classList.remove("is-changing");
      heroContent.classList.remove("is-changing");
    });
  }, 450);
}

export function showHeroMovies(movies) {
  heroMovies = movies.slice(0, 10);
  currentHeroIndex = 0;

  createHeroIndicators();
  startHeroAutoPlay();
}

export function initHero(onOpenDetails) {
  heroDetailsButton.addEventListener("click", () => {
    const movie = heroMovies[currentHeroIndex];

    if (movie) {
      onOpenDetails(movie.id);
    }
  });

  heroPrevButton.addEventListener("click", () => {
    currentHeroIndex--;

    if (currentHeroIndex < 0) {
      currentHeroIndex = Math.min(heroMovies.length, 10) - 1;
    }

    updateHeroMovie();
  });

  heroNextButton.addEventListener("click", () => {
    currentHeroIndex++;

    if (currentHeroIndex >= Math.min(heroMovies.length, 10)) {
      currentHeroIndex = 0;
    }

    updateHeroMovie();
  });

  // Pause auto-play while the user is interacting with the carousel.
  heroCarousel.addEventListener("mouseenter", () => {
    clearInterval(heroAutoPlayTimer);
  });

  heroCarousel.addEventListener("mouseleave", () => {
    startHeroAutoPlay();
  });
}
