import { createEl } from "../utils/dom.js";
import { renderStaticStars } from "./StarRating.js";
import { getReviewsByMovie } from "../services/reviewService.js";

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function renderReviewList(movieId) {
  const reviews = getReviewsByMovie(movieId);

  if (!reviews.length) {
    return createEl("p", {
      classes: ["review-list__empty"],
      text: "Todavía no hay reseñas de usuarios. ¡Sé el primero en opinar!",
    });
  }

  const items = reviews.map((review) =>
    createEl("li", {
      classes: ["review-item"],
      children: [
        renderStaticStars(review.rating),
        createEl("p", { classes: ["review-item__comment"], text: review.comment }),
        createEl("span", {
          classes: ["review-item__date"],
          text: formatDate(review.createdAt),
        }),
      ],
    })
  );

  return createEl("ul", { classes: ["review-list"], children: items });
}
