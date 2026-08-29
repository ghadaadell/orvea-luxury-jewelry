export function cartStockKey(item) {
  if (item?.sku) return `sku:${item.sku}`;
  return `id:${item?.id || ""}`;
}

export function stockLimit(item) {
  const value = Number(item?.stock);
  return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : Infinity;
}

export function productQuantityInCart(cart, product) {
  const key = cartStockKey(product);
  return cart.reduce(
    (total, item) =>
      cartStockKey(item) === key
        ? total + Math.max(0, Math.floor(Number(item.quantity) || 0))
        : total,
    0,
  );
}

export function reconcileCartStock(cart) {
  const usedByProduct = new Map();
  const reconciled = [];

  for (const item of cart) {
    const quantity = Math.max(0, Math.floor(Number(item.quantity) || 0));
    if (!quantity) continue;
    const key = cartStockKey(item);
    const used = usedByProduct.get(key) || 0;
    const limit = stockLimit(item);
    const available = limit === Infinity ? quantity : Math.max(0, limit - used);
    const accepted = Math.min(quantity, available);
    if (!accepted) continue;
    reconciled.push({ ...item, quantity: accepted });
    usedByProduct.set(key, used + accepted);
  }

  return reconciled;
}
