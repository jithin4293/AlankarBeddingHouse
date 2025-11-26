// frontend/src/components/Navbar.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function Navbar({ user, cartCount, onLogout }) {
  const location = useLocation();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo">
          <span className="logo-main">Alankar Bedding House</span>
          <span className="logo-sub">Mattresses • Pillows • Curtains</span>
        </Link>

        <nav className="nav-links">
          <Link
            to="/"
            className={location.pathname === "/" ? "nav-link active" : "nav-link"}
          >
            Home
          </Link>
          <Link
            to="/products"
            className={
              location.pathname.startsWith("/products")
                ? "nav-link active"
                : "nav-link"
            }
          >
            Products
          </Link>
          <Link
            to="/cart"
            className={
              location.pathname.startsWith("/cart")
                ? "nav-link active"
                : "nav-link"
            }
          >
            Cart
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </Link>
          {user?.role === "admin" && (
            <Link
              to="/admin"
              className={
                location.pathname.startsWith("/admin")
                  ? "nav-link active"
                  : "nav-link"
              }
            >
              Admin
            </Link>
          )}
        </nav>

        <div className="nav-right">
          {user ? (
            <>
              <span className="nav-user">Hi, {user.phone}</span>
              <button className="btn-outline" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline">
                Login
              </Link>
              <Link to="/register" className="btn-primary">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
