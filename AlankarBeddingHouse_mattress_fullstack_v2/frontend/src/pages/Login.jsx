
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login({ apiBase, onLoginSuccess }) {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    const res = await fetch(`${apiBase}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailOrPhone, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || data.message || "Login failed");
      return;
    }

    onLoginSuccess({ emailOrPhone, role: data.role }, data.token);

    if (data.role === "admin") navigate("/admin");
    else navigate("/");
  }

  return (
    <section
      className="login-page"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "70vh",
        background: "#f2f2f2",
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: "30px",
          width: "360px",
          borderRadius: "8px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
        }}
      >
        <h2 style={{ marginBottom: "20px" }}>Sign in or create account</h2>

        <form onSubmit={handleSubmit}>
          <label style={{ display: "block", marginBottom: 8 }}>
            Mobile number or email
            <input
              type="text"
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              style={{ width: "100%", padding: "8px", marginTop: "6px" }}
              autoComplete="username"
            />
          </label>

          <label style={{ display: "block", marginTop: 12 }}>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ width: "100%", padding: "8px", marginTop: "6px" }}
              autoComplete="current-password"
            />
          </label>

          {error && (
            <p style={{ color: "red", marginTop: 10, marginBottom: 0 }}>{error}</p>
          )}

          <button
            style={{
              marginTop: 18,
              width: "100%",
              background: "#f0c14b",
              border: "1px solid #a88734",
              padding: "10px",
              borderRadius: "6px",
              fontWeight: "bold",
            }}
          >
            Continue
          </button>
        </form>
      </div>
    </section>
  );
}
