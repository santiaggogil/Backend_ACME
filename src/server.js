const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Middleware para simular usuario autenticado (usar headers opcionales)
function setUser(req, _res, next) {
  const roleHeader = (req.header('x-role') || '').toLowerCase();
  const role = roleHeader === 'terapeuta' ? 'terapeuta' : 'paciente';
  req.user = { id: req.header('x-user-id') || 'simulado', role };
  next();
}
app.use(setUser);

// Paths de datos
const dataDir = path.join(__dirname, '..', 'data');
const usersFile = path.join(dataDir, 'usuarios.json');
const patientsFile = path.join(dataDir, 'pacientes.json');

function loadJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return []; }
}
function saveJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Arreglos en memoria
app.locals.usuarios = loadJson(usersFile);
app.locals.pacientes = loadJson(patientsFile);
app.locals.persistUsuarios = () => saveJson(usersFile, app.locals.usuarios);
app.locals.persistPacientes = () => saveJson(patientsFile, app.locals.pacientes);

// Ruta de salud
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime(), timestamp: Date.now() });
});

// Rutas
app.use('/usuarios', require('./routes/usuarios'));
app.use('/pacientes', require('./routes/pacientes'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en puerto ${PORT}`);
});
