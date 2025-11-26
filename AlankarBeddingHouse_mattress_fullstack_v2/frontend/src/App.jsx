// frontend/src/App.jsx
import React, { useEffect, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Products from "./pages/Products";
import Cart from "./pages/Cart";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Admin from "./pages/Admin";
import ProtectedRoute from "./components/ProtectedRoute";
import Payment from "./pages/Payment";

const API_BASE = "http://127.0.0.1:5000";

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");
  const [cart, setCart] = useState([]);

  const navigate = useNavigate();

  // LOAD USER + CART
  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    const storedCart = localStorage.getItem("cart");

    if (storedToken && storedUser) {
      setToken(storedToken);
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser(null);
      }
    }

    if (storedCart) {
      try {
        setCart(JSON.parse(storedCart));
      } catch {
        setCart([]);
      }
    }
  }, []);

  // SAVE AUTH
  function saveAuth(newUser, newToken) {
    setUser(newUser);
    setToken(newToken);

    if (newUser && newToken) {
      localStorage.setItem("user", JSON.stringify(newUser));
      localStorage.setItem("token", newToken);
    } else {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    }
  }

  // LOGOUT
  function handleLogout() {
    saveAuth(null, "");
    setCart([]);
    localStorage.removeItem("cart");
    navigate("/");
  }

  // -------------------------------
  // FIXED CART FUNCTIONS
  // -------------------------------

  // ADD TO CART — CORRECT
  function addToCart(product) {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");

    const existing = cart.find((item) => item.product.id === product.id);

    let updatedCart;
    if (existing) {
      updatedCart = cart.map((item) =>
        item.product.id === product.id
          ? { ...item, qty: item.qty + 1 }
          : item
      );
    } else {
      updatedCart = [...cart, { product, qty: 1 }];
    }

    localStorage.setItem("cart", JSON.stringify(updatedCart));
    setCart(updatedCart);
  }

  // UPDATE QTY — CORRECT
  function updateCartQuantity(productId, qty) {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }

    const cart = JSON.parse(localStorage.getItem("cart") || "[]");

    const updatedCart = cart.map((item) =>
      item.product.id === productId ? { ...item, qty } : item
    );

    localStorage.setItem("cart", JSON.stringify(updatedCart));
    setCart(updatedCart);
  }

  // REMOVE FROM CART — CORRECT
  function removeFromCart(productId) {
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");

    const updatedCart = cart.filter(
      (item) => item.product.id !== productId
    );

    localStorage.setItem("cart", JSON.stringify(updatedCart));
    setCart(updatedCart);
  }

  // CLEAR CART — CORRECT
  function clearCart() {
    localStorage.setItem("cart", "[]");
    setCart([]);
  }

  // CART COUNT
  const cartCount = cart.reduce((sum, item) => sum + (item.qty || 0), 0);

  return (
    <div className="app-root">
      <Navbar user={user} cartCount={cartCount} onLogout={handleLogout} />

      <main className="page-container">
        <Routes>
          <Route
            path="/"
            element={<Home onExplore={() => navigate("/products")} />}
          />

          <Route
            path="/products"
            element={<Products apiBase={API_BASE} onAddToCart={addToCart} />}
          />

          <Route
            path="/cart"
            element={
              <ProtectedRoute user={user} redirectTo="/login">
                <Cart
                  cart={cart}
                  onUpdateQty={updateCartQuantity}
                  onRemove={removeFromCart}
                  onClear={clearCart}
                  apiBase={API_BASE}
                  token={token}
                />
              </ProtectedRoute>
            }
          />

          {/* PAYMENT PAGE */}
          <Route
            path="/payment"
            element={
              <ProtectedRoute user={user} redirectTo="/login">
                <Payment />
              </ProtectedRoute>
            }
          />

          <Route
            path="/login"
            element={
              <Login apiBase={API_BASE} onLoginSuccess={saveAuth} user={user} />
            }
          />

          <Route
            path="/register"
            element={
              <Register apiBase={API_BASE} onLoginSuccess={saveAuth} user={user} />
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedRoute
                user={user}
                redirectTo="/login"
                requireAdmin={true}
              >
                <Admin apiBase={API_BASE} token={token} />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
