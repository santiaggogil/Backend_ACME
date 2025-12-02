const express = require('express');
const router = express.Router();

// GET todos los usuarios
router.get('/', (req, res) => {
  res.json({ ok: true, data: req.app.locals.usuarios });
});

// GET usuario por id
router.get('/:id', (req, res) => {
  const usuarios = req.app.locals.usuarios;
  const u = usuarios.find(x => x.id === req.params.id);
  if (!u) return res.status(404).json({ ok: false, error: 'Usuario no encontrado' });
  res.json({ ok: true, data: u });
});

// POST crear usuario básico
router.post('/', (req, res) => {
  const { id, nombre, rol, especialidad } = req.body;
  if (!id || !nombre || !rol) return res.status(400).json({ ok: false, error: 'Campos requeridos: id, nombre, rol' });
  if (!['paciente','terapeuta'].includes(rol)) return res.status(400).json({ ok: false, error: 'Rol inválido' });
  const usuarios = req.app.locals.usuarios;
  if (usuarios.some(u => u.id === id)) return res.status(409).json({ ok: false, error: 'ID ya existe' });

  const nuevo = { id, nombre, rol };
  if (rol === 'terapeuta' && especialidad) nuevo.especialidad = especialidad;
  usuarios.push(nuevo);
  req.app.locals.persistUsuarios();
  res.status(201).json({ ok: true, data: nuevo });
});

// PUT actualizar datos básicos
router.put('/:id', (req, res) => {
  const usuarios = req.app.locals.usuarios;
  const u = usuarios.find(x => x.id === req.params.id);
  if (!u) return res.status(404).json({ ok: false, error: 'Usuario no encontrado' });
  const { nombre, especialidad } = req.body;
  if (nombre) u.nombre = nombre;
  if (u.rol === 'terapeuta' && especialidad) u.especialidad = especialidad;
  req.app.locals.persistUsuarios();
  res.json({ ok: true, data: u });
});

// DELETE eliminar usuario (y paciente si aplica)
router.delete('/:id', (req, res) => {
  const usuarios = req.app.locals.usuarios;
  const pacientes = req.app.locals.pacientes;
  const idx = usuarios.findIndex(x => x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ ok: false, error: 'Usuario no encontrado' });
  const eliminado = usuarios[idx];
  usuarios.splice(idx, 1);
  if (eliminado.rol === 'paciente') {
    const pIdx = pacientes.findIndex(p => p.id === eliminado.id || p.userId === eliminado.id);
    if (pIdx !== -1) pacientes.splice(pIdx, 1);
    req.app.locals.persistPacientes();
  }
  req.app.locals.persistUsuarios();
  res.json({ ok: true, data: eliminado });
});

module.exports = router;

