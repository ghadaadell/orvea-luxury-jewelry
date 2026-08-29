import { sitePath } from "./paths.js";
import { formatPrice, readState, showToast, writeState } from "/js/app.js";
import { productQuantityInCart, stockLimit } from "./cart-stock.js";

const shell = document.querySelector("[data-cart-shell]");
function render() {
  const cart = readState("cart");
  if (!cart.length) {
    shell.innerHTML = `<section class="empty-state section"><h2>Your bag is awaiting its first piece.</h2><p>Explore the collection and begin a selection that feels entirely your own.</p><a class="button" href="${sitePath("/shop.html")}">Explore jewelry</a></section>`;
    return;
  }
  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const lineItems = cart
    .map(
      (item, index) =>
        `<article class="cart-item"><img src="${item.image}" alt="${item.alt}"><div class="cart-item__details"><p class="eyebrow">${item.collection || "ORVÉA"}</p><h2>${item.name}</h2><p>${item.material}${item.size ? ` · Size ${item.size}` : ""}</p><div class="quantity-control" aria-label="Quantity for ${item.name}"><button type="button" data-quantity="minus" data-index="${index}" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button type="button" data-quantity="plus" data-index="${index}" aria-label="Increase quantity">+</button></div><button class="remove-button" type="button" data-remove="${index}">Remove</button></div><p class="cart-item__price">${formatPrice(item.price * item.quantity)}</p></article>`,
    )
    .join("");
  shell.innerHTML = `<div class="cart-layout"><section aria-label="Bag items">${lineItems}</section><aside class="order-summary"><h2>Order Summary</h2><div class="summary-row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div><div class="summary-row"><span>Insured delivery</span><span>Complimentary</span></div><div class="summary-row"><span>Gift packaging</span><span>Included</span></div><div class="summary-row summary-row--total"><span>Total</span><span>${formatPrice(subtotal)}</span></div><p>Estimated delivery: 2–5 business days.</p><a class="button" href="${sitePath("/checkout.html")}">Proceed to Checkout</a></aside></div>`;
}

shell.addEventListener("click", (event) => {
  const cart = readState("cart");
  const index = Number(
    event.target.dataset.index ?? event.target.dataset.remove,
  );
  let changed = false;
  if (event.target.matches("[data-remove]")) {
    cart.splice(index, 1);
    changed = true;
  }
  if (event.target.dataset.quantity === "plus") {
    const item = cart[index];
    const stock = stockLimit(item);
    if (productQuantityInCart(cart, item) >= stock)
      showToast(
        `All ${stock} available ${item.name} ${stock === 1 ? "piece is" : "pieces are"} already in your bag.`,
      );
    else {
      item.quantity += 1;
      changed = true;
    }
  }
  if (event.target.dataset.quantity === "minus") {
    cart[index].quantity -= 1;
    if (cart[index].quantity <= 0) cart.splice(index, 1);
    changed = true;
  }
  if (changed) {
    writeState("cart", cart);
    render();
  }
});
render();
