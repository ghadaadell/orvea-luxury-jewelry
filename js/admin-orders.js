import { ORDERS, statusClass } from "/js/admin.js";
import { csvDocument } from "/js/csv.js";

const table = document.querySelector("[data-orders-table]");
const search = document.querySelector("[data-order-search]");
const filter = document.querySelector("[data-order-status]");
const dialog = document.querySelector("[data-order-dialog]");
function render() {
  const q = search.value.toLowerCase();
  const status = filter.value;
  const rows = ORDERS.filter(
    (order) => !q || `${order.id} ${order.customer}`.toLowerCase().includes(q),
  ).filter((order) => !status || order.status === status);
  table.innerHTML = rows
    .map(
      (order) =>
        `<tr><td><strong>${order.id}</strong></td><td>${order.customer}</td><td>${order.date}</td><td>$${order.total.toLocaleString()}</td><td><span class="status ${statusClass(order.payment)}">${order.payment}</span></td><td><span class="status ${statusClass(order.fulfillment)}">${order.fulfillment}</span></td><td><button class="table-action" type="button" data-order="${order.id}">View</button></td></tr>`,
    )
    .join("");
}
search.addEventListener("input", render);
filter.addEventListener("change", render);
table.addEventListener("click", (event) => {
  const id = event.target.dataset.order;
  if (!id) return;
  const order = ORDERS.find((item) => item.id === id);
  document.querySelector("[data-order-detail]").innerHTML =
    `<div class="order-detail-grid"><div><p class="eyebrow">Order</p><h3>${order.id}</h3><p>${order.date}</p></div><div><p class="eyebrow">Customer</p><h3>${order.customer}</h3><p>${order.email}</p></div><div><p class="eyebrow">Payment</p><p><span class="status ${statusClass(order.payment)}">${order.payment}</span></p></div><div><p class="eyebrow">Fulfillment</p><p><span class="status ${statusClass(order.fulfillment)}">${order.fulfillment}</span></p></div><div class="order-detail-total"><p class="eyebrow">Order total</p><h3>$${order.total.toLocaleString()}</h3><p>${order.items} piece${order.items === 1 ? "" : "s"} · Complimentary insured delivery</p></div></div>`;
  dialog.showModal();
});
document
  .querySelector("[data-order-close]")
  .addEventListener("click", () => dialog.close());
document.querySelector("[data-export-orders]").addEventListener("click", () => {
  const rows = [
    ["Order", "Customer", "Date", "Total", "Payment", "Fulfillment"],
    ...ORDERS.map((order) => [
      order.id,
      order.customer,
      order.date,
      order.total,
      order.payment,
      order.fulfillment,
    ]),
  ];
  const csv = csvDocument(rows);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "orvea-orders.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  document.querySelector("[data-export-message]").textContent =
    `Exported all ${ORDERS.length} demonstration orders.`;
});
render();
