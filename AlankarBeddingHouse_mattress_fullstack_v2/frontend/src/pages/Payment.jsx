// frontend/src/pages/Payment.jsx
import React, { useState, useEffect } from "react";

// ---------------------------
// SAFE JSON PARSER
// ---------------------------
function safeJSON(value, fallback) {
  try {
    if (!value) return fallback;
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

// Clean price formatter
function cleanPrice(p) {
  return Number(String(p || "0").replace(/[^0-9]/g, ""));
}

export default function Payment() {
  const [step, setStep] = useState("address");
  const [amount, setAmount] = useState(0);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });

  // ---------------------------
  // LOAD CART & COMPUTE TOTAL
  // ---------------------------
  useEffect(() => {
    const rawCart = localStorage.getItem("cart");
    const cart = safeJSON(rawCart, []);

    let total = 0;
    cart.forEach((item) => {
      const price = cleanPrice(item?.product?.price);
      total += price * (item?.qty || 1);
    });

    setAmount(total);
  }, []);

  // Handle input field change
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // ---------------------------
  // SAVE ORDER (COD or Paid)
  // ---------------------------
  async function saveOrder(status, payment_id = "", order_id = "") {
    const cart = safeJSON(localStorage.getItem("cart"), []);

    await fetch("http://127.0.0.1:5000/api/payment/save-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        items: cart,
        customer: form,
        status,
        payment_id,
        order_id,
      }),
    });

    // Clear local cart
    localStorage.removeItem("cart");

    setStep("success");
  }

  // ---------------------------
  // START PAYMENT PROCESS
  // ---------------------------
  const startPayment = async () => {
    try {
      // Create Razorpay Order
      const res = await fetch(
        "http://127.0.0.1:5000/api/payment/create-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ amount }),
        }
      );

      const data = await res.json();
      const order = data.order;

      if (!data.success || !order || !order.id) {
        alert("Failed to create Razorpay order");
        return;
      }

      const options = {
        key: "rzp_test_RiPtwGAWolCwFj",
        amount: order.amount,
        currency: "INR",
        name: "Alankar Bedding House",
        description: "Order Payment",
        order_id: order.id,

        handler: async function (response) {
          // Verify payment signature
          const verifyRes = await fetch(
            "http://127.0.0.1:5000/api/payment/verify",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(response),
            }
          );

          const verify = await verifyRes.json();

          if (verify.success) {
            saveOrder(
              "PAID",
              response.razorpay_payment_id,
              response.razorpay_order_id
            );
          } else {
            alert("Payment verification failed");
          }
        },

        prefill: {
          name: form.name,
          contact: form.phone,
        },

        theme: {
          color: "#3399cc",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Payment Error:", err);
      alert("Payment failed");
    }
  };

  // ---------------------------
  // CONTINUE TO PAYMENT STEP
  // ---------------------------
  const proceedToPayment = () => {
    if (!form.name || !form.phone || !form.address) {
      alert("Please fill all required fields");
      return;
    }
    setStep("payment");
  };

  return (
    <div style={{ maxWidth: 600, margin: "20px auto", padding: 16 }}>
      <h1>Checkout</h1>

      {/* STEP 1 — ADDRESS */}
      {step === "address" && (
        <>
          <h2>Shipping Address</h2>

          {["name", "phone", "address", "city", "pincode"].map((field) => (
            <input
              key={field}
              name={field}
              placeholder={field.toUpperCase()}
              value={form[field]}
              onChange={handleChange}
              style={{ width: "100%", marginBottom: 10 }}
            />
          ))}

          <button
            onClick={proceedToPayment}
            style={{
              width: "100%",
              padding: 12,
              background: "#f0c14b",
              borderRadius: 6,
              fontWeight: "bold",
            }}
          >
            Continue to Payment
          </button>
        </>
      )}

      {/* STEP 2 — PAYMENT */}
      {step === "payment" && (
        <>
          <h2>Total Amount: ₹{amount}</h2>

          <button
            onClick={startPayment}
            style={{
              width: "100%",
              padding: 12,
              background: "#3399cc",
              color: "white",
              borderRadius: 6,
            }}
          >
            Pay with Razorpay
          </button>

          <button
            onClick={() => saveOrder("COD")}
            style={{
              width: "100%",
              padding: 12,
              background: "#444",
              color: "white",
              borderRadius: 6,
              marginTop: 10,
            }}
          >
            Cash on Delivery
          </button>
        </>
      )}

      {/* STEP 3 — SUCCESS */}
      {step === "success" && (
        <div style={{ textAlign: "center" }}>
          <h2>Order Successful 🎉</h2>
          <p>Your order has been placed.</p>

          <button
            onClick={() => (window.location = "/")}
            style={{
              marginTop: 20,
              padding: 10,
              background: "#2196F3",
              color: "white",
              borderRadius: 6,
            }}
          >
            Go Home
          </button>
        </div>
      )}
    </div>
  );
}
