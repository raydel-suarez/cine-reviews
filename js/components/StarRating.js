// Componente de puntuación por estrellas. Reutilizable en modo lectura e interactivo.
import { createEl } from "../utils/dom.js";

const MAX_STARS = 5;

// Modo lectura: solo muestra el valor (usado en tarjetas y detalle).
export function renderStaticStars(rating) {
  const wrapper = createEl("div", {
    classes: ["star-rating", "star-rating--static"],
    attrs: { role: "img", "aria-label": `Puntuación ${rating} de ${MAX_STARS} estrellas` },
  });

  for (let i = 1; i <= MAX_STARS; i++) {
    wrapper.appendChild(
      createEl("span", {
        classes: ["star", i <= Math.round(rating) ? "star--filled" : "star--empty"],
        text: "★",
      })
    );
  }

  return wrapper;
}

// Modo interactivo: permite elegir una puntuación, usado en el formulario de reseña.
export function renderInteractiveStars({ initialRating = 0, onChange }) {
  let currentRating = initialRating;
  const stars = [];

  const wrapper = createEl("div", {
    classes: ["star-rating", "star-rating--interactive"],
    attrs: { role: "radiogroup", "aria-label": "Selecciona una puntuación" },
  });

  function paint(rating) {
    stars.forEach((star, index) => {
      star.classList.toggle("star--filled", index < rating);
      star.classList.toggle("star--empty", index >= rating);
    });
  }

  for (let i = 1; i <= MAX_STARS; i++) {
    const star = createEl("span", {
      classes: ["star", "star--empty"],
      attrs: {
        role: "radio",
        "aria-checked": "false",
        "aria-label": `${i} estrella${i > 1 ? "s" : ""}`,
        tabindex: "0",
      },
      text: "★",
    });

    star.addEventListener("click", () => {
      currentRating = i;
      paint(currentRating);
      onChange?.(currentRating);
    });

    star.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        star.click();
      }
    });

    stars.push(star);
    wrapper.appendChild(star);
  }

  paint(currentRating);

  return { element: wrapper, getRating: () => currentRating };
}
