import { createEl } from "../utils/dom.js";
import { getAllMovies } from "../services/movieService.js";
import { renderMovieCard } from "./MovieCard.js";

export function renderMovieList(container) {
  const movies = getAllMovies();

  const grid = createEl("div", {
    classes: ["movie-grid"],
    children: movies.map(renderMovieCard),
  });

  const view = createEl("section", {
    classes: ["view", "view--list"],
    children: [
      createEl("h1", { classes: ["view__title"], text: "Películas" }),
      createEl("p", {
        classes: ["view__subtitle"],
        text: "Elige una película para leer o dejar una reseña.",
      }),
      grid,
    ],
  });

  container.replaceChildren(view);
}
