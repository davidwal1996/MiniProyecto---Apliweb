// src/pages/Welcome.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Welcome() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="container mt-5 text-center">
      <h2>Bienvenido al Sistema de Gestión</h2>
      <p className="mt-3">
        Has iniciado sesión como <strong>{user?.names || "Administrador"}</strong>.
      </p>
      <div className="mt-4">
        <button
          className="btn btn-primary me-2"
          onClick={() => navigate("/dashboard")}
        >
          Ir al Panel Principal
        </button>
        <button className="btn btn-danger" onClick={logout}>
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
}
