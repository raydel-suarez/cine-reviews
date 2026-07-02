import { createEl } from "../utils/dom.js";
import { renderInteractiveStars } from "./StarRating.js";
import { addReview } from "../services/reviewService.js";

export function renderReviewForm(movieId, onReviewAdded) {
  const errorEl = createEl("p", { classes: ["review-form__error"], text: "" });
  errorEl.hidden = true;

  const { element: starsEl, getRating } = renderInteractiveStars({
    onChange: () => {
      errorEl.hidden = true;
    },
  });

  const textarea = createEl("textarea", {
    classes: ["review-form__textarea"],
    attrs: {
      placeholder: "Escribe tu comentario sobre la película...",
      rows: "3",
      maxlength: "500",
    },
  });

  const form = createEl("form", {
    classes: ["review-form"],
    children: [
      createEl("h3", { classes: ["review-form__title"], text: "Deja tu reseña" }),
      starsEl,
      textarea,
      errorEl,
      createEl("button", {
        classes: ["review-form__submit"],
        attrs: { type: "submit" },
        text: "Publicar reseña",
      }),
    ],
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const rating = getRating();
    const comment = textarea.value.trim();

    if (rating === 0) {
      errorEl.textContent = "Selecciona una puntuación en estrellas.";
      errorEl.hidden = false;
      return;
    }

    if (!comment) {
      errorEl.textContent = "Escribe un comentario antes de publicar.";
      errorEl.hidden = false;
      return;
    }

    addReview(movieId, { rating, comment });
    form.reset();
    onReviewAdded();
  });

  return form;
}
