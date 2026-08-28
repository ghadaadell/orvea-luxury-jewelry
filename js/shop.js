import { COLLECTIONS, PRODUCTS } from "/data/products.js";
import {
  productCard,
  setProductCardWishlistState,
  toggleWishlist,
} from "/js/app.js";

const grid = document.querySelector("[data-product-grid]");
const count = document.querySelector("[data-product-count]");
const sort = document.querySelector("[data-sort]");
const params = new URLSearchParams(location.search);
const view = params.get("view");
const newMode = view === "new";
const giftMode = view === "gifts" || params.get("category") === "Gifts";
const signatureGiftMode = giftMode && params.get("edit") === "signature";
const maxPrice = Number(params.get("maxPrice")) || null;
const filters = document.querySelector("[data-filters]");
const filterToggle = document.querySelector("[data-filter-toggle]");
const filterScrim = document.querySelector(".filters-scrim");

function selectedValues(name) {
  return [...document.querySelectorAll(`[data-filter="${name}"]:checked`)].map(
    (input) => input.value,
  );
}

function render() {
  let items = [...PRODUCTS];
  const categories = selectedValues("category");
  const materials = selectedValues("material");
  const collections = selectedValues("collection");
  const availability = selectedValues("availability");
  if (newMode) items = items.filter((product) => product.newArrival);
  if (giftMode)
    items = items.filter(
      (product) => product.stock > 0 && product.price <= 5000,
    );
  if (signatureGiftMode) items = items.filter((product) => product.featured);
  if (maxPrice) items = items.filter((product) => product.price <= maxPrice);
  if (categories.length)
    items = items.filter((product) => categories.includes(product.category));
  if (materials.length)
    items = items.filter((product) => materials.includes(product.material));
  if (collections.length)
    items = items.filter((product) => collections.includes(product.collection));
  if (availability.length) items = items.filter((product) => product.stock > 0);
  if (sort.value === "price-low") items.sort((a, b) => a.price - b.price);
  if (sort.value === "price-high") items.sort((a, b) => b.price - a.price);
  if (sort.value === "newest")
    items.sort((a, b) => (b.releaseOrder || 0) - (a.releaseOrder || 0));
  if (sort.value === "featured")
    items.sort((a, b) => Number(b.featured) - Number(a.featured));
  count.textContent = items.length;
  grid.innerHTML = items.length
    ? items.map(productCard).join("")
    : '<div class="empty-state empty-state--wide"><h2>No pieces found</h2><p>Try removing a filter to see more of the collection.</p><button class="button" type="button" data-inline-clear>Clear filters</button></div>';
}

function setFilters(open) {
  const restoreFocus =
    !open &&
    filters.classList.contains("is-open") &&
    filters.contains(document.activeElement);
  filters.classList.toggle("is-open", open);
  filterScrim?.classList.toggle("is-open", open);
  filterToggle?.setAttribute("aria-expanded", String(open));
  filters.setAttribute(
    "aria-hidden",
    String(innerWidth <= 850 ? !open : false),
  );
  document.body.classList.toggle("filters-open", open);
  if (open)
    setTimeout(() => filters.querySelector("[data-filter-close]")?.focus(), 50);
  else if (restoreFocus) filterToggle?.focus();
}

const category = params.get("category");
const collection = params.get("collection");
const material = params.get("material");
const selectedSort = params.get("sort");
if (category && category !== "Gifts")
  document
    .querySelector(`[data-filter="category"][value="${CSS.escape(category)}"]`)
    ?.click();
if (collection)
  document
    .querySelector(
      `[data-filter="collection"][value="${CSS.escape(collection)}"]`,
    )
    ?.click();
if (material)
  document
    .querySelector(`[data-filter="material"][value="${CSS.escape(material)}"]`)
    ?.click();
if (
  selectedSort &&
  [...sort.options].some((option) => option.value === selectedSort)
)
  sort.value = selectedSort;
else if (newMode) sort.value = "newest";

const pageContext = (() => {
  if (newMode)
    return [
      "Current Releases",
      "New Arrivals",
      "Recently introduced pieces from across the ORVÉA collections.",
      "New Arrivals | MAISON ORVÉA",
    ];
  if (giftMode) {
    const title = signatureGiftMode
      ? "Signature Gifts"
      : maxPrice
        ? `Gifts Under ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(maxPrice)}`
        : "Objects to Remember";
    return [
      "Considered Gifts",
      title,
      "An edit of available pieces from the existing collection, selected for lasting gestures.",
      "Luxury Jewelry Gifts | MAISON ORVÉA",
    ];
  }
  if (collection) {
    const collectionData = COLLECTIONS.find((item) => item.name === collection);
    return [
      "Collection Study",
      collection,
      collectionData?.description ||
        "A distinct creative family within the ORVÉA collection.",
      `${collection} Collection | MAISON ORVÉA`,
    ];
  }
  if (category)
    return [
      "Fine Jewelry",
      category,
      `Explore every ORVÉA ${category.toLowerCase()} design in the current collection.`,
      `${category} | MAISON ORVÉA`,
    ];
  if (material)
    return [
      "Material Edit",
      material.replace("18k ", ""),
      `Explore ORVÉA pieces composed in ${material.toLowerCase()}.`,
      `${material} Jewelry | MAISON ORVÉA`,
    ];
  return [
    "Fine Jewelry",
    "Objects of Permanence",
    "Fine jewelry defined by disciplined line, balanced light and materials selected to endure.",
    "Fine Jewelry | MAISON ORVÉA",
  ];
})();
document.querySelector("[data-shop-eyebrow]").textContent = pageContext[0];
document.querySelector("[data-shop-title]").textContent = pageContext[1];
document.querySelector("[data-shop-copy]").textContent = pageContext[2];
document.querySelector("[data-shop-crumb]").textContent = pageContext[1];
document.title = pageContext[3];

document
  .querySelectorAll("[data-filter]")
  .forEach((input) => input.addEventListener("change", render));
sort.addEventListener("change", render);
filterToggle?.addEventListener("click", () =>
  setFilters(!filters.classList.contains("is-open")),
);
document
  .querySelectorAll("[data-filter-close]")
  .forEach((button) =>
    button.addEventListener("click", () => setFilters(false)),
  );
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setFilters(false);
  if (
    event.key !== "Tab" ||
    innerWidth > 850 ||
    !filters.classList.contains("is-open")
  )
    return;
  const focusable = [
    ...filters.querySelectorAll("button, input, summary"),
  ].filter((node) => !node.disabled && node.getClientRects().length);
  const first = focusable[0];
  const last = focusable.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first?.focus();
  }
});
addEventListener("resize", () => {
  if (innerWidth > 850) setFilters(false);
  filters.setAttribute(
    "aria-hidden",
    String(innerWidth <= 850 && !filters.classList.contains("is-open")),
  );
});
document
  .querySelector("[data-clear-filters]")
  ?.addEventListener("click", () => {
    document.querySelectorAll("[data-filter]").forEach((input) => {
      input.checked = false;
    });
    render();
  });
grid.addEventListener("click", (event) => {
  const wishlistButton = event.target.closest("[data-wishlist-product]");
  const clearButton = event.target.closest("[data-inline-clear]");
  if (clearButton) {
    document.querySelectorAll("[data-filter]").forEach((input) => {
      input.checked = false;
    });
    render();
    return;
  }
  if (!wishlistButton) return;
  const item = PRODUCTS.find(
    (product) => product.id === wishlistButton.dataset.wishlistProduct,
  );
  const saved = toggleWishlist(item);
  setProductCardWishlistState(wishlistButton, item, saved);
});

filters.setAttribute("aria-hidden", String(innerWidth <= 850));
render();
