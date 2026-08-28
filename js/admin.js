import { sitePath } from "./paths.js";
import orveaMonogram from "/assets/images/logo/orvea-monogram.svg";

class AdminSidebar extends HTMLElement {
  connectedCallback() {
    const page = location.pathname.split("/").pop() || "index.html";
    const links = [
      ["index.html", "Overview"],
      ["products.html", "Products"],
      ["orders.html", "Orders"],
      ["customers.html", "Customers"],
      ["inventory.html", "Inventory"],
    ];
    this.innerHTML = `<aside class="admin-sidebar" data-admin-sidebar><a class="admin-sidebar__brand" href="${sitePath("/admin/index.html")}"><img src="${orveaMonogram}" alt="" width="44" height="44"><span class="wordmark">ORVÉA</span></a><nav aria-label="Admin navigation">${links.map(([href, label]) => `<a href="${sitePath("/admin/")}${href}" class="${page === href ? "is-active" : ""}">${label}</a>`).join("")}</nav><div class="admin-sidebar__footer"><p>Maison Console</p><a href="${sitePath("/index.html")}">View storefront</a></div></aside><button class="admin-scrim" type="button" aria-label="Close admin navigation" data-admin-scrim></button>`;
  }
}
class AdminTopbar extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<header class="admin-topbar"><button class="admin-menu-button" type="button" data-admin-menu aria-controls="admin-navigation" aria-expanded="false">Menu</button><label class="sr-only" for="admin-global-search">Search products</label><input class="admin-search" id="admin-global-search" type="search" placeholder="Search products"><div class="admin-user"><span class="admin-avatar">LN</span><div><strong>Leila Nassar</strong><p>Administrator</p></div></div></header>`;
  }
}
if (!customElements.get("admin-sidebar"))
  customElements.define("admin-sidebar", AdminSidebar);
if (!customElements.get("admin-topbar"))
  customElements.define("admin-topbar", AdminTopbar);
document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector("[data-admin-menu]");
  const sidebar = document.querySelector("[data-admin-sidebar]");
  const scrim = document.querySelector("[data-admin-scrim]");
  const search = document.querySelector("#admin-global-search");
  const setSidebar = (open) => {
    sidebar?.classList.toggle("is-open", open);
    scrim?.classList.toggle("is-open", open);
    button?.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("drawer-open", open && innerWidth <= 780);
    if (open) setTimeout(() => sidebar?.querySelector("a")?.focus(), 50);
  };
  if (sidebar) sidebar.id = "admin-navigation";
  button?.addEventListener("click", () =>
    setSidebar(!sidebar.classList.contains("is-open")),
  );
  scrim?.addEventListener("click", () => {
    setSidebar(false);
    button?.focus();
  });
  sidebar
    ?.querySelectorAll("a")
    .forEach((link) => link.addEventListener("click", () => setSidebar(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar?.classList.contains("is-open")) {
      setSidebar(false);
      button?.focus();
    }
    if (event.key !== "Tab" || !sidebar?.classList.contains("is-open")) return;
    const focusable = [...sidebar.querySelectorAll("a[href],button")];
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
    if (innerWidth > 780) setSidebar(false);
  });
  search?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && search.value.trim())
      location.href = `${sitePath("/admin/products.html")}?q=${encodeURIComponent(search.value.trim())}`;
  });
});

export const ORDERS = [
  {
    id: "OV-2048",
    customer: "Nour Hassan",
    email: "nour@example.com",
    date: "24 Aug 2026",
    items: 2,
    total: 8300,
    payment: "Paid",
    fulfillment: "Processing",
    status: "Processing",
  },
  {
    id: "OV-2047",
    customer: "Mariam El-Sayed",
    email: "mariam@example.com",
    date: "24 Aug 2026",
    items: 1,
    total: 5900,
    payment: "Paid",
    fulfillment: "Shipped",
    status: "Shipped",
  },
  {
    id: "OV-2046",
    customer: "Yasmine Adel",
    email: "yasmine@example.com",
    date: "23 Aug 2026",
    items: 3,
    total: 9450,
    payment: "Paid",
    fulfillment: "Delivered",
    status: "Delivered",
  },
  {
    id: "OV-2045",
    customer: "Laila Omar",
    email: "laila@example.com",
    date: "23 Aug 2026",
    items: 1,
    total: 2400,
    payment: "Pending",
    fulfillment: "Pending",
    status: "Pending",
  },
  {
    id: "OV-2044",
    customer: "Salma Farouk",
    email: "salma@example.com",
    date: "22 Aug 2026",
    items: 2,
    total: 6650,
    payment: "Refunded",
    fulfillment: "Cancelled",
    status: "Cancelled",
  },
  {
    id: "OV-2043",
    customer: "Farida Kamal",
    email: "farida@example.com",
    date: "21 Aug 2026",
    items: 1,
    total: 7200,
    payment: "Paid",
    fulfillment: "Delivered",
    status: "Delivered",
  },
];
export function statusClass(status) {
  if (["Delivered", "Paid", "Active", "Available"].includes(status))
    return "status--success";
  if (["Cancelled", "Out of stock", "Refunded"].includes(status))
    return "status--error";
  return "status--warning";
}
