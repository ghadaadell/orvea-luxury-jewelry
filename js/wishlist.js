import { sitePath } from "./paths.js";
import { productCard, readState, toggleWishlist } from "/js/app.js";

const grid = document.querySelector("[data-wishlist-grid]");
function render() {
  const items = readState("wishlist");
  grid.innerHTML = items.length
    ? items.map(productCard).join("")
    : `<div class="empty-state empty-state--wide"><h2>No saved pieces yet.</h2><p>Use Save on any product to keep a private edit here.</p><a class="button" href="${sitePath("/shop.html")}">Explore jewelry</a></div>`;
}
grid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-wishlist-product]");
  if (!button) return;
  const product = readState("wishlist").find(
    (item) => item.id === button.dataset.wishlistProduct,
  );
  if (product) {
    toggleWishlist(product);
    render();
  }
});
render();
