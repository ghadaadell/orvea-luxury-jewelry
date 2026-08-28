import { sitePath } from "./paths.js";
import { formatPrice, readState, writeState } from "/js/app.js";

const cart = readState("cart");
const layout = document.querySelector(".cart-layout");
const progress = [...document.querySelectorAll(".checkout-progress li")];

if (!cart.length) {
  progress[0]?.classList.remove("is-complete");
  progress[0]?.setAttribute("aria-current", "step");
  progress[1]?.removeAttribute("aria-current");
  layout.innerHTML = `<section class="empty-state empty-state--wide"><h2>Your bag is currently empty.</h2><p>Select a piece before continuing to delivery details.</p><a class="button" href="${sitePath("/shop.html")}">Explore jewelry</a></section>`;
} else {
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const summary = document.querySelector("[data-checkout-summary]");
  summary.innerHTML = `<h2>Your Order</h2>${cart.map((item) => `<div class="summary-row"><span>${item.name} × ${item.quantity}</span><span>${formatPrice(item.price * item.quantity)}</span></div>`).join("")}<div class="summary-row"><span>Insured delivery</span><span>Complimentary</span></div><div class="summary-row summary-row--total"><span>Total</span><span>${formatPrice(subtotal)}</span></div><p>No payment details are requested in this demonstration.</p>`;

  document
    .querySelector("[data-checkout-form]")
    .addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      const orderId = `OV-${Math.floor(100000 + Math.random() * 899999)}`;
      writeState("cart", []);
      progress[1]?.classList.add("is-complete");
      progress[1]?.removeAttribute("aria-current");
      progress[2]?.setAttribute("aria-current", "step");
      layout.innerHTML = `<section class="checkout-confirmation" aria-live="polite"><p class="eyebrow">Demonstration Confirmed</p><h2 tabindex="-1">Thank you. Your selection is reserved.</h2><p>Reference ${orderId} confirms this academic demonstration order. No payment was processed and no personal information was transmitted.</p><a class="button" href="${sitePath("/shop.html")}">Continue Exploring</a></section>`;
      layout.querySelector("h2")?.focus();
    });
}
