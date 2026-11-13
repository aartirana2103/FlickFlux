import { API_READ_ACCESS_TOKEN } from "./config.js";

const BASE_URL = "https://api.themoviedb.org/3";

async function makeApiRequest(url, errorMessage) {
    const response = await fetch(url, {
        method: "GET",
        headers: {
            accept: "application/json",
            Authorization: `Bearer ${API_READ_ACCESS_TOKEN}`
        }
    });

    if (!response.ok) {
        throw new Error(`${errorMessage}: ${response.status}`);
    }

    return response.json();
}

export async function getTrendingMovies(page = 1, timeWindow = "day") {
    const params = new URLSearchParams({
        page: String(page)
    });

    const data = await makeApiRequest(
        `${BASE_URL}/trending/movie/${timeWindow}?${params}`,
        "TMDB trending request failed"
    );

    return {
        results: data.results,
        page: data.page,
        totalPages: data.total_pages
    };
}

export async function getTopRatedMovies(page = 1) {
    const params = new URLSearchParams({
        page: String(page)
    });

    const data = await makeApiRequest(
        `${BASE_URL}/movie/top_rated?${params}`,
        "Top rated movies request failed"
    );

    return data.results;
}

export async function getPopularMovies(page = 1) {
    const params = new URLSearchParams({
        page: String(page)
    });

    const data = await makeApiRequest(
        `${BASE_URL}/movie/popular?${params}`,
        "Popular movies request failed"
    );

    return data.results;
}

export async function getUpcomingMovies(page = 1) {
    const params = new URLSearchParams({
        page: String(page)
    });

    const data = await makeApiRequest(
        `${BASE_URL}/movie/upcoming?${params}`,
        "Upcoming movies request failed"
    );

    return data.results;
}

export async function getMovieGenres() {
    const data = await makeApiRequest(
        `${BASE_URL}/genre/movie/list`,
        "Genre request failed"
    );

    return data.genres;
}

export async function searchMovies(query, page = 1) {
    const params = new URLSearchParams({
        query: query,
        include_adult: "false",
        page: String(page)
    });

    const data = await makeApiRequest(
        `${BASE_URL}/search/movie?${params}`,
        "Search request failed"
    );

    return {
        results: data.results,
        page: data.page,
        totalPages: data.total_pages
    };
}

export async function getMovieDetails(movieId) {
    const data = await makeApiRequest(
        `${BASE_URL}/movie/${movieId}`,
        "Failed to fetch movie details"
    );

    return data;
}



export async function getSimilarMovies(movieId) {
    const url = `${BASE_URL}/movie/${movieId}/similar`;

    const response = await fetch(url, {
        method: "GET",
        headers: {
            accept: "application/json",
            Authorization: `Bearer ${API_READ_ACCESS_TOKEN}`
        }
    });

    if (!response.ok) {
        throw new Error(`Similar movies request failed: ${response.status}`);
    }

    const data = await response.json();
    return data.results;
}


export async function getMovieVideos(movieId) {
    const url = `${BASE_URL}/movie/${movieId}/videos`;

    const response = await fetch(url, {
        method: "GET",
        headers: {
            accept: "application/json",
            Authorization: `Bearer ${API_READ_ACCESS_TOKEN}`
        }
    });

    if (!response.ok) {
        throw new Error(`Movie videos request failed: ${response.status}`);
    }

    const data = await response.json();

    return data.results;
}


export async function getMovieCredits(movieId) {
    const url = `${BASE_URL}/movie/${movieId}/credits`;

    const response = await fetch(url, {
        method: "GET",
        headers: {
            accept: "application/json",
            Authorization: `Bearer ${API_READ_ACCESS_TOKEN}`
        }
    });

    if (!response.ok) {
        throw new Error(`Movie credits request failed: ${response.status}`);
    }

    const data = await response.json();

    return data;
}

export async function getMovieReviews(movieId) {
    const url = `${BASE_URL}/movie/${movieId}/reviews`;

    const response = await fetch(url, {
        method: "GET",
        headers: {
            accept: "application/json",
            Authorization: `Bearer ${API_READ_ACCESS_TOKEN}`
        }
    });

    if (!response.ok) {
        throw new Error(`Movie reviews request failed: ${response.status}`);
    }

    const data = await response.json();

    return data.results;
}