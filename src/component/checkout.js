import { useState } from "react";
import "./checkout.css";
import { openEmail } from "../email";
import { siteInfo } from "../siteInfo";

function Checkout({ cartItems, cartSubtotal, onBack, onClear }) {
  const [opened, setOpened] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);

    openEmail(`Order from ${form.get("name")}`, [
      "Hello Bakerz Bite, I would like to order:",
      "",
      ...cartItems.map(
        (item) =>
          `${item.quantity} x ${item.name} - KSh ${(
            item.price * item.quantity
          ).toLocaleString("en-KE")}`
      ),
      "",
      `Subtotal: KSh ${cartSubtotal.toLocaleString("en-KE")}`,
      "",
      `Name: ${form.get("name")}`,
      `Phone: ${form.get("phone")}`,
      `Notes: ${form.get("notes") || "None"}`,
    ]);

    setOpened(true);
  }

  return (
    <form className="checkout-form" onSubmit={handleSubmit}>
      <p>
        Fill in your details and we'll prepare an email with your order.
        Send it, and we will reply to confirm availability, payment and
        collection or delivery.
      </p>

      <div className="form-group">
        <label htmlFor="order-name">Your Name</label>
        <input id="order-name" name="name" type="text" required />
      </div>

      <div className="form-group">
        <label htmlFor="order-phone">Phone Number</label>
        <input id="order-phone" name="phone" type="tel" required />
      </div>

      <div className="form-group">
        <label htmlFor="order-notes">Notes (optional)</label>
        <textarea id="order-notes" name="notes" rows="3" maxLength="400" />
      </div>

      <button type="submit" className="cart-checkout-button">
        Prepare Order Email
      </button>

      {opened && (
        <p className="form-notice" role="status">
          Your email app should now be open. Your order is only placed once
          you send that email. If nothing opened, email your order to{" "}
          {siteInfo.email}.
        </p>
      )}

      <button type="button" className="checkout-secondary" onClick={onBack}>
        Back to cart
      </button>

      {opened && (
        <button type="button" className="checkout-secondary" onClick={onClear}>
          I've sent it, clear my cart
        </button>
      )}
    </form>
  );
}

export default Checkout;
