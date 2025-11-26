// frontend/src/pages/Home.jsx
import React from "react";
import { Link } from "react-router-dom";

export default function Home({ onExplore }) {
  return (
    <section className="home-hero">
      <div className="home-hero-content">
        <h1>Sleep Better</h1>
        <p>
          Premium mattresses, soft pillows, elegant curtains, cozy carpets and more –
          everything you need for a comfortable home in one place.
        </p>
        <div className="home-hero-actions">
          <button className="btn-primary" onClick={onExplore}>
            Browse Products
          </button>
          <Link to="/cart" className="btn-outline">
            View Cart
          </Link>
        </div>
        <ul className="home-hero-tags">
          <li>Orthopedic Mattresses</li>
          <li>Memory Foam Pillows</li>
          <li>Window & Door Curtains</li>
          <li>Carpets & Door Mats</li>
        </ul>
      </div>
    </section>
  );
}
