import { defineConfig } from "vite";

export default defineConfig({
  base: "/orvea-luxury-jewelry/",
  build: {
    rollupOptions: {
      input: [
        "index.html",
        "shop.html",
        "collections.html",
        "product.html",
        "cart.html",
        "checkout.html",
        "login.html",
        "register.html",
        "reset-password.html",
        "wishlist.html",
        "search.html",
        "about.html",
        "contact.html",
        "policies.html",
        "admin/index.html",
        "admin/products.html",
        "admin/orders.html",
        "admin/customers.html",
        "admin/inventory.html",
      ],
    },
  },
});
