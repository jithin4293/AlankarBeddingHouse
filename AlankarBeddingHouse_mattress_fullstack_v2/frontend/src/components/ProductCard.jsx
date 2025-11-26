// frontend/src/components/ProductCard.jsx
import React from "react";

export default function ProductCard({ product, onAddToCart }) {
  const isMattress = product.category === "Mattress";

  return (
    <div className="product-card">
      <div className="product-image-placeholder">
        {product.image ? (
          <img src={product.image} alt={product.name} />
        ) : (
          <span className="product-image-text">
            {product.category || "Product"}
          </span>
        )}
      </div>

      <div className="product-body">
        <div className="product-header">
          <h3 className="product-title">{product.name}</h3>
          {product.tag && <span className="product-tag">{product.tag}</span>}
        </div>

        <p className="product-meta">
          {isMattress
            ? `${product.size || ""} ${
                product.firmness ? `• ${product.firmness}` : ""
              } ${
                product.thickness ? `• ${product.thickness}" thick` : ""
              }`
            : product.category}
        </p>

        <p className="product-price">
          ₹{(product.price || 0).toLocaleString("en-IN")}
        </p>

        {product.rating && (
          <p className="product-rating">Rating: {product.rating}★</p>
        )}

        <button
          className="btn-primary full"
          onClick={() => onAddToCart(product)}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
