// Page Object del detalle de película y su formulario de reseña (#/movie/:id).
import { gotoHash } from "../utils/navigation.js";

export class MovieDetailPage {
  constructor(page) {
    this.page = page;
    this.backLink = page.getByRole("link", { name: /Volver al listado/i });
    this.title = page.locator(".movie-detail__title");
    this.synopsis = page.locator(".movie-detail__synopsis");

    this.stars = page.locator(".star-rating--interactive .star");
    this.commentInput = page.locator(".review-form__textarea");
    this.submitButton = page.getByRole("button", { name: "Publicar reseña" });
    this.errorMessage = page.locator(".review-form__error");

    this.reviewItems = page.locator(".review-item");
    this.emptyReviewsMessage = page.locator(".review-list__empty");
  }

  async goto(movieId) {
    await gotoHash(this.page, `#/movie/${movieId}`);
  }

  async selectRating(rating) {
    await this.stars.nth(rating - 1).click();
  }

  async fillComment(comment) {
    await this.commentInput.fill(comment);
  }

  async submit() {
    await this.submitButton.click();
  }

  async addReview({ rating, comment }) {
    await this.selectRating(rating);
    await this.fillComment(comment);
    await this.submit();
  }
}
