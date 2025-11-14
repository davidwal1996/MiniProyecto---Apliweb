// src/pages/Dashboard.jsx
import React from "react";
import MenuCascada from "../components/MenuCascada";
import { useAuth } from "../auth/AuthContext";

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2>Bienvenido, {user?.names || "Usuario"}</h2>
        <button className="btn btn-danger" onClick={logout}>Cerrar sesión</button>
      </div>

      <MenuCascada />
    </div>
  );
}
