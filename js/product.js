import { sitePath } from "./paths.js";
import { PRODUCTS } from "/data/products.js";
import {
  addToCart,
  formatPrice,
  productCard,
  readState,
  setProductCardWishlistState,
  toggleWishlist,
} from "/js/app.js";

const id = new URLSearchParams(location.search).get("id") || "eternite-ring";
const product = PRODUCTS.find((item) => item.id === id) || PRODUCTS[0];
const detail = document.querySelector("[data-product-detail]");
const saved = readState("wishlist").some((item) => item.id === product.id);
const metaDescription = document.querySelector('meta[name="description"]');
document.title = `${product.name} | MAISON ORVÉA`;
if (metaDescription)
  metaDescription.content = `Discover ${product.name}, composed in ${product.material} by MAISON ORVÉA.`;
document.querySelector("[data-product-breadcrumb]").textContent = product.name;

detail.innerHTML = `<div class="product-gallery">
  <button class="product-gallery__primary" type="button" aria-label="Open main image of ${product.name}" data-gallery-image="${product.image}"><img src="${product.image}" alt="${product.alt}" width="1200" height="1500"></button>
  <div class="product-gallery__secondary">
    <button class="product-gallery__detail product-gallery__detail--close" type="button" aria-label="Open close detail of ${product.name}" data-gallery-image="${product.image}"><img src="${product.image}" alt="Close detail of ${product.name}" width="1200" height="1500" loading="lazy"></button>
    <button class="product-gallery__detail product-gallery__detail--setting" type="button" aria-label="Open setting detail of ${product.name}" data-gallery-image="${product.image}"><img src="${product.image}" alt="Setting detail of ${product.name}" width="1200" height="1500" loading="lazy"></button>
  </div>
</div>
<div class="product-summary">
  <p class="eyebrow">${product.collection}</p><h1>${product.name}</h1><p class="product-price">${formatPrice(product.price)}</p>
  <p>${product.description}</p>
  <p class="product-availability">${product.stock > 0 ? "Available for complimentary insured delivery" : "Currently unavailable online"}</p>
  <div class="product-meta"><p><strong>Material:</strong> ${product.material}</p><p><strong>Stone:</strong> ${product.gemstone}</p><p><strong>Reference:</strong> ${product.sku}</p></div>
  ${product.category === "Rings" ? `<fieldset class="option-group"><legend class="field-label">Select size</legend><div class="option-grid">${["50", "52", "54", "56", "58"].map((size, index) => `<input id="size-${size}" type="radio" name="size" value="${size}" ${index === 2 ? "checked" : ""}><label for="size-${size}">${size}</label>`).join("")}</div></fieldset>` : ""}
  <div class="product-actions"><button class="button" type="button" data-add-to-cart ${product.stock === 0 ? "disabled" : ""}>${product.stock === 0 ? "Currently unavailable" : "Add to Bag"}</button><button class="button button--secondary" type="button" data-save-product>${saved ? "Remove from Saved" : "Add to Saved"}</button></div>
  <div class="appointment-callout"><p class="eyebrow">Private Client Service</p><p>See this piece with an ORVÉA advisor.</p><a class="text-link" href="${sitePath("/contact.html")}">Book a private appointment</a></div>
  ${[
    [
      "Description",
      "A sculptural signature composed to sit naturally against the body and reveal a changing rhythm of reflection.",
    ],
    [
      "Materials & Craftsmanship",
      `${product.material}; ${product.gemstone}. Hand-finished, inspected and individually serialized.`,
    ],
    [
      "Size & Fit",
      "Designed for balanced everyday wear. Our client team can advise on sizing and personal adjustments.",
    ],
    [
      "Delivery & Returns",
      "Complimentary insured delivery. Returns are accepted within 14 days on unworn, unpersonalized pieces.",
    ],
    [
      "Jewelry Care",
      "Store separately, avoid abrasive surfaces and arrange annual inspection for stone-set pieces.",
    ],
  ]
    .map(
      ([title, copy], index) =>
        `<div class="accordion${index === 0 ? " is-open" : ""}"><button type="button" aria-expanded="${index === 0}"><span>${title}</span><span aria-hidden="true">${index === 0 ? "−" : "+"}</span></button><div class="accordion__panel"><p>${copy}</p></div></div>`,
    )
    .join("")}
</div>`;

detail.querySelector("[data-add-to-cart]")?.addEventListener("click", () => {
  const size = detail.querySelector('input[name="size"]:checked')?.value || "";
  addToCart(product, 1, size);
});
detail
  .querySelector("[data-save-product]")
  ?.addEventListener("click", (event) => {
    const nowSaved = toggleWishlist(product);
    event.currentTarget.textContent = nowSaved
      ? "Remove from Saved"
      : "Add to Saved";
  });
// Keep arrow-key selection consistent when the native radios are visually hidden.
const sizeOptions = [...detail.querySelectorAll('input[name="size"]')];
sizeOptions.forEach((input, index) =>
  input.addEventListener("keydown", (event) => {
    if (
      !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
    )
      return;
    event.preventDefault();
    const direction = ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 1;
    const next =
      sizeOptions[
        (index + direction + sizeOptions.length) % sizeOptions.length
      ];
    next.checked = true;
    next.focus({ preventScroll: true });
  }),
);
detail.querySelectorAll(".accordion button").forEach((button) =>
  button.addEventListener("click", () => {
    const item = button.closest(".accordion");
    const open = !item.classList.contains("is-open");
    item.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.lastElementChild.textContent = open ? "−" : "+";
  }),
);

const lightbox = document.querySelector("[data-lightbox]");
let lightboxTrigger;
function closeLightbox() {
  if (!lightbox.classList.contains("is-open")) return;
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  lightbox.inert = true;
  document.body.classList.remove("drawer-open");
  lightboxTrigger?.focus();
}
detail.querySelectorAll("[data-gallery-image]").forEach((button) =>
  button.addEventListener("click", () => {
    lightboxTrigger = button;
    const image = lightbox.querySelector("img");
    image.src = button.dataset.galleryImage;
    image.alt = button.querySelector("img").alt;
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    lightbox.inert = false;
    document.body.classList.add("drawer-open");
    lightbox.querySelector("button").focus();
  }),
);
document
  .querySelector("[data-lightbox-close]")
  .addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeLightbox();
  if (event.key === "Tab" && lightbox.classList.contains("is-open")) {
    event.preventDefault();
    lightbox.querySelector("button").focus();
  }
});

const recommendations = document.querySelector("[data-recommendations]");
const related = PRODUCTS.filter((item) => item.id !== product.id)
  .sort(
    (a, b) =>
      Number(b.collection === product.collection) -
        Number(a.collection === product.collection) ||
      Number(b.category === product.category) -
        Number(a.category === product.category) ||
      Number(b.featured) - Number(a.featured),
  )
  .slice(0, 3);
recommendations.innerHTML = related.map(productCard).join("");
recommendations.addEventListener("click", (event) => {
  const button = event.target.closest("[data-wishlist-product]");
  if (!button) return;
  const recommendation = PRODUCTS.find(
    (item) => item.id === button.dataset.wishlistProduct,
  );
  const nowSaved = toggleWishlist(recommendation);
  setProductCardWishlistState(button, recommendation, nowSaved);
});
