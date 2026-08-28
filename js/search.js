import { PRODUCTS } from "/data/products.js";
import {
  productCard,
  setProductCardWishlistState,
  toggleWishlist,
} from "/js/app.js";

const form = document.querySelector("[data-search-form]");
const input = document.querySelector("#site-search");
const results = document.querySelector("[data-search-results]");
const summary = document.querySelector("[data-search-summary]");
const initial = new URLSearchParams(location.search).get("q") || "";
input.value = initial;
function tokens(value) {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.map((word) =>
        word.length > 3 && word.endsWith("s") ? word.slice(0, -1) : word,
      ) || []
  );
}
function search() {
  const query = tokens(input.value.trim());
  const items = query.length
    ? PRODUCTS.filter((p) => {
        const searchable = new Set(
          tokens(
            [p.name, p.collection, p.category, p.material, p.gemstone].join(
              " ",
            ),
          ),
        );
        return query.every((word) => searchable.has(word));
      })
    : PRODUCTS.filter((p) => p.featured).slice(0, 6);
  results.innerHTML = items.length
    ? items.map(productCard).join("")
    : '<div class="empty-state empty-state--wide"><h2>No exact match</h2><p>Try a collection name, material or jewelry category.</p></div>';
  summary.textContent = query.length
    ? `${items.length} result${items.length === 1 ? "" : "s"} for “${input.value.trim()}”.`
    : "Featured signatures";
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  history.replaceState({}, "", `?q=${encodeURIComponent(input.value.trim())}`);
  search();
});
input.addEventListener("input", search);
search();
results.addEventListener("click", (event) => {
  const button = event.target.closest("[data-wishlist-product]");
  if (!button) return;
  const product = PRODUCTS.find(
    (item) => item.id === button.dataset.wishlistProduct,
  );
  const saved = toggleWishlist(product);
  setProductCardWishlistState(button, product, saved);
});
