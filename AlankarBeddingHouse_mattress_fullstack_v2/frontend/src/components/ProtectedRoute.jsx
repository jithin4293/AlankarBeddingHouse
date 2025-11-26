// frontend/src/components/ProtectedRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({
  user,
  requireAdmin = false,
  redirectTo = "/login",
  children,
}) {
  const location = useLocation();

  // If user not logged in → go to login, but remember redirected path
  if (!user) {
    return (
      <Navigate
        to={redirectTo}
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  // If admin only route and user not admin
  if (requireAdmin && user.role !== "admin") {
    return (
      <div style={{ padding: "30px", textAlign: "center" }}>
        <h2>Access Denied</h2>
        <p>You must be an admin to view this page.</p>
      </div>
    );
  }

  return children;
}
