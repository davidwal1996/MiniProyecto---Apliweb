// backend/server.js
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const fs = require("fs-extra");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const path = require("path");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DATA_FILE = path.join(__dirname, "data.json");
const JWT_SECRET = "CAMBIA_ESTA_SECRETA_PARA_PRODUCCION";
const TOKEN_EXPIRES = "2h";

/* LOAD / SAVE DATA */
async function loadData() {
  if (!(await fs.pathExists(DATA_FILE))) {
    const initial = {
      users: [],
      roles: [],
      doctypes: [],
    };

    // Rol inicial
    initial.roles.push({
      id: "role-super",
      name: "Super Administrador",
      estado: true,
      createdAt: new Date().toISOString(),
      createdBy: "system",
    });

    // DocType inicial
    initial.doctypes.push({
      id: "doctype-cc",
      code: "CC",
      name: "Cédula de ciudadanía",
      estado: true,
      createdAt: new Date().toISOString(),
      createdBy: "system",
    });

    await fs.writeJson(DATA_FILE, initial, { spaces: 2 });
  }

  const data = await fs.readJson(DATA_FILE);

  // Crear usuario admin si no existe
  const adminExists = data.users.find(
    (u) => u.login === "admin" && u.estado === true
  );

  if (!adminExists) {
    const hash = await bcrypt.hash("admin123", 10);
    const role = data.roles.find((r) => r.id === "role-super");

    data.users.push({
      id: uuidv4(),
      login: "admin",
      passwordHash: hash,
      names: "Admin",
      surnames: "Sistema",
      docTypeId: data.doctypes[0].id,
      docNumber: "0000",
      gender: "M",
      email: "admin@example.com",
      phone: "3000000000",
      roleId: role.id,
      roleName: role.name,
      birthDate: "1990-01-01",
      estado: true,
      createdAt: new Date().toISOString(),
      createdBy: "system",
    });

    await fs.writeJson(DATA_FILE, data, { spaces: 2 });
    console.log("✅ Usuario admin creado: admin / admin123");
  }

  return data;
}

async function saveData(d) {
  await fs.writeJson(DATA_FILE, d, { spaces: 2 });
}

/* AUTH */
app.post("/auth/login", async (req, res) => {
  try {
    const { login, password } = req.body;
    const data = await loadData();

    const user = data.users.find(
      (u) =>
        u.login.toLowerCase() === login.toLowerCase() && u.estado === true
    );

    if (!user) return res.status(401).json({ error: "Credenciales inválidas" });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(401).json({ error: "Credenciales inválidas" });

    const token = jwt.sign({ id: user.id, role: user.roleId }, JWT_SECRET, {
      expiresIn: TOKEN_EXPIRES,
    });

    const safe = { ...user };
    delete safe.passwordHash;

    res.json({ token, user: safe });
  } catch (e) {
    res.status(500).json({ error: String(e) });
  }
});

/* JWT Middleware */
function requireAuth(req, res, next) {
  const header = req.headers["authorization"];
  if (!header) return res.status(401).json({ error: "No autorizado" });

  const token = header.split(" ")[1];

  try {
    req.auth = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Token inválido" });
  }
}

/* CRUD ROLES */
app.get("/roles", requireAuth, async (req, res) => {
  const d = await loadData();
  res.json(d.roles.filter((r) => r.estado));
});

app.get("/roles/all", requireAuth, async (req, res) => {
  const d = await loadData();
  res.json(d.roles);
});

app.post("/roles", requireAuth, async (req, res) => {
  const { name } = req.body;
  const d = await loadData();

  // Duplicado
  const existsInactive = d.roles.find(
    (r) => r.name.toLowerCase() === name.toLowerCase() && !r.estado
  );

  if (existsInactive)
    return res.json({ warning: true, id: existsInactive.id });

  const existsActive = d.roles.find(
    (r) => r.name.toLowerCase() === name.toLowerCase() && r.estado
  );

  if (existsActive)
    return res.status(400).json({ error: "El rol ya existe." });

  const newR = {
    id: uuidv4(),
    name,
    estado: true,
    createdAt: new Date().toISOString(),
    createdBy: req.auth.id,
  };

  d.roles.push(newR);
  await saveData(d);
  res.json(newR);
});

app.put("/roles/:id", requireAuth, async (req, res) => {
  const d = await loadData();
  const r = d.roles.find((x) => x.id === req.params.id);

  if (!r || !r.estado)
    return res.status(404).json({ error: "No encontrado o inactivo" });

  Object.assign(r, req.body, {
    updatedAt: new Date().toISOString(),
    updatedBy: req.auth.id,
  });

  await saveData(d);
  res.json(r);
});

app.delete("/roles/:id", requireAuth, async (req, res) => {
  const d = await loadData();
  const r = d.roles.find((x) => x.id === req.params.id);

  if (!r || !r.estado)
    return res.status(404).json({ error: "No encontrado o ya inactivo" });

  r.estado = false;
  r.deletedAt = new Date().toISOString();
  r.deletedBy = req.auth.id;

  await saveData(d);
  res.json({ ok: true });
});

app.post("/roles/reactivate", requireAuth, async (req, res) => {
  const d = await loadData();
  const r = d.roles.find((x) => x.id === req.body.id);

  if (!r) return res.status(404).json({ error: "No encontrado" });

  r.estado = true;
  r.updatedAt = new Date().toISOString();
  r.updatedBy = req.auth.id;

  await saveData(d);
  res.json(r);
});

/* CRUD DOCUMENT TYPES */
app.get("/doctypes", requireAuth, async (req, res) => {
  const d = await loadData();
  res.json(d.doctypes.filter((x) => x.estado));
});

app.get("/doctypes/all", requireAuth, async (req, res) => {
  const d = await loadData();
  res.json(d.doctypes);
});

app.post("/doctypes", requireAuth, async (req, res) => {
  const { code, name } = req.body;
  const d = await loadData();

  const existsInactive = d.doctypes.find(
    (dt) =>
      dt.code.toLowerCase() === code.toLowerCase() &&
      dt.name.toLowerCase() === name.toLowerCase() &&
      !dt.estado
  );
  if (existsInactive)
    return res.json({ warning: true, id: existsInactive.id });

  const existsActive = d.doctypes.find(
    (dt) =>
      dt.code.toLowerCase() === code.toLowerCase() &&
      dt.name.toLowerCase() === name.toLowerCase() &&
      dt.estado
  );
  if (existsActive)
    return res.status(400).json({ error: "El tipo ya existe." });

  const newDT = {
    id: uuidv4(),
    code,
    name,
    estado: true,
    createdAt: new Date().toISOString(),
    createdBy: req.auth.id,
  };

  d.doctypes.push(newDT);
  await saveData(d);
  res.json(newDT);
});

app.put("/doctypes/:id", requireAuth, async (req, res) => {
  const d = await loadData();
  const dt = d.doctypes.find((x) => x.id === req.params.id);

  if (!dt || !dt.estado)
    return res.status(404).json({ error: "No encontrado o inactivo" });

  Object.assign(dt, req.body, {
    updatedAt: new Date().toISOString(),
    updatedBy: req.auth.id,
  });

  await saveData(d);
  res.json(dt);
});

app.delete("/doctypes/:id", requireAuth, async (req, res) => {
  const d = await loadData();
  const dt = d.doctypes.find((x) => x.id === req.params.id);

  if (!dt || !dt.estado)
    return res.status(404).json({ error: "No encontrado o ya inactivo" });

  dt.estado = false;
  dt.deletedAt = new Date().toISOString();
  dt.deletedBy = req.auth.id;

  await saveData(d);
  res.json({ ok: true });
});

app.post("/doctypes/reactivate", requireAuth, async (req, res) => {
  const d = await loadData();
  const dt = d.doctypes.find((x) => x.id === req.body.id);

  if (!dt) return res.status(404).json({ error: "No encontrado" });

  dt.estado = true;
  dt.updatedAt = new Date().toISOString();
  dt.updatedBy = req.auth.id;

  await saveData(d);
  res.json(dt);
});

/* CRUD USERS */
app.get("/users", requireAuth, async (req, res) => {
  const d = await loadData();
  res.json(d.users.filter((u) => u.estado));
});

app.get("/users/all", requireAuth, async (req, res) => {
  const d = await loadData();
  res.json(d.users);
});

app.post("/users", requireAuth, async (req, res) => {
  const d = await loadData();

  const login = req.body.login.toLowerCase();

  const existsInactive = d.users.find(
    (u) => u.login.toLowerCase() === login && !u.estado
  );
  if (existsInactive)
    return res.json({ warning: true, id: existsInactive.id });

  const existsActive = d.users.find(
    (u) => u.login.toLowerCase() === login && u.estado
  );
  if (existsActive)
    return res.status(400).json({ error: "El usuario ya existe." });

  const role = d.roles.find((r) => r.id === req.body.roleId);

  const newU = {
    id: uuidv4(),
    login: req.body.login,
    passwordHash: req.body.password
      ? await bcrypt.hash(req.body.password, 10)
      : null,
    names: req.body.names,
    surnames: req.body.surnames,
    docTypeId: req.body.docTypeId,
    docNumber: req.body.docNumber,
    gender: req.body.gender,
    email: req.body.email,
    phone: req.body.phone,
    roleId: req.body.roleId,
    roleName: role ? role.name : "",
    birthDate: req.body.birthDate,
    estado: true,
    createdAt: new Date().toISOString(),
    createdBy: req.auth.id,
  };

  d.users.push(newU);
  await saveData(d);

  const safe = { ...newU };
  delete safe.passwordHash;

  res.json(safe);
});

app.put("/users/:id", requireAuth, async (req, res) => {
  const d = await loadData();
  const u = d.users.find((x) => x.id === req.params.id);

  if (!u || !u.estado)
    return res.status(404).json({ error: "No encontrado o inactivo" });

  // Cambiar contraseña si viene
  if (req.body.password) {
    u.passwordHash = await bcrypt.hash(req.body.password, 10);
    delete req.body.password;
  }

  // Cambiar rol
  if (req.body.roleId) {
    const role = d.roles.find((r) => r.id === req.body.roleId);
    req.body.roleName = role ? role.name : u.roleName;
  }

  Object.assign(u, req.body, {
    updatedAt: new Date().toISOString(),
    updatedBy: req.auth.id,
  });

  await saveData(d);

  const safe = { ...u };
  delete safe.passwordHash;

  res.json(safe);
});

app.delete("/users/:id", requireAuth, async (req, res) => {
  const d = await loadData();
  const u = d.users.find((x) => x.id === req.params.id);

  if (!u || !u.estado)
    return res.status(404).json({ error: "No encontrado o ya inactivo" });

  u.estado = false;
  u.deletedAt = new Date().toISOString();
  u.deletedBy = req.auth.id;

  await saveData(d);
  res.json({ ok: true });
});

app.post("/users/reactivate", requireAuth, async (req, res) => {
  const d = await loadData();
  const u = d.users.find((x) => x.id === req.body.id);

  if (!u) return res.status(404).json({ error: "No encontrado" });

  u.estado = true;
  u.updatedAt = new Date().toISOString();
  u.updatedBy = req.auth.id;

  await saveData(d);

  const safe = { ...u };
  delete safe.passwordHash;

  res.json(safe);
});

/*  START SERVER */
const port = process.env.PORT || 4000;
app.listen(port, () =>
  console.log(`🚀 Backend corriendo en http://localhost:${port}`)
);
