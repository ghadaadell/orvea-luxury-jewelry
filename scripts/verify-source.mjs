import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { runInNewContext } from "node:vm";
import test from "node:test";
import config from "../vite.config.js";
import { csvCell, csvDocument } from "../js/csv.js";
import {
  productQuantityInCart,
  reconcileCartStock,
  stockLimit,
} from "../js/cart-stock.js";
import { refreshCatalogImages } from "../js/catalog-images.js";
import {
  createMistPixels,
  mistResolution,
  MIST_MAX_ALPHA,
} from "../js/signature-mist.js";

const read = (path) => readFileSync(path, "utf8");
const routes = config.build.rollupOptions.input;
const productsSource = read("data/products.js")
  .replace(
    /import (\w+) from ["']([^"']+)["'];/g,
    (_, name, path) => `const ${name} = ${JSON.stringify(path)};`,
  )
  .replaceAll("export const ", "const ");
const { PRODUCTS, COLLECTIONS } = runInNewContext(
  `${productsSource}\n({PRODUCTS,COLLECTIONS})`,
);
const pathSource = read("js/paths.js")
  .replace("import.meta.env.BASE_URL", JSON.stringify(config.base))
  .replaceAll("export ", "");
const { sitePath, currentSitePath } = runInNewContext(
  `${pathSource}\n({sitePath,currentSitePath})`,
);

test("All nineteen customer/admin HTML entry points are explicit", () => {
  assert.equal(routes.length, 19);
  assert.equal(new Set(routes).size, 19);
  assert.equal(routes.filter((p) => p.startsWith("admin/")).length, 5);
});

for (const route of routes)
  test(`${route}: document, labels, scripts and exact-case local references`, () => {
    const html = read(route);
    assert.match(html, /<!doctype html>/i);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<title>.+<\/title>/s);
    assert.match(html, /<main\b/);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(new Set(ids).size, ids.length, "duplicate IDs");
    const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(
      (m) => m[1],
    );
    assert.equal(new Set(scripts).size, scripts.length, "duplicate script");
    for (const [, url] of html.matchAll(/\b(?:src|href|poster)="([^"]+)"/g)) {
      if (/^(?:#|[a-z]+:|\/\/)/i.test(url)) continue;
      const path = decodeURIComponent(url.split(/[?#]/)[0]);
      const local = path.startsWith("/")
        ? resolve("." + path)
        : resolve(dirname(route), path);
      assert.ok(existsSync(local), `${route}: ${url}`);
      assert.ok(
        readdirSync(dirname(local)).includes(local.split("/").at(-1)),
        `case mismatch: ${url}`,
      );
    }
  });

test("GE201 elements remain inspectable in Home HTML and CSS", () => {
  const html = read("index.html");
  for (const tag of ["img", "title", "h1", "p", "button", "video", "div"])
    assert.match(html, new RegExp(`<${tag}\\b`));
  const css = readdirSync("css")
    .map((f) => read(`css/${f}`))
    .join("\n");
  for (const property of [
    "color",
    "padding",
    "text-align",
    "font-family",
    "font-size",
    "width",
    "height",
  ])
    assert.match(css, new RegExp(`\\b${property}:`));
  assert.match(css, /prefers-reduced-motion/);
  assert.match(read("css/tokens.css"), /--orvea-black:\s*#000000/);
});

test("Film is deferred and lightbox is inert until opened", () => {
  const home = read("index.html");
  assert.match(home, /<video\s+preload="none"/);
  assert.doesNotMatch(home, /<video[^>]*\bautoplay\b/s);
  assert.match(read("js/home.js"), /IntersectionObserver/);
  assert.match(read("product.html"), /data-lightbox[\s\S]*?\binert\b/);
  assert.match(read("js/product.js"), /lightbox\.inert = false/);
});

test("Cart stock is shared across product variants", () => {
  const product = { id: "maison-signet", sku: "ORV-M1-R02", stock: 4 };
  const cart = [
    { ...product, size: "50", quantity: 3 },
    { ...product, size: "52", quantity: 3 },
  ];
  assert.equal(stockLimit(product), 4);
  assert.equal(productQuantityInCart(cart, product), 6);
  const reconciled = reconcileCartStock(cart);
  assert.deepEqual(
    reconciled.map(({ size, quantity }) => ({ size, quantity })),
    [
      { size: "50", quantity: 3 },
      { size: "52", quantity: 1 },
    ],
  );
  assert.equal(productQuantityInCart(reconciled, product), 4);
  assert.equal(
    productQuantityInCart(
      [...reconciled, { id: "other", sku: "ORV-OTHER", stock: 2, quantity: 2 }],
      product,
    ),
    4,
  );
});

test("Home uses the catalogue new-arrivals mode", () => {
  const home = read("index.html");
  assert.match(home, /href="\.\/shop\.html\?view=new"[\s\S]*?>Shop new arrivals</);
  assert.equal(PRODUCTS.filter((product) => product.newArrival).length, 4);
});

test("Product gallery exposes one honest local product image", () => {
  const productScript = read("js/product.js");
  assert.equal([...productScript.matchAll(/data-gallery-image=/g)].length, 1);
  assert.doesNotMatch(productScript, /product-gallery__secondary/);
});

test("Production metadata targets the GitHub Pages deployment", () => {
  const home = read("index.html");
  assert.doesNotMatch(home, /chatgpt\.site/);
  assert.match(
    home,
    /property="og:url"\s+content="https:\/\/ghadaadell\.github\.io\/orvea-luxury-jewelry\/"/,
  );
  assert.match(home, /name="twitter:image"/);
  assert.match(
    home,
    /rel="canonical"\s+href="https:\/\/ghadaadell\.github\.io\/orvea-luxury-jewelry\/"/,
  );
});

test("Every Admin page uses the shared Ghada Adel administrator identity", () => {
  const adminScript = read("js/admin.js");
  assert.match(adminScript, /<span class="admin-avatar">GA<\/span>/);
  assert.match(
    adminScript,
    /<strong>Ghada Adel<\/strong><p>Administrator<\/p>/,
  );
  assert.doesNotMatch(adminScript, /Leila Nassar|admin-avatar">LN/);
  for (const route of routes.filter((path) => path.startsWith("admin/"))) {
    const html = read(route);
    assert.match(html, /<admin-topbar><\/admin-topbar>/);
    const modulePath = html.match(/src="\/js\/(admin(?:-[^"]+)?\.js)"/)?.[1];
    assert.ok(modulePath, `${route}: missing Admin module`);
    if (modulePath !== "admin.js")
      assert.match(read(`js/${modulePath}`), /"\/js\/admin\.js"/);
  }
});

test("Primary storefront, editorial and admin text tokens meet AA contrast", () => {
  const tokens = read("css/tokens.css");
  const hex = (name) => {
    const value = tokens.match(
      new RegExp(`--${name}:\\s*(#[a-f0-9]{6})`, "i"),
    )?.[1];
    assert.ok(value, `Missing color ${name}`);
    return value
      .slice(1)
      .match(/../g)
      .map((c) => parseInt(c, 16) / 255);
  };
  const luminance = (color) =>
    color
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((v, c, i) => v + c * [0.2126, 0.7152, 0.0722][i], 0);
  const pairs = [
    ["orvea-light", "orvea-black"],
    ["orvea-soft-light", "orvea-black"],
    ["orvea-muted-light", "orvea-black"],
    ["orvea-gold", "orvea-black"],
    ["editorial-ink", "editorial-ivory"],
    ["editorial-secondary", "editorial-ivory"],
    ["editorial-muted", "editorial-ivory"],
    ["editorial-gold", "editorial-ivory"],
    ["orvea-ink", "admin-paper"],
    ["admin-muted", "admin-paper"],
    ["admin-success", "admin-status-success"],
    ["admin-error", "admin-paper"],
    ["admin-warning", "admin-paper"],
  ];
  for (const [fg, bg] of pairs) {
    const values = [luminance(hex(fg)), luminance(hex(bg))].sort(
      (a, b) => b - a,
    );
    const ratio = (values[0] + 0.05) / (values[1] + 0.05);
    assert.ok(ratio >= 4.5, `${fg} / ${bg}: ${ratio.toFixed(2)}:1`);
  }
});

test("One deployment base handles root, repository, query, hash and admin routes", () => {
  assert.equal(config.base, "/orvea-luxury-jewelry/");
  for (const base of ["/", "/orvea-luxury-jewelry/"]) {
    assert.equal(
      sitePath("/shop.html?collection=Éternité#pieces", base),
      `${base}shop.html?collection=Éternité#pieces`,
    );
    assert.equal(
      sitePath("/admin/products.html", base),
      `${base}admin/products.html`,
    );
    assert.equal(currentSitePath(`${base}shop.html`, base), "/shop.html");
    assert.equal(currentSitePath(base, base), "/index.html");
  }
  assert.equal(
    sitePath("/orvea-luxury-jewelry/cart.html"),
    "/orvea-luxury-jewelry/cart.html",
  );
  for (const url of [
    "https://example.com",
    "//example.com",
    "#main",
    "mailto:test@example.com",
  ])
    assert.equal(sitePath(url), url);
});

test("Catalog data is complete, unique and connected to local final imagery", () => {
  assert.equal(PRODUCTS.length, 10);
  assert.equal(new Set(PRODUCTS.map((p) => p.id)).size, 10);
  assert.equal(new Set(PRODUCTS.map((p) => p.image)).size, 10);
  for (const p of PRODUCTS) {
    assert.ok(p.name && p.sku && p.alt && p.description);
    assert.ok(Number.isFinite(p.price) && p.price > 0);
    assert.ok(Number.isInteger(p.stock) && p.stock >= 0);
    assert.ok(COLLECTIONS.some((c) => c.name === p.collection));
    assert.ok(existsSync("." + p.image));
  }
});

test("Saved default-image migration handles GitHub base without changing custom values", () => {
  const current = [
    {
      id: "eternite-ring",
      image: "/orvea-luxury-jewelry/assets/eternite-ring-ai-12345678.webp",
      alt: "Current ring",
    },
  ];
  const saved = [
    {
      id: "eternite-ring",
      image: "/assets/images/products/eternite-diamond-ring.jpg",
      stock: 7,
      name: "Custom name",
      alt: "Custom description",
    },
  ];
  const result = refreshCatalogImages(saved, current)[0];
  assert.equal(result.image, current[0].image);
  assert.equal(result.stock, 7);
  assert.equal(result.name, "Custom name");
  assert.equal(result.alt, "Custom description");
  assert.equal(
    saved[0].image,
    "/assets/images/products/eternite-diamond-ring.jpg",
  );
  const stale = [
    {
      id: "eternite-ring",
      image: "/orvea-luxury-jewelry/assets/eternite-ring-ai-abcdefgh.webp",
    },
  ];
  assert.equal(refreshCatalogImages(stale, current)[0].image, current[0].image);
  const custom = [
    { id: "eternite-ring", image: "https://example.com/custom.webp" },
  ];
  assert.equal(refreshCatalogImages(custom, current)[0].image, custom[0].image);
});

test("CSV quotes cells and neutralizes spreadsheet formulas", () => {
  assert.equal(csvCell("=1+1"), '"\'=1+1"');
  assert.equal(csvCell('A "quote"'), '"A ""quote"""');
  assert.ok(
    csvDocument([
      ["Order", "Total"],
      ["OV-1", 3200],
    ]).startsWith("\uFEFF"),
  );
});

test("Mist is deterministic, static and bounded", () => {
  assert.deepEqual(createMistPixels(16, 16), createMistPixels(16, 16));
  const pixels = createMistPixels(16, 16);
  assert.ok(
    [...pixels]
      .filter((_, i) => i % 4 === 3)
      .every((alpha) => alpha <= Math.round(MIST_MAX_ALPHA * 255)),
  );
  const size = mistResolution(2880, 1800);
  assert.ok(size.width <= 720 && size.height <= 560);
  assert.equal(mistResolution(0, 0), null);
});

test("Original four Salon portraits remain ordered and local", () => {
  const html = read("index.html");
  const portraits = [
    "private-salon-diamond-portrait.JPG",
    "private-salon-emerald-portrait-01.JPG",
    "private-salon-ruby-portrait.JPG",
    "private-salon-emerald-portrait-02.JPG",
  ];
  let previous = -1;
  for (const portrait of portraits) {
    const index = html.indexOf(portrait);
    assert.ok(index > previous);
    previous = index;
  }
  assert.ok(!html.includes("/private-salon/campaign/"));
});

test("No hosting plugin, server copy step or development logging is shipped", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.deepEqual(Object.keys(pkg.devDependencies), ["vite"]);
  assert.ok(!read("package-lock.json").includes("@openai/"));
  for (const file of readdirSync("js"))
    assert.doesNotMatch(read(`js/${file}`), /console\.(log|debug|table)\s*\(/);
  assert.doesNotMatch(
    read("vite.config.js"),
    /sites-vite-plugin|server\/index/,
  );
});
