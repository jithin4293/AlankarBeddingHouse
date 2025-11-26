// frontend/src/pages/Cart.jsx
import React, { useState } from "react";

export default function Cart({
  cart,
  onUpdateQty,
  onRemove,
  onClear,
  apiBase,
  token,
}) {
  const [placing, setPlacing] = useState(false);
  const [message, setMessage] = useState("");

  const total = cart.reduce(
    (sum, item) => sum + (item.product.price || 0) * item.quantity,
    0
  );

  async function placeCodOrder() {
    if (!cart.length) {
      setMessage("Cart is empty.");
      return;
    }
    setMessage("");
    setPlacing(true);
    try {
      const body = {
        items: cart.map(item => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
        address: {
          line1: "Address to be updated",
          city: "",
          pincode: "",
        },
        paymentMode: "COD",
      };
      const res = await fetch(`${apiBase}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Order failed");
      }
      setMessage(
        `Order placed successfully! Order ID: ${data.orderId}, Total: ₹${data.totalAmount}`
      );
      onClear();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setPlacing(false);
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <h2>Your Cart</h2>
      </div>

      {!cart.length && (
        <p className="info-text">Your cart is empty. Add some products!</p>
      )}

      {cart.length > 0 && (
        <>
          <div className="cart-list">
            {cart.map(item => (
              <div key={item.product.id} className="cart-item">
                <div className="cart-item-main">
                  <h3>{item.product.name}</h3>
                  <p className="cart-item-meta">
                    {item.product.category} · ₹
                    {(item.product.price || 0).toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="cart-item-controls">
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={e =>
                      onUpdateQty(
                        item.product.id,
                        parseInt(e.target.value || "1", 10)
                      )
                    }
                  />
                  <button
                    className="btn-outline"
                    onClick={() => onRemove(item.product.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <p>
              Total:{" "}
              <span className="cart-total">
                ₹{total.toLocaleString("en-IN")}
              </span>
            </p>
            <button
              className="btn-primary"
              onClick={placeCodOrder}
              disabled={placing}
            >
              {placing ? "Placing Order..." : "Place COD Order"}
            </button>
            <button className="btn-text" onClick={onClear}>
              Clear Cart
            </button>
          </div>
        </>
      )}

      {message && <p className="info-text">{message}</p>}
    </section>
  );
}
