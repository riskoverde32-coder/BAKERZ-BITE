const CART_KEY = "bakerzBiteCart";

// Only ids and quantities are saved, so prices always come from the menu.
export function loadCart(products) {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY)) || [];

    return saved.flatMap(({ id, quantity }) => {
      const product = products.find((item) => item.id === id);
      return product && Number.isInteger(quantity) && quantity > 0
        ? [{ ...product, quantity }]
        : [];
    });
  } catch {
    return [];
  }
}

export function saveCart(cartItems) {
  try {
    localStorage.setItem(
      CART_KEY,
      JSON.stringify(cartItems.map(({ id, quantity }) => ({ id, quantity })))
    );
  } catch {
    // Storage can be blocked; the cart still works until the page closes.
  }
}
