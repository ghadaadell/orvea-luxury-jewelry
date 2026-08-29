import { sitePath, currentSitePath } from "./paths.js";
import { PRODUCTS } from "/data/products.js";
import {
  productQuantityInCart,
  reconcileCartStock,
  stockLimit,
} from "./cart-stock.js";

const STORAGE = {
  cart: "jolary-cart",
  wishlist: "jolary-wishlist",
  products: "jolary-admin-products",
};
const CATALOG = new Map(PRODUCTS.map((product) => [product.id, product]));
const PRIMARY_NAV_ITEMS = [
  {
    section: "new",
    label: "New",
    href: "/shop.html?view=new",
    title: "New Arrivals",
    description:
      "The latest works from the Maison, shaped by a continuing study of light and form.",
    links: [
      ["All new arrivals", "/shop.html?view=new"],
      ["Latest collection", "/collections.html#eternite"],
      ["New rings", "/shop.html?view=new&category=Rings"],
      ["New necklaces", "/shop.html?view=new&category=Necklaces"],
      ["New bracelets", "/shop.html?view=new&category=Bracelets"],
      ["New earrings", "/shop.html?view=new&category=Earrings"],
    ],
  },
  {
    section: "jewelry",
    label: "Jewelry",
    href: "/shop.html",
    title: "Fine Jewelry",
    description:
      "Rings, necklaces, bracelets and earrings. Precious metals, composed with care.",
    links: [
      ["All jewelry", "/shop.html"],
      ["Rings", "/shop.html?category=Rings"],
      ["Necklaces", "/shop.html?category=Necklaces"],
      ["Bracelets", "/shop.html?category=Bracelets"],
      ["Earrings", "/shop.html?category=Earrings"],
      ["Gold jewelry", "/shop.html?material=18k%20Yellow%20Gold"],
      ["Platinum jewelry", "/shop.html?material=Platinum"],
    ],
  },
  {
    section: "collections",
    label: "Collections",
    href: "/collections.html",
    title: "Collection Studies",
    description:
      "Creative families defined by a distinct idea, material language and relationship to light.",
    links: [
      ["All collections", "/collections.html"],
      ["Éternité", "/shop.html?collection=Éternité"],
      ["Celeste", "/shop.html?collection=Celeste"],
      ["Maison No. 01", "/shop.html?collection=Maison%20No.%2001"],
    ],
  },
  {
    section: "gifts",
    label: "Gifts",
    href: "/shop.html?view=gifts",
    title: "Considered Gifts",
    description:
      "Objects of lasting sentiment, chosen for the people and occasions that matter.",
    links: [
      ["The gift edit", "/shop.html?view=gifts"],
      ["Signature gifts", "/shop.html?view=gifts&edit=signature"],
      ["Gifts under $3,000", "/shop.html?view=gifts&maxPrice=3000"],
      ["Gifts under $5,000", "/shop.html?view=gifts&maxPrice=5000"],
    ],
  },
  {
    section: "maison",
    label: "The Maison",
    href: "/about.html",
    title: "MAISON ORVÉA",
    description:
      "The house story, atelier principles, craftsmanship and private client services.",
    links: [
      ["Our story", "/about.html"],
      ["Craftsmanship", "/about.html#craft"],
      ["Maison services", "/about.html#services"],
      ["Jewelry care", "/about.html#care"],
    ],
  },
];

function desktopNavigation() {
  return PRIMARY_NAV_ITEMS.map(
    (item) => `<div class="nav-item" data-nav-item>
    <a href="${sitePath(item.href)}" data-nav-section="${item.section}" aria-haspopup="true" aria-expanded="false" aria-controls="nav-panel-${item.section}">${item.label}</a>
    <div class="nav-panel" id="nav-panel-${item.section}" aria-label="${item.label} menu"><div class="nav-panel__inner">
      <div class="nav-panel__intro"><strong>${item.title}</strong><span>${item.description}</span></div>
      <div class="nav-panel__links">${item.links.map(([label, href]) => `<a href="${sitePath(href)}">${label}</a>`).join("")}</div>
    </div></div>
  </div>`,
  ).join("");
}

function mobileNavigation() {
  return PRIMARY_NAV_ITEMS.map(
    (item) => `<div class="mobile-nav__group">
    <a href="${sitePath(item.href)}" data-nav-section="${item.section}">${item.label}</a>
    <div class="mobile-nav__links">${item.links
      .filter(([label]) => !label.startsWith("All "))
      .map(([label, href]) => `<a href="${sitePath(href)}">${label}</a>`)
      .join("")}</div>
  </div>`,
  ).join("");
}

export function readState(key) {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE[key]) || "[]");
    if (!Array.isArray(value)) return [];
    if (key !== "cart" && key !== "wishlist") return value;
    const synced = value.map((item) => {
      const current = CATALOG.get(item.id);
      return current
        ? { ...item, ...current, quantity: item.quantity, size: item.size }
        : item;
    });
    if (key !== "cart") return synced;
    const reconciled = reconcileCartStock(synced);
    const quantitiesChanged =
      reconciled.length !== value.length ||
      reconciled.some(
        (item, index) => item.quantity !== Number(value[index]?.quantity),
      );
    if (quantitiesChanged)
      localStorage.setItem(STORAGE.cart, JSON.stringify(reconciled));
    return reconciled;
  } catch {
    return [];
  }
}

export function writeState(key, value) {
  localStorage.setItem(STORAGE[key], JSON.stringify(value));
  document.dispatchEvent(
    new CustomEvent("jolary:statechange", { detail: { key, value } }),
  );
}

export function formatPrice(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function addToCart(product, quantity = 1, size = "") {
  const cart = readState("cart");
  const match = cart.find(
    (item) => item.id === product.id && item.size === size,
  );
  const stock = stockLimit(product);
  const inCart = productQuantityInCart(cart, product);
  const requested = Math.max(0, Math.floor(Number(quantity) || 0));
  const available = stock === Infinity ? requested : Math.max(0, stock - inCart);
  const accepted = Math.min(requested, available);
  if (!accepted) {
    showToast(
      `All ${stock} available ${product.name} ${stock === 1 ? "piece is" : "pieces are"} already in your bag.`,
    );
    return false;
  }
  if (match) match.quantity += accepted;
  else cart.push({ ...product, quantity: accepted, size });
  writeState("cart", cart);
  showToast(
    accepted < requested
      ? `${accepted} available ${product.name} ${accepted === 1 ? "piece was" : "pieces were"} added to your bag.`
      : `${product.name} was added to your bag.`,
  );
  return true;
}

export function toggleWishlist(product) {
  const wishlist = readState("wishlist");
  const index = wishlist.findIndex((item) => item.id === product.id);
  if (index >= 0) {
    wishlist.splice(index, 1);
    writeState("wishlist", wishlist);
    showToast(`${product.name} was removed from saved pieces.`);
    return false;
  }
  wishlist.push(product);
  writeState("wishlist", wishlist);
  showToast(`${product.name} was saved.`);
  return true;
}

export function setProductCardWishlistState(button, product, saved) {
  const action = saved ? "Remove" : "Add";
  const relation = saved ? "from" : "to";
  button.classList.toggle("is-saved", saved);
  button.setAttribute(
    "aria-label",
    `${action} ${product.name} ${relation} wishlist`,
  );
  button.innerHTML = `<span aria-hidden="true">${saved ? "♥" : "♡"}</span><span class="sr-only">${saved ? "Saved" : "Save"}</span>`;
}

export function productCard(product) {
  const saved = readState("wishlist").some((item) => item.id === product.id);
  return `<article class="product-card" data-product-id="${product.id}">
    <div class="product-card__media">
      <a class="product-card__image" href="${sitePath("/product.html")}?id=${product.id}">
        <img src="${product.image}" alt="${product.alt}" width="1200" height="1500" loading="lazy">
      </a>
      <button class="wishlist-button${saved ? " is-saved" : ""}" type="button" aria-label="${saved ? "Remove" : "Add"} ${product.name} ${saved ? "from" : "to"} wishlist" data-wishlist-product="${product.id}"><span aria-hidden="true">${saved ? "♥" : "♡"}</span><span class="sr-only">${saved ? "Saved" : "Save"}</span></button>
    </div>
    <p class="eyebrow">${product.collection} · ${product.material}</p>
    <h3><a href="${sitePath("/product.html")}?id=${product.id}">${product.name}</a></h3>
    <p>${formatPrice(product.price)}</p>
  </article>`;
}

class JolaryHeader extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<a class="skip-link" href="#main-content">Skip to content</a>
      <div class="announcement">Complimentary insured delivery and returns</div>
      <header class="site-header" data-theme="dark" data-header>
        <button class="icon-button mobile-only" type="button" aria-label="Open menu" aria-controls="mobile-navigation" aria-expanded="false" data-menu-button><span></span><span></span></button>
        <nav class="primary-nav" aria-label="Primary navigation">${desktopNavigation()}</nav>
        <a class="wordmark" href="${sitePath("/index.html")}" aria-label="ORVÉA home">ORVÉA</a>
        <nav class="utility-nav" aria-label="Customer tools">
          <a href="${sitePath("/search.html")}">Search</a><a href="${sitePath("/login.html")}">Account</a><a href="${sitePath("/wishlist.html")}">Saved <span data-wishlist-count>0</span></a><a href="${sitePath("/cart.html")}">Bag <span data-cart-count>0</span></a>
        </nav>
      </header>
      <aside class="mobile-drawer" data-theme="dark" id="mobile-navigation" aria-hidden="true" data-mobile-drawer>
        <button class="drawer-close" type="button" aria-label="Close menu" data-menu-close>Close</button>
        <nav aria-label="Mobile navigation">${mobileNavigation()}</nav>
        <nav class="mobile-drawer__utility" aria-label="Customer tools"><a href="${sitePath("/search.html")}">Search</a><a href="${sitePath("/login.html")}">Account</a><a href="${sitePath("/wishlist.html")}">Saved pieces</a><a href="${sitePath("/cart.html")}">Shopping bag</a><a href="${sitePath("/contact.html")}">Client care</a></nav>
      </aside><button class="drawer-scrim" type="button" aria-label="Close navigation" data-menu-close></button>`;
    const path = currentSitePath(location.pathname);
    const currentParams = new URLSearchParams(location.search);
    this.querySelectorAll("[data-nav-section]").forEach((link) => {
      const section = link.dataset.navSection;
      const view = currentParams.get("view");
      const collection = currentParams.get("collection");
      let isCurrent = false;
      if (path === "/shop.html") {
        if (section === "new") isCurrent = view === "new";
        else if (section === "gifts")
          isCurrent =
            view === "gifts" || currentParams.get("category") === "Gifts";
        else if (section === "collections") isCurrent = Boolean(collection);
        else if (section === "jewelry")
          isCurrent =
            !view && !collection && currentParams.get("category") !== "Gifts";
      } else if (section === "collections")
        isCurrent = path === "/collections.html";
      else if (section === "maison") isCurrent = path === "/about.html";
      if (isCurrent) link.setAttribute("aria-current", "page");
    });
    this.wireMegaMenus();
  }

  wireMegaMenus() {
    const nav = this.querySelector(".primary-nav");
    const items = [...this.querySelectorAll("[data-nav-item]")];
    if (!nav || !items.length) return;
    let activeItem = null;
    let closeTimer = 0;

    const clearCloseTimer = () => {
      window.clearTimeout(closeTimer);
      closeTimer = 0;
    };
    const closeMenus = ({ restoreFocus = false } = {}) => {
      clearCloseTimer();
      const previous = activeItem;
      if (restoreFocus)
        previous?.querySelector(":scope > a")?.focus({ preventScroll: true });
      items.forEach((item) => {
        item.removeAttribute("data-open");
        item
          .querySelector(":scope > a")
          ?.setAttribute("aria-expanded", "false");
      });
      activeItem = null;
    };
    const openMenu = (item) => {
      clearCloseTimer();
      if (activeItem === item) return;
      items.forEach((candidate) => {
        const open = candidate === item;
        if (open) candidate.setAttribute("data-open", "true");
        else candidate.removeAttribute("data-open");
        candidate
          .querySelector(":scope > a")
          ?.setAttribute("aria-expanded", String(open));
      });
      activeItem = item;
    };
    const scheduleClose = () => {
      clearCloseTimer();
      closeTimer = window.setTimeout(() => {
        if (!activeItem?.contains(document.activeElement)) closeMenus();
      }, 140);
    };

    items.forEach((item, index) => {
      const trigger = item.querySelector(":scope > a");
      const panel = item.querySelector(".nav-panel");
      item.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "touch") openMenu(item);
      });
      item.addEventListener("pointerleave", scheduleClose);
      panel?.addEventListener("pointerenter", clearCloseTimer);
      panel?.addEventListener("pointerleave", scheduleClose);
      trigger?.addEventListener("focus", () => openMenu(item));
      trigger?.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          openMenu(item);
          panel?.querySelector("a")?.focus();
        } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          const direction = event.key === "ArrowRight" ? 1 : -1;
          const next = items[(index + direction + items.length) % items.length];
          next.querySelector(":scope > a")?.focus();
        }
      });
    });

    nav.addEventListener("pointerenter", clearCloseTimer);
    nav.addEventListener("pointerleave", scheduleClose);
    this.querySelector("[data-header]")?.addEventListener(
      "focusout",
      (event) => {
        if (!nav.contains(event.relatedTarget)) closeMenus();
      },
    );
    this.querySelector("[data-header]")?.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape" || !activeItem) return;
        event.preventDefault();
        closeMenus({ restoreFocus: true });
      },
    );
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !activeItem) return;
      event.preventDefault();
      closeMenus({ restoreFocus: activeItem.contains(document.activeElement) });
    });
    window.addEventListener("resize", () => {
      if (innerWidth <= 960) closeMenus();
    });
  }
}

class JolaryFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `<footer class="site-footer" data-theme="dark">
      <div class="container footer-grid">
        <div class="footer-brand"><a class="wordmark wordmark--footer" href="${sitePath("/index.html")}">ORVÉA</a><p>The Art of Permanence</p><p>Independent fine jewelry, composed with precision and finished by hand.</p></div>
        <div><h2>Client Care</h2><a href="${sitePath("/contact.html")}">Contact</a><a href="${sitePath("/contact.html")}">Book an appointment</a><a href="${sitePath("/policies.html#delivery")}">Delivery & returns</a><a href="${sitePath("/about.html#care")}">Jewelry care</a></div>
        <div><h2>Our Maison</h2><a href="${sitePath("/about.html")}">Our story</a><a href="${sitePath("/collections.html")}">Collections</a><a href="${sitePath("/about.html#craft")}">Craftsmanship</a><a href="${sitePath("/about.html#services")}">Maison services</a></div>
        <div><h2>Legal</h2><a href="${sitePath("/policies.html#privacy")}">Privacy</a><a href="${sitePath("/policies.html#terms")}">Terms</a><a href="${sitePath("/policies.html#accessibility")}">Accessibility</a><p>International / USD</p></div>
      </div>
      <div class="container footer-bottom"><p>© <span data-year></span> MAISON ORVÉA. Fictional academic project.</p><p>Instagram · Pinterest</p></div>
    </footer>`;
  }
}

if (!customElements.get("jolary-header"))
  customElements.define("jolary-header", JolaryHeader);
if (!customElements.get("jolary-footer"))
  customElements.define("jolary-footer", JolaryFooter);

export function updateCounters() {
  document.querySelectorAll("[data-cart-count]").forEach((node) => {
    node.textContent = readState("cart").reduce(
      (sum, item) => sum + (item.quantity || 1),
      0,
    );
  });
  document.querySelectorAll("[data-wishlist-count]").forEach((node) => {
    node.textContent = readState("wishlist").length;
  });
}

export function showToast(message) {
  let toast = document.querySelector("[data-toast]");
  if (!toast) {
    toast = document.createElement("div");
    toast.dataset.toast = "";
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.append(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(window.jolaryToastTimer);
  window.jolaryToastTimer = setTimeout(
    () => toast.classList.remove("is-visible"),
    2600,
  );
}

function wireGlobalUi() {
  updateCounters();
  document.querySelectorAll("[data-year]").forEach((node) => {
    node.textContent = new Date().getFullYear();
  });
  const drawer = document.querySelector("[data-mobile-drawer]");
  const openButton = document.querySelector("[data-menu-button]");
  const closeButtons = document.querySelectorAll("[data-menu-close]");
  const scrim = document.querySelector(".drawer-scrim");
  const setDrawer = (open) => {
    if (!drawer) return;
    const restoreFocus =
      !open &&
      drawer.classList.contains("is-open") &&
      drawer.contains(document.activeElement);
    drawer.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    openButton?.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("drawer-open", open);
    scrim?.classList.toggle("is-open", open);
    if (open)
      setTimeout(() => drawer.querySelector("[data-menu-close]")?.focus(), 50);
    else if (restoreFocus) openButton?.focus();
  };
  openButton?.addEventListener("click", () => setDrawer(true));
  closeButtons.forEach((button) =>
    button.addEventListener("click", () => setDrawer(false)),
  );
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setDrawer(false);
    if (event.key !== "Tab" || !drawer?.classList.contains("is-open")) return;
    const focusable = [...drawer.querySelectorAll("button, a[href]")];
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
    if (innerWidth > 960) setDrawer(false);
  });
}

document.addEventListener("jolary:statechange", updateCounters);
if (document.readyState === "loading")
  document.addEventListener("DOMContentLoaded", wireGlobalUi);
else wireGlobalUi();
