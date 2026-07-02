// Lógica de negocio de películas: combina el catálogo estático con las reseñas guardadas.
import { movies } from "../data/movies.js";
import { getReviewsByMovie } from "./reviewService.js";

export function getAllMovies() {
  return movies;
}

export function getMovieById(id) {
  return movies.find((movie) => movie.id === id) ?? null;
}

// Promedio entre la puntuación base y las reseñas de usuarios, redondeado a un decimal.
export function getAverageRating(movieId) {
  const movie = getMovieById(movieId);
  const reviews = getReviewsByMovie(movieId);

  const ratings = [movie?.baseRating, ...reviews.map((r) => r.rating)].filter(
    (value) => typeof value === "number"
  );

  if (!ratings.length) return 0;

  const sum = ratings.reduce((total, value) => total + value, 0);
  return Math.round((sum / ratings.length) * 10) / 10;
}

export function getReviewCount(movieId) {
  return getReviewsByMovie(movieId).length;
}
