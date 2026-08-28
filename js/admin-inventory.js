import "/js/admin.js";
import { PRODUCTS } from "/data/products.js";
import { readState } from "/js/app.js";

const savedProducts = readState("products");
const inventory = (savedProducts.length ? savedProducts : PRODUCTS).filter(
  (product) => product.status !== "Archived",
);
const stock = (product) => Math.max(0, Number(product.stock) || 0);
const lowStock = inventory.filter(
  (product) => stock(product) > 0 && stock(product) < 5,
);
const outOfStock = inventory.filter((product) => stock(product) === 0);
const metrics = document.querySelectorAll(".metric-card");
metrics[0].querySelector(".metric-card__value").textContent = inventory.reduce(
  (sum, product) => sum + stock(product),
  0,
);
metrics[0].querySelector(".metric-card__delta").textContent =
  `Across ${inventory.length} SKUs`;
metrics[1].querySelector(".metric-card__value").textContent = lowStock.length;
metrics[2].querySelector(".metric-card__value").textContent = outOfStock.length;

const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
document.querySelector("[data-inventory-table]").innerHTML = inventory
  .map((product) => {
    const units = stock(product);
    return `<tr><td>${escape(product.sku)}</td><td><strong>${escape(product.name)}</strong></td><td>${escape(product.collection)}</td><td>${units}</td><td>5</td><td><span class="status ${units === 0 ? "status--error" : units < 5 ? "status--warning" : "status--success"}">${units === 0 ? "Out of stock" : units < 5 ? "Low stock" : "Available"}</span></td></tr>`;
  })
  .join("");
document
  .querySelector("[data-stock-order]")
  .addEventListener("click", (event) => {
    event.currentTarget.textContent = "Demo draft prepared";
    event.currentTarget.disabled = true;
    const count = lowStock.length + outOfStock.length;
    document.querySelector("[data-stock-message]").textContent = count
      ? `Demonstration draft SO-018 prepared for ${count} products. No supplier order was sent.`
      : "No replenishment is required. No supplier order was sent.";
  });
