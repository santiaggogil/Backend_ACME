const express = require('express');
const router = express.Router();

// Autenticación simple desde headers (nombre o id del terapeuta)
function authFromHeader(req, res, next) {
  try {
    const nombreHeader = (req.get('x-terapeuta-nombre') || '').trim().toLowerCase();
    const idHeader = (req.get('x-terapeuta-id') || '').trim().toLowerCase();
    const usuarios = Array.isArray(req.app.locals.usuarios) ? req.app.locals.usuarios : [];

    let terapeuta = null;

    if (idHeader) {
      terapeuta = usuarios.find(
        (u) =>
          String(u.id).toLowerCase() === idHeader &&
          String(u.rol).toLowerCase() === 'terapeuta'
      );
    }
    if (!terapeuta && nombreHeader) {
      terapeuta = usuarios.find(
        (u) =>
          String(u.nombre || '').trim().toLowerCase() === nombreHeader &&
          String(u.rol).toLowerCase() === 'terapeuta'
      );
    }

    if (terapeuta) {
      req.user = { id: terapeuta.id, role: 'terapeuta', nombre: terapeuta.nombre };
    }
  } catch (_) {
    // opcional: log
  } finally {
    next();
  }
}

// Middleware de rol terapeuta para actualizar/eliminar
function checkTherapistRole(req, res, next) {
  if (req.user?.role !== 'terapeuta') {
    return res.status(403).json({ ok: false, error: 'Solo terapeuta puede modificar/eliminar paciente' });
  }
  next();
}

// GET todos pacientes
router.get('/', (req, res) => {
  res.json({ ok: true, data: req.app.locals.pacientes });
});

// GET paciente por id (id del usuario)
router.get('/:id', (req, res) => {
  const pacientes = req.app.locals.pacientes;
  const p = pacientes.find(x => x.userId === req.params.id || x.id === req.params.id);
  if (!p) return res.status(404).json({ ok: false, error: 'Paciente no encontrado' });
  res.json({ ok: true, data: p });
});

// POST crear datos de paciente
router.post('/', (req, res) => {
  const { userId, nombre, apellidos, documento, edad, ciudadResidencia, diagnostico, antecedentes } = req.body;
  if (!userId || !nombre || !apellidos || !documento || !edad || !ciudadResidencia || !diagnostico || !antecedentes) {
    return res.status(400).json({ ok: false, error: 'Campos requeridos incompletos' });
  }
  const usuarios = req.app.locals.usuarios;
  const pacientes = req.app.locals.pacientes;
  const usuario = usuarios.find(u => u.id === userId && u.rol === 'paciente');
  if (!usuario) return res.status(400).json({ ok: false, error: 'Usuario paciente no válido' });
  if (pacientes.some(p => p.userId === userId)) return res.status(409).json({ ok: false, error: 'Paciente ya tiene registro' });

  const nuevo = { userId, nombre, apellidos, documento, edad, ciudadResidencia, diagnostico, antecedentes };
  pacientes.push(nuevo);
  req.app.locals.persistPacientes();
  res.status(201).json({ ok: true, data: nuevo });
});

// PUT actualizar datos de paciente (protegido)
router.put('/:id', authFromHeader, checkTherapistRole, (req, res) => {
  const pacientes = req.app.locals.pacientes;
  const p = pacientes.find(x => x.userId === req.params.id || x.id === req.params.id);
  if (!p) return res.status(404).json({ ok: false, error: 'Paciente no encontrado' });
  const campos = ['nombre','apellidos','documento','edad','ciudadResidencia','diagnostico','antecedentes'];
  campos.forEach(c => { if (req.body[c] !== undefined) p[c] = req.body[c]; });
  req.app.locals.persistPacientes();
  res.json({ ok: true, data: p });
});

// DELETE (opcionalmente protegido igual que PUT)
// Si quieres mantenerlo libre como tu versión original, elimina authFromHeader y checkTherapistRole aquí.
router.delete('/:id', authFromHeader, checkTherapistRole, (req, res) => {
  const pacientes = req.app.locals.pacientes;
  const idx = pacientes.findIndex(x => x.userId === req.params.id || x.id === req.params.id);
  if (idx === -1) return res.status(404).json({ ok: false, error: 'Paciente no encontrado' });
  const eliminado = pacientes[idx];
  pacientes.splice(idx, 1);
  req.app.locals.persistPacientes();
  res.json({ ok: true, data: eliminado });
});

module.exports = router;