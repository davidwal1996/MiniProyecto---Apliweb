import React, { useEffect, useState } from "react";
import { apiGetDocTypesAll, apiReactivateDocType } from "../api";

export default function DocTypesInactive({ onClose }) {
  const [docs, setDocs] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const r = await apiGetDocTypesAll();
    setDocs(r.data.filter((x) => x.estado === false));
  }

  async function handleReactivate(id) {
    await apiReactivateDocType(id);
    loadData();
  }

  return (
    <div className="custom-backdrop">
      <div className="modal d-block">
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
    

            <div className="d-flex justify-content-between align-items-center mb-3">
            <h4>Tipos de Documento Inactivos</h4>
            <button className="btn-close" onClick={onClose}></button>
            </div>

            <ul className="list-group">
            {docs.map((d) => (
                <li key={d.id} className="list-group-item d-flex justify-content-between">
                <span>
                    <strong>{d.code}</strong> - {d.name}
                </span>

                <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleReactivate(d.id)}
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
