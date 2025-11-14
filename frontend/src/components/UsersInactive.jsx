// src/components/UsersModal.jsx
import React, { useEffect, useState } from "react";
import {
  apiGetUsers,
  apiGetUsersAll,
  apiGetRoles,
  apiGetDocTypes,
  apiAddUser,
  apiDeleteUser,
  apiReactivateUser,
  apiUpdateUser,
} from "../api";
import { useAuth } from "../auth/AuthContext";

export default function UsersModal({ onClose, onShowInactive }) {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [docs, setDocs] = useState([]);
  const [editing, setEditing] = useState(null); // id when editing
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
  const [tab, setTab] = useState("activos");

  useEffect(() => {
    loadAll();
  }, []);

  async function loadAll() {
    try {
      const [uRes, rRes, dRes] = await Promise.all([
        apiGetUsers(),
        apiGetRoles(),
        apiGetDocTypes(),
      ]);
      setUsers(uRes.data);
      setRoles(rRes.data);
      setDocs(dRes.data);
    } catch (e) {
      console.error(e);
      alert("Error cargando datos. Revisa la consola.");
    }
  }

  function startEdit(u) {
    setEditing(u.id);
    setForm({
      login: u.login || "",
      password: "",
      names: u.names || "",
      surnames: u.surnames || "",
      docTypeId: u.docTypeId || "",
      docNumber: u.docNumber || "",
      gender: u.gender || "M",
      email: u.email || "",
      phone: u.phone || "",
      roleId: u.roleId || "",
      birthDate: u.birthDate || "",
    });
    setTab("activos");
  }

  function cancelEdit() {
    setEditing(null);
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

  async function handleSave() {
    try {
      // Validaciones básicas
      if (!form.login.trim() || !form.names.trim()) {
        return alert("Los campos login y nombres son obligatorios.");
      }

      if (editing) {
        // Editar usuario (si el backend soporta update)
        if (!apiUpdateUser) {
          alert("Edición no disponible (endpoint missing).");
          return;
        }
        await apiUpdateUser(editing, { ...form }, user);
        alert("Usuario actualizado");
        cancelEdit();
        await loadAll();
        return;
      }

      // Crear usuario
      const res = await apiAddUser(form);
      // si el backend devuelve objeto con warning (existente pero inactivo)
      if (res.data && res.data.warning) {
        const should = window.confirm(
          `El usuario ya existe pero está inactivo. ¿Deseas reactivarlo?`
        );
        if (should) {
          await apiReactivateUser(res.data.id || res.data.id);
        }
      }

      // Si el backend responde 200 con warning manual (según implementación), lo manejamos:
      if (res.data && res.data.warning === undefined && res.data.id === undefined) {
        // nothing
      }

      await loadAll();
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
    } catch (e) {
      const msg = e?.response?.data?.error || e?.message || "Error al guardar";
      alert(msg);
    }
  }

  async function handleInactivate(id) {
    if (!confirm("¿Inactivar este usuario?")) return;
    try {
      await apiDeleteUser(id);
      await loadAll();
    } catch (e) {
      alert("Error al inactivar");
      console.error(e);
    }
  }

  async function goToInactive() {
    // abrir vista de inactivos en la interfaz principal
    onShowInactive && onShowInactive();
    onClose && onClose();
  }

  return (
    <div className="custom-modal-backdrop">
      <div className="custom-modal-content">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4>Usuarios</h4>
          <button className="btn-close" onClick={onClose}></button>
        </div>

        <div className="mb-3">
          <button
            className={`btn ${tab === "activos" ? "btn-primary" : "btn-outline-primary"} me-2`}
            onClick={() => setTab("activos")}
          >
            Activos
          </button>
          <button
            className={`btn ${tab === "inactivos" ? "btn-primary" : "btn-outline-primary"}`}
            onClick={() => goToInactive()}
          >
            Ver Inactivos
          </button>
        </div>

        {tab === "activos" && (
          <>
            <div className="table-responsive mb-3">
              <table className="table table-sm table-striped">
                <thead>
                  <tr>
                    <th>Login</th>
                    <th>Nombre</th>
                    <th>Rol</th>
                    <th>Creado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td>{u.login}</td>
                      <td>{u.names}</td>
                      <td>{u.roleName}</td>
                      <td>{new Date(u.createdAt).toLocaleString()}</td>
                      <td>
                        <button className="btn btn-sm btn-warning me-1" onClick={() => startEdit(u)}>
                          Editar
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleInactivate(u.id)}>
                          Inactivar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h6 className="fw-bold">{editing ? "Editar Usuario" : "Nuevo Usuario"}</h6>

            <div className="row g-2">
              <div className="col-md-4">
                <input className="form-control" placeholder="Login" value={form.login} onChange={(e)=>setForm({...form, login: e.target.value})} />
              </div>
              <div className="col-md-4">
                <input className="form-control" placeholder="Contraseña" type="password" value={form.password} onChange={(e)=>setForm({...form, password: e.target.value})} />
              </div>
              <div className="col-md-4">
                <input className="form-control" placeholder="Nombres" value={form.names} onChange={(e)=>setForm({...form, names: e.target.value})} />
              </div>
              <div className="col-md-4">
                <select className="form-select" value={form.roleId} onChange={(e)=>setForm({...form, roleId: e.target.value})}>
                  <option value="">-- Rol --</option>
                  {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
              <div className="col-md-4">
                <select className="form-select" value={form.docTypeId} onChange={(e)=>setForm({...form, docTypeId: e.target.value})}>
                  <option value="">-- Tipo documento --</option>
                  {docs.map(d => <option key={d.id} value={d.id}>{d.code} - {d.name}</option>)}
                </select>
              </div>
              <div className="col-12 mt-2">
                <div className="d-flex gap-2">
                  <button className="btn btn-success flex-grow-1" onClick={handleSave}>
                    {editing ? "Actualizar" : "Crear Usuario"}
                  </button>
                  {editing && (
                    <button className="btn btn-outline-secondary" onClick={cancelEdit}>
                      Cancelar
                    </button>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
