// src/pages/Login.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login({ apiBase, onLoginSuccess, user }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const res = await fetch(`${apiBase}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.message || "Login failed");
      return;
    }

    // Store login
    onLoginSuccess(
      { phone: phone, role: data.role },
      data.token
    );

    // Redirect to admin if admin
    if (data.role === "admin") navigate("/admin");
    else navigate("/");
  }

  return (
    <section className="page narrow">
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Phone
          <input
            type="text"
            value={phone}
            autoComplete="username"
            onChange={e => setPhone(e.target.value)}
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            autoComplete="current-password"
            onChange={e => setPassword(e.target.value)}
          />
        </label>

        {error && <p className="error-text">{error}</p>}

        <button className="btn-primary">Login</button>
      </form>
    </section>
  );
}
