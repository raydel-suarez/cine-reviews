import { createEl, stringToHue } from "../utils/dom.js";
import { renderStaticStars } from "./StarRating.js";
import { renderReviewForm } from "./ReviewForm.js";
import { renderReviewList } from "./ReviewList.js";
import { getMovieById, getAverageRating, getReviewCount } from "../services/movieService.js";

export function renderMovieDetail(container, movieId) {
  const movie = getMovieById(movieId);

  if (!movie) {
    container.replaceChildren(
      createEl("section", {
        classes: ["view", "view--not-found"],
        children: [
          createEl("h1", { text: "Película no encontrada" }),
          createEl("a", { attrs: { href: "#/" }, text: "← Volver al listado" }),
        ],
      })
    );
    return;
  }

  const rerender = () => renderMovieDetail(container, movieId);

  const hue = stringToHue(movie.title);
  const rating = getAverageRating(movie.id);
  const reviewCount = getReviewCount(movie.id);

  const poster = createEl("div", {
    classes: ["movie-detail__poster"],
    attrs: {
      style: `background: linear-gradient(160deg, hsl(${hue}, 65%, 45%), hsl(${(hue + 40) % 360}, 65%, 30%));`,
    },
    html: `<span class="movie-detail__poster-icon">🎬</span>`,
  });

  const info = createEl("div", {
    classes: ["movie-detail__info"],
    children: [
      createEl("h1", { classes: ["movie-detail__title"], text: movie.title }),
      createEl("p", {
        classes: ["movie-detail__meta"],
        text: `${movie.year} · ${movie.genre} · Dirigida por ${movie.director}`,
      }),
      createEl("div", {
        classes: ["movie-detail__rating"],
        children: [
          renderStaticStars(rating),
          createEl("span", {
            text: `${rating} de 5 (${reviewCount} reseña${reviewCount === 1 ? "" : "s"})`,
          }),
        ],
      }),
      createEl("p", { classes: ["movie-detail__synopsis"], text: movie.synopsis }),
    ],
  });

  const view = createEl("section", {
    classes: ["view", "view--detail"],
    children: [
      createEl("a", { classes: ["back-link"], attrs: { href: "#/" }, text: "← Volver al listado" }),
      createEl("div", { classes: ["movie-detail__header"], children: [poster, info] }),
      renderReviewForm(movie.id, rerender),
      createEl("h2", { classes: ["review-list__title"], text: "Reseñas" }),
      renderReviewList(movie.id),
    ],
  });

  container.replaceChildren(view);
}
