// src/components/UsersModal.jsx
import React, { useEffect, useState } from "react";
import {
  apiGetUsers,
  apiGetRoles,
  apiGetDocTypes,
  apiAddUser,
} from "../api";

export default function UsersModal({ onClose }) {
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [docs, setDocs] = useState([]);

  const [form, setForm] = useState({
    login: "",
    password: "",
    names: "",
    surnames: "",
    docTypeId: "",
    docNumber: "",
    gender: "M",
    email: "",
    phone: "",
    roleId: "",
    birthDate: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [u, r, d] = await Promise.all([
      apiGetUsers(),
      apiGetRoles(),
      apiGetDocTypes(),
    ]);
    setUsers(u.data);
    setRoles(r.data);
    setDocs(d.data);
  }

  async function handleAdd() {
    if (!form.login.trim() || !form.password.trim() || !form.names.trim()) {
      return alert("Todos los campos obligatorios deben ser llenados");
    }

    await apiAddUser(form);
    await loadData();

    setForm({
      login: "",
      password: "",
      names: "",
      surnames: "",
      docTypeId: "",
      docNumber: "",
      gender: "M",
      email: "",
      phone: "",
      roleId: "",
      birthDate: "",
    });
  }

  return (
    <div className="custom-backdrop">
      <div className="modal d-block">
        <div className="modal-dialog modal-lg">
          <div className="modal-content">

            {/* HEADER */}
            <div className="modal-header">
              <h5 className="m-0">Gestión de Usuarios</h5>
              <button className="btn-close" onClick={onClose}></button>
            </div>

            {/* BODY */}
            <div className="modal-body">

              {/* LISTA DE USUARIOS */}
              <h6 className="fw-bold">Usuarios Registrados</h6>
              <div className="table-responsive mb-3">
                <table className="table table-sm table-striped">
                  <thead>
                    <tr>
                      <th>Login</th>
                      <th>Nombre</th>
                      <th>Rol</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td>{u.login}</td>
                        <td>{u.names}</td>
                        <td>{u.roleName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* NUEVO USUARIO */}
              <h6 className="fw-bold">Nuevo Usuario</h6>

              <input
                className="form-control mb-2"
                placeholder="Login"
                value={form.login}
                onChange={(e) =>
                  setForm({ ...form, login: e.target.value })
                }
              />

              <input
                className="form-control mb-2"
                placeholder="Contraseña"
                type="password"
                value={form.password}
                onChange={(e) =>
                  setForm({ ...form, password: e.target.value })
                }
              />

              <input
                className="form-control mb-2"
                placeholder="Nombres"
                value={form.names}
                onChange={(e) =>
                  setForm({ ...form, names: e.target.value })
                }
              />

              <select
                className="form-select mb-2"
                value={form.roleId}
                onChange={(e) =>
                  setForm({ ...form, roleId: e.target.value })
                }
              >
                <option value="">-- Seleccione Rol --</option>
                {roles.map((r) => (
                  <option value={r.id} key={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>

              <button className="btn btn-success w-100" onClick={handleAdd}>
                Agregar Usuario
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
