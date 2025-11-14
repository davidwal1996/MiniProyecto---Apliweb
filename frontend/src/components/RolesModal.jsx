import React, { useEffect, useState } from "react";
import {
  apiGetRoles,
  apiAddRole,
  apiDeleteRole,
  apiGetRolesAll,
  apiReactivateRole,
} from "../api";

export default function RolesModal({ onClose, onShowInactive }) {
  const [roles, setRoles] = useState([]);
  const [name, setName] = useState("");

  useEffect(() => {
    loadRoles();
  }, []);

  async function loadRoles() {
    const r = await apiGetRoles();
    setRoles(r.data);
  }

  async function handleAdd() {
    if (!name.trim()) return alert("Nombre requerido");

    try {
      await apiAddRole({ name });
      setName("");
      loadRoles();
    } catch (e) {
      const msg = e?.response?.data?.error || "Error al crear";
      alert(msg);
    }
  }

  async function handleDelete(id) {
    if (!confirm("¿Seguro que desea desactivar este rol?")) return;

    await apiDeleteRole(id);
    loadRoles();
  }

  return (
    <div className="custom-backdrop">
      <div className="modal d-block">
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
    
            {/* HEADER */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4>Roles Activos</h4>
              <button className="btn-close" onClick={onClose}></button>
            </div>

            {/* LISTA */}
            <ul className="list-group mb-3">
              {roles.map((r) => (
                <li key={r.id} className="list-group-item d-flex justify-content-between">
                  {r.name}
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(r.id)}
                  >
                    Desactivar
                  </button>
                </li>
              ))}
            </ul>

            {/* AGREGAR */}
            <input
              className="form-control mb-2"
              placeholder="Nuevo rol"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button className="btn btn-success w-100 mb-3" onClick={handleAdd}>
              Agregar Rol
            </button>

            <button className="btn btn-outline-secondary w-100" onClick={onShowInactive}>
              Ver Roles Inactivos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
