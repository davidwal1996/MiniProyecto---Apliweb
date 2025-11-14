import React, { useEffect, useState } from "react";
import {
  apiGetDocTypes,
  apiAddDocType,
  apiDeleteDocType,
  apiGetDocTypesAll,
} from "../api";

export default function DocTypesModal({ onClose, onShowInactive }) {
  const [docs, setDocs] = useState([]);
  const [form, setForm] = useState({ code: "", name: "" });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const r = await apiGetDocTypes();
    setDocs(r.data);
  }

  async function handleAdd() {
    if (!form.code.trim() || !form.name.trim()) {
      return alert("Debe llenar código y nombre");
    }

    try {
      await apiAddDocType(form);
      setForm({ code: "", name: "" });
      loadData();
    } catch (e) {
      alert(e?.response?.data?.error || "Error al agregar");
    }
  }

  async function handleDelete(id) {
    if (!confirm("¿Seguro que desea desactivar este tipo de documento?"))
      return;

    await apiDeleteDocType(id);
    loadData();
  }

  return (
    <div className="custom-backdrop">
      <div className="modal d-block">
        <div className="modal-dialog modal-lg">
          <div className="modal-content">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4>Tipos de Documento</h4>
              <button className="btn-close" onClick={onClose}></button>
            </div>

            <ul className="list-group mb-3">
              {docs.map((d) => (
                <li
                  key={d.id}
                  className="list-group-item d-flex justify-content-between"
                >
                  <span>
                    <strong>{d.code}</strong> - {d.name}
                  </span>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(d.id)}
                  >
                    Desactivar
                  </button>
                </li>
              ))}
            </ul>

            <h6 className="fw-bold">Nuevo Tipo de Documento</h6>

            <input
              className="form-control mb-2"
              placeholder="Código"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
            />

            <input
              className="form-control mb-2"
              placeholder="Nombre"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />

            <button className="btn btn-success w-100 mb-3" onClick={handleAdd}>
              Agregar
            </button>

            <button
              className="btn btn-outline-secondary w-100"
              onClick={onShowInactive}
            >
              Ver Inactivos
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


