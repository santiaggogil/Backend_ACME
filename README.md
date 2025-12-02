# Backend_ACME (Minimalista)

Backend extremadamente simple (XP: KISS) en **Node.js + Express** para gestionar usuarios y pacientes sin base de datos. Persistencia en archivos JSON dentro de `data/`.

## Requisitos
- Node.js >= 18
- npm

## Instalación
```powershell
npm install
```

## Ejecución
```powershell
npm run dev
```
Servidor: `http://localhost:3000`

## Estructura
```
src/
  server.js
  routes/
    usuarios.js
    pacientes.js
data/
  usuarios.json
  pacientes.json
```

## Simulación de Autenticación
Enviar headers opcionales para simular usuario:
- `x-role: terapeuta` o `paciente`
- `x-user-id: <id>`
Por defecto (sin headers) se simula un paciente.

### Headers útiles (Postman)
- `x-role: terapeuta` para operaciones protegidas (actualizar paciente)
- `x-user-id: t1` (o el id del terapeuta logueado)

## Usuarios
Campos mínimos: `id`, `nombre`, `rol` (`paciente` | `terapeuta`). Si rol = terapeuta puede incluir `especialidad`.

### Endpoints Usuarios
| Método | Ruta | Acción |
|--------|------|--------|
| GET | `/usuarios` | Listar usuarios |
| GET | `/usuarios/:id` | Obtener uno |
| POST | `/usuarios` | Crear usuario |
| PUT | `/usuarios/:id` | Actualizar nombre/especialidad |
| DELETE | `/usuarios/:id` | Eliminar (borra paciente asociado) |

Request creación terapeuta:
```json
{ "id": "t1", "nombre": "Laura", "rol": "terapeuta", "especialidad": "Psicología" }
```
Request creación paciente básico:
```json
{ "id": "p1", "nombre": "Carlos", "rol": "paciente" }
```

### Flujo recomendado (end-to-end)
1) Crear usuario terapeuta (opcional, si vas a actualizar pacientes):
  - POST `http://localhost:3000/usuarios`
  - Body:
  ```json
  { "id": "t1", "nombre": "Laura", "rol": "terapeuta", "especialidad": "Psicología" }
  ```

2) Crear usuario paciente (base):
  - POST `http://localhost:3000/usuarios`
  - Body:
  ```json
  { "id": "p1", "nombre": "Carlos", "rol": "paciente" }
  ```

3) Crear ficha de paciente (datos específicos):
  - POST `http://localhost:3000/pacientes`
  - Body:
  ```json
  {
    "userId": "p1",
    "nombre": "Carlos",
    "apellidos": "Gómez Pérez",
    "documento": "CC123",
    "edad": 28,
    "ciudadResidencia": "Medellín",
    "diagnostico": "Ansiedad leve",
    "antecedentes": "Sin antecedentes relevantes"
  }
  ```

4) Actualizar ficha del paciente (PROTEGIDO: solo terapeuta):
  - PUT `http://localhost:3000/pacientes/p1`
  - Headers: `x-role: terapeuta`, `x-user-id: t1`
  - Body (ejemplo):
  ```json
  { "diagnostico": "Mejorando", "edad": 29 }
  ```

5) Consultas útiles:
  - GET `http://localhost:3000/usuarios` (lista)
  - GET `http://localhost:3000/usuarios/p1` (detalle)
  - GET `http://localhost:3000/pacientes` (lista)
  - GET `http://localhost:3000/pacientes/p1` (detalle por userId)
  - GET `http://localhost:3000/health` (salud)

## Pacientes
Registro separado tras crear usuario con rol `paciente`.
Campos requeridos: `userId`, `nombre`, `apellidos`, `documento`, `edad`, `ciudadResidencia`, `diagnostico`, `antecedentes`.

### Endpoints Pacientes
| Método | Ruta | Acción |
|--------|------|--------|
| GET | `/pacientes` | Listar pacientes |
| GET | `/pacientes/:id` | Obtener por userId |
| POST | `/pacientes` | Crear ficha paciente |
| PUT | `/pacientes/:id` | Actualizar (solo terapeuta) |
| DELETE | `/pacientes/:id` | Eliminar ficha |

Ejemplo creación ficha paciente:
```json
{
  "userId": "p1",
  "nombre": "Carlos",
  "apellidos": "Gómez Pérez",
  "documento": "CC123",
  "edad": 28,
  "ciudadResidencia": "Medellín",
  "diagnostico": "Ansiedad leve",
  "antecedentes": "Sin antecedentes relevantes"
}
```

Actualización protegida (header `x-role: terapeuta`):
```json
{ "diagnostico": "Mejorando" }
```

## Middleware
- `setUser`: crea `req.user` usando headers.
- Validación de terapeuta en `PUT /pacientes/:id`.

## Persistencia
Cada cambio sobrescribe los archivos `data/usuarios.json` y `data/pacientes.json`.

## Respuestas
Formato consistente:
```json
{ "ok": true, "data": { ... } }
```
Errores:
```json
{ "ok": false, "error": "Mensaje" }
```

## Postman (guía rápida)
- Base URL: `http://localhost:3000`
- Para probar PUT de pacientes, añade en la pestaña Headers: `x-role: terapeuta`, `x-user-id: t1`.
- Crea dos carpetas: `Usuarios` y `Pacientes` y agrega las requests según el flujo recomendado.

## Rutas vs Controladores (opcional)
- Este proyecto sigue KISS: la lógica está en las rutas (`src/routes/*`).
- Si el proyecto crece, puedes separar controladores en `src/controllers/` y hacer que las rutas solo deleguen.
- Beneficios: mejor testeabilidad y reutilización. Costo: más archivos/boilerplate.

## Extensiones Futuras
- Autenticación real (JWT / OAuth).
- Validación robusta (Zod / Joi).
- Logs y pruebas automáticas.

## Licencia
MIT
