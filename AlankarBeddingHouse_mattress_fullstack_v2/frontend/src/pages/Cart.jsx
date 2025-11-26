// frontend/src/pages/Cart.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function Cart({
  cart = [],
  onUpdateQty,
  onRemove,
  onClear,
  apiBase,
  token,
}) {
  const navigate = useNavigate();

  // Clean numeric price
  const cleanPrice = (p) => {
    if (!p) return 0;
    return Number(String(p).replace(/[^0-9.]/g, ""));
  };

  // Correct order value
  const orderValue = cart.reduce(
    (sum, item) =>
      sum + cleanPrice(item?.product?.price) * (Number(item?.qty) || 1),
    0
  );

  return (
    <div style={{ maxWidth: 980, margin: "20px auto", padding: 16 }}>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1>Your Cart</h1>
        <div
          style={{
            background: "#fff",
            padding: "10px 16px",
            borderRadius: 6,
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
          }}
        >
          Order Value <strong>₹{orderValue}</strong>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 320px",
          gap: 20,
          marginTop: 20,
        }}
      >
        {/* CART ITEMS */}
        <div>
          {cart.length === 0 && <p>Your cart is empty.</p>}

          {cart.map((item) => (
            <div
              key={item.product.id}
              style={{
                display: "flex",
                gap: 12,
                padding: 12,
                borderBottom: "1px solid #eee",
              }}
            >
              <img
                src={item.product.image}
                alt={item.product.name}
                style={{ width: 100, height: 100, objectFit: "cover" }}
              />

              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0 }}>{item.product.name}</h3>

                <p style={{ margin: "6px 0" }}>
                  ₹{cleanPrice(item.product.price)}
                </p>

                {/* QTY BUTTONS */}
                <div
                  style={{ display: "flex", gap: 8, alignItems: "center" }}
                >
                  <button
                    onClick={() =>
                      onUpdateQty(item.product.id, Math.max(1, item.qty - 1))
                    }
                  >
                    -
                  </button>

                  <div
                    style={{
                      padding: "6px 10px",
                      border: "1px solid #ccc",
                      borderRadius: 4,
                    }}
                  >
                    {item.qty}
                  </div>

                  <button
                    onClick={() =>
                      onUpdateQty(item.product.id, item.qty + 1)
                    }
                  >
                    +
                  </button>

                  <button
                    onClick={() => onRemove(item.product.id)}
                    style={{ marginLeft: 12 }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* SUMMARY BOX */}
        <aside
          style={{
            background: "#fff",
            padding: 16,
            borderRadius: 8,
            boxShadow: "0 1px 3px rgba(0,0,0,.1)",
          }}
        >
          <h3>Order Summary</h3>

          <p>
            Order Value: <strong>₹{orderValue}</strong>
          </p>
          <p>Shipping: Calculated at checkout</p>

          <button
            style={{
              width: "100%",
              padding: 12,
              background: "#f0c14b",
              border: "1px solid #a88734",
              borderRadius: 6,
              fontWeight: "bold",
            }}
            onClick={() => navigate("/payment")}
          >
            Proceed to Buy
          </button>

          {cart.length > 0 && (
            <button
              onClick={onClear}
              style={{
                marginTop: 10,
                width: "100%",
                padding: 10,
                background: "#ddd",
                borderRadius: 6,
              }}
            >
              Clear Cart
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
