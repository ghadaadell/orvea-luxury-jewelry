import "/js/admin.js";
import { PRODUCTS } from "/data/products.js";
import { refreshCatalogImages } from "/js/catalog-images.js";
import { formatPrice, readState, writeState } from "/js/app.js";

let products = readState("products");
if (!products.length) {
  products = structuredClone(PRODUCTS);
  writeState("products", products);
}
// Resolve current hashes and the explicitly replaced default catalog
// images without discarding saved inventory, edits, status or custom images.
products = refreshCatalogImages(products, PRODUCTS);
const catalogRevision = "2026-08-24-luxury-refinement";
if (localStorage.getItem("jolary-admin-catalog-revision") !== catalogRevision) {
  const currentById = new Map(products.map((product) => [product.id, product]));
  const correctedIds = new Set(["eclat-cuff", "aurelia-drops"]);
  products = PRODUCTS.map((base) => {
    const saved = currentById.get(base.id);
    if (!saved) return structuredClone(base);
    const merged = {
      ...base,
      ...saved,
      description: saved.description || base.description,
    };
    if (correctedIds.has(base.id))
      return {
        ...merged,
        name: base.name,
        image: base.image,
        alt: base.alt,
        gemstone: base.gemstone,
        description: base.description,
      };
    return merged;
  }).concat(
    products.filter(
      (product) => !PRODUCTS.some((base) => base.id === product.id),
    ),
  );
  writeState("products", products);
  localStorage.setItem("jolary-admin-catalog-revision", catalogRevision);
}
const table = document.querySelector("[data-products-table]");
const search = document.querySelector("[data-product-search]");
const statusFilter = document.querySelector("[data-product-status]");
const dialog = document.querySelector("[data-product-dialog]");
const form = document.querySelector("[data-product-form]");
search.value = new URLSearchParams(location.search).get("q") || "";
function statusClass(value) {
  if (value === "Active") return "status--success";
  if (value === "Out of stock" || value === "Archived") return "status--error";
  return "status--warning";
}
function stockStatus(product) {
  if (Number(product.stock) === 0) return "Out of stock";
  if (Number(product.stock) < 5) return "Low stock";
  return "Active";
}
const escape = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
function render() {
  const q = search.value.toLowerCase();
  const status = statusFilter.value;
  const rows = products
    .filter(
      (product) =>
        !q ||
        [product.name, product.sku, product.collection]
          .join(" ")
          .toLowerCase()
          .includes(q),
    )
    .filter((product) => !status || product.status === status);
  table.innerHTML = rows
    .map(
      (product) =>
        `<tr><td><img src="${escape(product.image)}" alt=""></td><td>${escape(product.sku)}</td><td><strong>${escape(product.name)}</strong></td><td>${escape(product.collection)}</td><td>${escape(product.material)}</td><td>${formatPrice(product.price)}</td><td>${Number(product.stock)}</td><td><span class="status ${statusClass(product.status)}">${escape(product.status)}</span></td><td><div class="table-actions"><button class="table-action" type="button" data-edit="${escape(product.id)}">Edit</button><button class="table-action" type="button" data-toggle="${escape(product.id)}">${product.status === "Archived" ? "Restore" : "Archive"}</button></div></td></tr>`,
    )
    .join("");
}
function openEditor(product) {
  form.reset();
  document.querySelector("[data-dialog-title]").textContent = product
    ? "Edit Product"
    : "Add Product";
  if (product) {
    Object.entries(product).forEach(([key, value]) => {
      const field = form.elements[key];
      if (!field) return;
      if (field.type === "checkbox") field.checked = Boolean(value);
      else field.value = value;
    });
  } else {
    form.elements.id.value = `custom-${Date.now()}`;
    form.elements.sku.value = `ORV-${String(products.length + 1).padStart(3, "0")}`;
    form.elements.image.value = PRODUCTS[0].image;
  }
  dialog.showModal();
}
document
  .querySelector("[data-add-product]")
  .addEventListener("click", () => openEditor());
search.addEventListener("input", render);
statusFilter.addEventListener("change", render);
table.addEventListener("click", (event) => {
  const edit = event.target.dataset.edit;
  const toggle = event.target.dataset.toggle;
  if (edit) openEditor(products.find((p) => p.id === edit));
  if (toggle) {
    const p = products.find((item) => item.id === toggle);
    p.status = p.status === "Archived" ? stockStatus(p) : "Archived";
    writeState("products", products);
    render();
  }
});
form.addEventListener("submit", (event) => {
  if (event.submitter?.value === "cancel") return;
  event.preventDefault();
  if (!form.reportValidity()) return;
  const values = Object.fromEntries(new FormData(form));
  const index = products.findIndex((product) => product.id === values.id);
  const previous = products[index];
  const next = {
    id: values.id,
    name: values.name,
    sku: values.sku,
    description: values.description,
    price: Number(values.price),
    stock: Number(values.stock),
    collection: values.collection,
    category: values.category,
    material: values.material,
    gemstone: values.gemstone,
    featured: Boolean(values.featured),
    image: values.image,
    alt: previous?.alt || values.name,
    status: previous?.status === "Archived" ? "Archived" : stockStatus(values),
  };
  if (index >= 0) products[index] = { ...previous, ...next };
  else products.push(next);
  writeState("products", products);
  dialog.close();
  render();
});
render();
