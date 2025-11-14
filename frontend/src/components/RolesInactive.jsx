import React, { useEffect, useState } from "react";
import { apiGetRolesAll, apiReactivateRole } from "../api";

export default function RolesInactive({ onClose }) {
  const [roles, setRoles] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const r = await apiGetRolesAll();
    setRoles(r.data.filter((x) => x.estado === false));
  }

  async function handleReactivate(id) {
    await apiReactivateRole(id);
    loadData();
  }

  return (
    <div className="custom-backdrop">
      <div className="modal d-block">
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="d-flex justify-content-between">
            <h4>Roles Inactivos</h4>
            <button className="btn-close" onClick={onClose}></button>
            </div>

            <ul className="list-group">
            {roles.map((r) => (
                <li key={r.id} className="list-group-item d-flex justify-content-between">
                {r.name}
                <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleReactivate(r.id)}
                >
                    Reactivar
                </button>
                </li>
            ))}
            </ul>
        </div>
        </div>          

      </div>
    </div>
  );
}
