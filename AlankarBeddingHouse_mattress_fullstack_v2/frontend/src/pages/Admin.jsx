// frontend/src/pages/Admin.jsx
import React, { useEffect, useState } from "react";

export default function Admin({ apiBase, token }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    name: "",
    price: "",
    category: "Mattress",
    description: "",
    image: "",
  });
  const [message, setMessage] = useState("");

  async function loadProducts() {
    try {
      const res = await fetch(`${apiBase}/api/products`);
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  }

  async function handleAdd(e) {
    e.preventDefault();
    setMessage("");
    try {
      const res = await fetch(`${apiBase}/api/admin/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name,
          price: form.price,
          category: form.category,
          description: form.description,
          image: form.image,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to add product");
      }
      setMessage("Product added.");
      setForm({
        name: "",
        price: "",
        category: "Mattress",
        description: "",
        image: "",
      });
      loadProducts();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <h2>Admin – Products</h2>
        <p className="info-text">
          Add or view products for Alankar Bedding House.
        </p>
      </div>

      <form className="form" onSubmit={handleAdd}>
        <label>
          Name
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Price (₹)
          <input
            name="price"
            value={form.price}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Category
          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option>Mattress</option>
            <option>Pillow</option>
            <option>Pillow Cover</option>
            <option>Mattress Cover</option>
            <option>Window Curtain</option>
            <option>Door Curtain</option>
            <option>Carpet</option>
            <option>Door Mat</option>
          </select>
        </label>
        <label>
          Image URL or Path
          <input
            name="image"
            value={form.image}
            onChange={handleChange}
            placeholder="/images/your-image.jpg or https://..."
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
          />
        </label>
        <button className="btn-primary full" type="submit">
          Add Product
        </button>
        {message && <p className="info-text">{message}</p>}
      </form>

      <h3 style={{ marginTop: "2rem" }}>Existing Products</h3>
      <ul className="admin-product-list">
        {products.map(p => (
          <li key={p.id}>
            {p.name} – ₹{(p.price || 0).toLocaleString("en-IN")} ({p.category})
          </li>
        ))}
      </ul>
    </section>
  );
}
