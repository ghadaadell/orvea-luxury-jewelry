import { ORDERS, statusClass } from "/js/admin.js";
import { PRODUCTS } from "/data/products.js";
import { readState } from "/js/app.js";
document.querySelector("[data-recent-orders]").innerHTML = ORDERS.slice(0, 5)
  .map(
    (order) =>
      `<tr><td><strong>${order.id}</strong></td><td>${order.customer}</td><td>${order.date}</td><td>${order.items}</td><td>$${order.total.toLocaleString()}</td><td><span class="status ${statusClass(order.status)}">${order.status}</span></td></tr>`,
  )
  .join("");

// Keep the stock overview in sync with the same local demonstration catalog
// used by Product Management and Inventory; other business metrics are fixtures.
const savedProducts = readState("products");
const inventory = (savedProducts.length ? savedProducts : PRODUCTS).filter(
  (product) => product.status !== "Archived",
);
const low = inventory.filter(
  (product) => Number(product.stock) > 0 && Number(product.stock) < 5,
).length;
const unavailable = inventory.filter(
  (product) => Number(product.stock) === 0,
).length;
const health = [
  ["Available SKUs", inventory.length - low - unavailable],
  ["Low-stock SKUs", low],
  ["Out-of-stock SKUs", unavailable],
];
document
  .querySelectorAll(".metric-card")[5]
  .querySelector(".metric-card__value").textContent = low;
document.querySelectorAll(".inventory-item").forEach((item, index) => {
  item.querySelector("span").textContent = health[index][0];
  item.querySelector("strong").textContent = health[index][1];
  item
    .querySelector(".inventory-meter span")
    .style.setProperty(
      "--value",
      `${inventory.length ? (health[index][1] / inventory.length) * 100 : 0}%`,
    );
});
