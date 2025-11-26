// frontend/src/pages/Products.jsx
import React, { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";

export default function Products({ apiBase, onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError("");

      try {
        // ⭐ If category = All → no filter
        const url =
          category === "All"
            ? `${apiBase}/api/products`
            : `${apiBase}/api/products?category=${encodeURIComponent(category)}`;

        const res = await fetch(url);
        const data = await res.json();

        const fixed = Array.isArray(data)
          ? data.map((p) => ({
              ...p,
              id: p.id || p._id,
            }))
          : [];

        setProducts(fixed);
      } catch (e) {
        console.error(e);
        setError("Failed to load products.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [apiBase, category]);

  const categories = [
    "All",
    "Mattress",
    "Pillow",
    "Pillow Cover",
    "Mattress Cover",
    "Window Curtain",
    "Door Curtain",
    "Carpet",
    "Door Mat",
  ];

  return (
    <section className="page">
      <div className="page-header">
        <h2>Our Products</h2>
        <p>Select from mattresses, pillows, protectors, curtains and more.</p>
      </div>

      <div className="filters">
        {categories.map((cat) => (
          <button
            key={cat}
            className={cat === category ? "filter-chip active" : "filter-chip"}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading && <p className="info-text">Loading products...</p>}
      {error && <p className="error-text">{error}</p>}

      <div className="product-grid">
        {!loading &&
          !error &&
          products.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onAddToCart={onAddToCart}
            />
          ))}

        {!loading && !error && products.length === 0 && (
          <p className="info-text">No products found.</p>
        )}
      </div>
    </section>
  );
}
