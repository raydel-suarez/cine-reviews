import { createEl, stringToHue } from "../utils/dom.js";
import { renderStaticStars } from "./StarRating.js";
import { getAverageRating, getReviewCount } from "../services/movieService.js";

export function renderMovieCard(movie) {
  const hue = stringToHue(movie.title);
  const rating = getAverageRating(movie.id);
  const reviewCount = getReviewCount(movie.id);

  const poster = createEl("div", {
    classes: ["movie-card__poster"],
    attrs: {
      style: `background: linear-gradient(160deg, hsl(${hue}, 65%, 45%), hsl(${(hue + 40) % 360}, 65%, 30%));`,
    },
    html: `<span class="movie-card__poster-icon">🎬</span>`,
  });

  const card = createEl("a", {
    classes: ["movie-card"],
    attrs: { href: `#/movie/${movie.id}` },
    children: [
      poster,
      createEl("div", {
        classes: ["movie-card__body"],
        children: [
          createEl("h3", { classes: ["movie-card__title"], text: movie.title }),
          createEl("p", {
            classes: ["movie-card__meta"],
            text: `${movie.year} · ${movie.genre}`,
          }),
          createEl("div", {
            classes: ["movie-card__rating"],
            children: [
              renderStaticStars(rating),
              createEl("span", {
                classes: ["movie-card__review-count"],
                text: `${rating} (${reviewCount} reseña${reviewCount === 1 ? "" : "s"})`,
              }),
            ],
          }),
        ],
      }),
    ],
  });

  return card;
}
