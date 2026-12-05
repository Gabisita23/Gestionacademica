// API REST simulada con JWT (datos en memoria). Basada en el diagrama ER.
const express = require('express'), cors = require('cors'), jwt = require('jsonwebtoken');
const SECRET = 'idat-demo-secret', app = express();
app.use(cors()); app.use(express.json());

const now = () => new Date().toISOString();
const db = {
  roles: [
    { id_rol: 1, nombre_rol: 'admin', descripcion: 'Administrador del sistema' },
    { id_rol: 2, nombre_rol: 'profesor', descripcion: 'Docente' },
    { id_rol: 3, nombre_rol: 'estudiante', descripcion: 'Alumno' }],
  usuarios: [
    { id_usuario: 1, dni: '70000001', nombre: 'Ana', apellido: 'Admin', email: 'admin@idat.edu.pe', password_hash: 'admin123', estado: 1, fecha_creacion: now(), id_rol: 1 },
    { id_usuario: 2, dni: '70000002', nombre: 'Pedro', apellido: 'Profe', email: 'profe@idat.edu.pe', password_hash: 'profe123', estado: 1, fecha_creacion: now(), id_rol: 2 },
    { id_usuario: 3, dni: '70000003', nombre: 'Luis', apellido: 'Alumno', email: 'alumno@idat.edu.pe', password_hash: 'alumno123', estado: 1, fecha_creacion: now(), id_rol: 3 }],
  alumnos: [{ id_alumno: 1, id_usuario: 3, dni_apoderado: '40000001', telefono: '999888777', fecha_nacimiento: '2004-05-10' }],
  cursos: [
    { id_curso: 1, id_seccion: 1, nombre: 'Desarrollo de Interfaces 3', descripcion: 'Angular, rutas, guards y JWT', estado: 1, fecha_creacion: now() },
    { id_curso: 2, id_seccion: 1, nombre: 'Base de Datos', descripcion: 'Modelado y SQL', estado: 1, fecha_creacion: now() }],
  notas: [
    { id_nota: 1, id_curso: 1, id_alumno: 1, nombre_evaluacion: 'Práctica 1', calificacion: 16, ponderacion: 30, fecha_registro: now() },
    { id_nota: 2, id_curso: 1, id_alumno: 1, nombre_evaluacion: 'Examen parcial', calificacion: 9, ponderacion: 70, fecha_registro: now() }]
};
const ids = { usuarios: 'id_usuario', roles: 'id_rol', alumnos: 'id_alumno', cursos: 'id_curso', notas: 'id_nota' };
const ALL = ['admin', 'profesor', 'estudiante'];
const perms = {
  usuarios: { read: ['admin'], write: ['admin'] }, roles: { read: ['admin'], write: ['admin'] },
  alumnos: { read: ['admin', 'profesor'], write: ['admin'] }, cursos: { read: ALL, write: ['admin'] },
  notas: { read: ALL, write: ['admin', 'profesor'] } };

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const u = db.usuarios.find(x => x.email === email && x.password_hash === password && x.estado === 1);
  if (!u) return res.status(401).json({ message: 'Credenciales inválidas' });
  const rol = db.roles.find(r => r.id_rol === u.id_rol).nombre_rol;
  const token = jwt.sign({ id: u.id_usuario, nombre: `${u.nombre} ${u.apellido}`, rol }, SECRET, { expiresIn: '1h' });
  res.json({ token });
});

app.use('/api', (req, res, next) => {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  try { req.user = jwt.verify(t, SECRET); next(); }
  catch { res.status(401).json({ message: 'Token inválido o expirado' }); }
});

Object.keys(ids).forEach(r => {
  const k = ids[r], can = (req, op) => perms[r][op].includes(req.user.rol);
  const guard = op => (req, res, next) => can(req, op) ? next() : res.status(403).json({ message: 'Sin permisos' });

  app.get(`/api/${r}`, guard('read'), (req, res) => {
    let rows = db[r];
    if (r === 'alumnos') rows = rows.map(a => { const u = db.usuarios.find(x => x.id_usuario === a.id_usuario); return { ...a, nombre_completo: u ? `${u.nombre} ${u.apellido}` : '' }; });
    if (r === 'notas' && req.user.rol === 'estudiante') {
      const al = db.alumnos.find(a => a.id_usuario === req.user.id);
      rows = rows.filter(n => al && n.id_alumno === al.id_alumno);
    }
    res.json(rows);
  });
  app.post(`/api/${r}`, guard('write'), (req, res) => {
    const item = { ...req.body, [k]: Math.max(0, ...db[r].map(x => x[k])) + 1 };
    if (r === 'usuarios' || r === 'cursos') item.fecha_creacion = now();
    if (r === 'notas') item.fecha_registro = now();
    db[r].push(item); res.status(201).json(item);
  });
  app.put(`/api/${r}/:id`, guard('write'), (req, res) => {
    const i = db[r].findIndex(x => x[k] === +req.params.id);
    if (i < 0) return res.status(404).json({ message: 'No encontrado' });
    db[r][i] = { ...db[r][i], ...req.body, [k]: +req.params.id }; res.json(db[r][i]);
  });
  app.delete(`/api/${r}/:id`, guard('write'), (req, res) => {
    db[r] = db[r].filter(x => x[k] !== +req.params.id); res.status(204).end();
  });
});
app.listen(3000, () => console.log('API en http://localhost:3000/api'));
