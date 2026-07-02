// Page Object del listado de películas (#/).
export class MovieListPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Películas" });
    this.movieCards = page.locator(".movie-card");
  }

  async goto() {
    await this.page.goto("/");
  }

  cardByTitle(title) {
    return this.movieCards.filter({ hasText: title });
  }

  async openMovie(title) {
    await this.cardByTitle(title).click();
  }

  async count() {
    return this.movieCards.count();
  }
}
