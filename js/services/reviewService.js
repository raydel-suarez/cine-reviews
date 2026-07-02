// Lógica de negocio para reseñas (CRUD sobre localStorage).
import { readJSON, writeJSON } from "./storageService.js";

const STORAGE_KEY = "cierre_movie_reviews";

function getAllReviews() {
  return readJSON(STORAGE_KEY, []);
}

function saveAllReviews(reviews) {
  writeJSON(STORAGE_KEY, reviews);
}

export function getReviewsByMovie(movieId) {
  return getAllReviews()
    .filter((review) => review.movieId === movieId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function addReview(movieId, { rating, comment }) {
  const review = {
    id: crypto.randomUUID(),
    movieId,
    rating,
    comment: comment.trim(),
    createdAt: Date.now(),
  };

  const reviews = getAllReviews();
  reviews.push(review);
  saveAllReviews(reviews);

  return review;
}
