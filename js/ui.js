import { getWatchlist } from "./storage.js";

function formatRating(rating) {
  return (Number(rating) || 0).toFixed(1);
}

export function createMovieCard(movie, savedMovieIds) {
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
  rating.textContent = "⭐ " + formatRating(movie.rating);

  const genre = document.createElement("p");
  genre.textContent = movie.genre;

  const detailsButton = document.createElement("button");
  detailsButton.classList.add("details-button");
  detailsButton.textContent = "View Details";
  detailsButton.dataset.movieId = movie.id;

  const watchlistButton = document.createElement("button");
  watchlistButton.classList.add("watchlist-button");
  watchlistButton.dataset.movieId = movie.id;

  const isAlreadySaved = savedMovieIds.has(movie.id);

  watchlistButton.textContent = isAlreadySaved
    ? "Remove from Watchlist"
    : "Add to Watchlist";

  movieInfo.append(title, year, rating, genre, detailsButton, watchlistButton);

  movieCard.append(poster, movieInfo);

  return movieCard;
}

export function displayMovies(movies, movieGrid) {
  movieGrid.replaceChildren();

  const savedMovieIds = new Set(
    getWatchlist().map(function (savedMovie) {
      return savedMovie.id;
    }),
  );

  movies.forEach(function (movie) {
    const movieCard = createMovieCard(movie, savedMovieIds);
    movieGrid.appendChild(movieCard);
  });
}

export function displaySimilarMovies(movies, similarMoviesGrid) {
  similarMoviesGrid.replaceChildren();

  const savedMovies = getWatchlist();

  movies.forEach(function (movie) {
    const movieCard = document.createElement("article");
    movieCard.classList.add("similar-movie-card");
    movieCard.dataset.movieId = movie.id;

    const poster = document.createElement("img");
    poster.classList.add("similar-movie-poster");
    poster.src = movie.poster;
    poster.alt = movie.title + " poster";
    poster.loading = "lazy";

    const title = document.createElement("h4");
    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.classList.add("card-open-button");
    openButton.textContent = movie.title;
    title.appendChild(openButton);

    const isAlreadySaved = savedMovies.some(function (savedMovie) {
      return savedMovie.id === movie.id;
    });

    const watchlistButton = document.createElement("button");
    watchlistButton.classList.add("similar-watchlist-button");
    watchlistButton.dataset.movieId = movie.id;
    watchlistButton.textContent = isAlreadySaved
      ? "Remove from Watchlist"
      : "Add to Watchlist";

    movieCard.append(poster, title, watchlistButton);
    similarMoviesGrid.appendChild(movieCard);
  });
}

export function displayCast(cast, castGrid) {
  castGrid.replaceChildren();

  const topCast = cast.slice(0, 12);

  topCast.forEach(function (actor) {
    const castCard = document.createElement("article");
    castCard.classList.add("cast-card");

    const profile = document.createElement("img");
    profile.classList.add("cast-profile");

    profile.src = actor.profile_path
      ? `https://image.tmdb.org/t/p/w300${actor.profile_path}`
      : "https://placehold.co/300x450?text=No+Image";

    profile.alt = actor.name + " profile";
    profile.loading = "lazy";

    const castInfo = document.createElement("div");
    castInfo.classList.add("cast-info");

    const actorName = document.createElement("h4");
    actorName.classList.add("cast-name");
    actorName.textContent = actor.name;

    const characterName = document.createElement("p");
    characterName.classList.add("cast-character");
    characterName.textContent = actor.character || "Unknown character";

    castInfo.append(actorName, characterName);
    castCard.append(profile, castInfo);

    castGrid.appendChild(castCard);
  });
}

export function displayReviews(reviews, reviewsContainer) {
  reviewsContainer.replaceChildren();

  const topReviews = reviews.slice(0, 5);

  if (topReviews.length === 0) {
    reviewsContainer.textContent = "No reviews available for this movie.";
    return;
  }

  topReviews.forEach(function (review) {
    const reviewCard = document.createElement("article");
    reviewCard.classList.add("review-card");

    // Reviewer name and rating
    const reviewHeader = document.createElement("div");
    reviewHeader.classList.add("review-header");

    const author = document.createElement("h4");
    author.classList.add("review-author");
    author.textContent = review.author || "Anonymous";

    const rating = document.createElement("span");
    rating.classList.add("review-rating");

    const reviewerRating = review.author_details.rating;

    rating.textContent =
      reviewerRating !== null && reviewerRating !== undefined
        ? `★ ${reviewerRating}/10`
        : "Not rated";

    reviewHeader.append(author, rating);

    // Review date
    const reviewDate = document.createElement("p");
    reviewDate.classList.add("review-date");

    reviewDate.textContent = review.created_at
      ? new Date(review.created_at).toLocaleDateString()
      : "Date unavailable";

    // Review content
    const reviewContent = document.createElement("p");
    reviewContent.classList.add("review-content");
    reviewContent.textContent = review.content || "No review content.";

    // Read More button
    const readMoreButton = document.createElement("button");
    readMoreButton.classList.add("review-read-more");
    readMoreButton.type = "button";
    readMoreButton.textContent = "Read More";
    readMoreButton.hidden = review.content.length <= 300;

    readMoreButton.addEventListener("click", function () {
      const isExpanded = reviewContent.dataset.expanded === "true";

      if (isExpanded) {
        reviewContent.textContent = review.content.slice(0, 300) + "...";

        reviewContent.dataset.expanded = "false";
        readMoreButton.textContent = "Read More";
      } else {
        reviewContent.textContent = review.content;

        reviewContent.dataset.expanded = "true";
        readMoreButton.textContent = "Show Less";
      }
    });

    // Original review link
    const reviewLink = document.createElement("a");
    reviewLink.classList.add("review-link");
    reviewLink.href = review.url;
    reviewLink.target = "_blank";
    reviewLink.rel = "noopener noreferrer";
    reviewLink.textContent = "Read Original Review ↗";

    // Show only the first 300 characters initially
    if (review.content.length > 300) {
      reviewContent.textContent = review.content.slice(0, 300) + "...";
    }

    const reviewActions = document.createElement("div");
    reviewActions.classList.add("review-actions");

    reviewActions.append(readMoreButton, reviewLink);

    reviewCard.append(reviewHeader, reviewDate, reviewContent, reviewActions);

    reviewsContainer.appendChild(reviewCard);
  });
}

export function displayStreamingMovies(movies, container) {
  container.replaceChildren();

  const savedMovies = getWatchlist();

  movies.forEach(function (movie) {
    const movieCard = document.createElement("article");
    movieCard.classList.add("streaming-movie-card");
    movieCard.dataset.movieId = movie.id;

    const poster = document.createElement("img");
    poster.src = movie.poster;
    poster.alt = movie.title + " poster";
    poster.classList.add("streaming-movie-poster");
    poster.loading = "lazy";

    const movieInfo = document.createElement("div");
    movieInfo.classList.add("streaming-movie-info");

    const title = document.createElement("h3");
    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.classList.add("card-open-button");
    openButton.textContent = movie.title;
    title.appendChild(openButton);

    const rating = document.createElement("span");
    rating.textContent = "⭐ " + formatRating(movie.rating);

    const isAlreadySaved = savedMovies.some(function (savedMovie) {
      return savedMovie.id === movie.id;
    });

    const watchlistButton = document.createElement("button");
    watchlistButton.type = "button";
    watchlistButton.classList.add("streaming-watchlist-button");
    watchlistButton.dataset.movieId = movie.id;

    watchlistButton.textContent = isAlreadySaved
      ? "Remove from Watchlist"
      : "Add to Watchlist";

    movieInfo.append(title, rating, watchlistButton);
    movieCard.append(poster, movieInfo);

    container.appendChild(movieCard);
  });
}
