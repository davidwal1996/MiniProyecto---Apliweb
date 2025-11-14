// src/api.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:4000",
});

// Incluir token en cada request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* AUTH */
export const apiLogin = (data) => api.post("/auth/login", data);

/* ROLES */
export const apiGetRoles = () => api.get("/roles");
export const apiGetRolesAll = () => api.get("/roles/all");
export const apiAddRole = (data) => api.post("/roles", data);
export const apiDeleteRole = (id) => api.delete(`/roles/${id}`);
export const apiReactivateRole = (id) => api.post("/roles/reactivate", { id });
export const apiUpdateRole = (id, data) => api.put(`/roles/${id}`, data);

/* DOCUMENT TYPES */
export const apiGetDocTypes = () => api.get("/doctypes");
export const apiGetDocTypesAll = () => api.get("/doctypes/all");
export const apiAddDocType = (data) => api.post("/doctypes", data);
export const apiDeleteDocType = (id) => api.delete(`/doctypes/${id}`);
export const apiReactivateDocType = (id) =>
  api.post("/doctypes/reactivate", { id });
export const apiUpdateDocType = (id, data) => api.put(`/doctypes/${id}`, data);

/* USERS */
export const apiGetUsers = () => api.get("/users");
export const apiGetUsersAll = () => api.get("/users/all");
export const apiAddUser = (data) => api.post("/users", data);
export const apiDeleteUser = (id) => api.delete(`/users/${id}`);
export const apiReactivateUser = (id) =>
  api.post("/users/reactivate", { id });
export const apiUpdateUser = (id, data) => api.put(`/users/${id}`, data);

export default api;
