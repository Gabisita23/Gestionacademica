const express = require('express'), cors = require('cors'), jwt = require('jsonwebtoken');
const SECRET = 'idat-demo-secret', app = express();
const mysql = require('./db');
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
    {
      id_nota: 1,
      id_curso: 1,
      id_alumno: 1,
      nombre_evaluacion: 'Examen parcial',
      calificacion: 16,
      ponderacion: 30,
      fecha_registro: now()
    },
    {
      id_nota: 2,
      id_curso: 1,
      id_alumno: 1,
      nombre_evaluacion: 'Examen final',
      calificacion: 9,
      ponderacion: 70,
      fecha_registro: now()
    }
  ]
};
const ids = { usuarios: 'id_usuario', roles: 'id_rol', alumnos: 'id_alumno', cursos: 'id_curso', notas: 'id_nota' };
const ALL = ['admin', 'profesor', 'estudiante'];
const perms = {
  usuarios: { read: ['admin'], write: ['admin'] }, roles: { read: ['admin'], write: ['admin'] },
  alumnos: { read: ['admin', 'profesor', 'estudiante'], write: ['admin'] },
  notas: { read: ALL, write: ['admin', 'profesor'] } };

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const [rows] = await mysql.query(`
      SELECT
        u.id_usuario,
        u.nombre,
        u.apellido,
        u.email,
        u.password_hash,
        u.estado,
        r.nombre_rol
      FROM usuario u
      INNER JOIN rol r ON u.id_rol = r.id_rol
      WHERE u.email = ?
        AND u.estado = 1
    `, [email]);

    if (rows.length === 0) {
      return res.status(401).json({
        message: 'Credenciales inválidas'
      });
    }

    const u = rows[0];

    if (u.password_hash !== password) {
      return res.status(401).json({
        message: 'Credenciales inválidas'
      });
    }

    const token = jwt.sign(
      {
        id: u.id_usuario,
        nombre: `${u.nombre} ${u.apellido}`,
        rol: u.nombre_rol
      },
      SECRET,
      { expiresIn: '1h' }
    );

    res.json({ token });

  } catch (error) {
    console.error('Error en login:', error);

    res.status(500).json({
      message: 'Error al conectar con la base de datos'
    });
  }
});

app.use('/api', (req, res, next) => {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  try { req.user = jwt.verify(t, SECRET); next(); }
  catch { res.status(401).json({ message: 'Token inválido o expirado' }); }
});

const guardRoles = op => (req, res, next) => {
  const permitidos = ['admin'];

  if (permitidos.includes(req.user.rol)) {
    return next();
  }

  return res.status(403).json({
    message: 'Sin permisos'
  });
};

// ===============================
// ROLES - MYSQL
// ===============================

('/api/roles', guardRoles('read'), async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit) || 5, 1),
      50
    );

    const [countRows] = await mysql.query(
      'SELECT COUNT(*) AS total FROM rol'
    );

    const total = countRows[0].total;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;

    const [rows] = await mysql.query(
      `SELECT id_rol, nombre_rol, descripcion
       FROM rol
       ORDER BY id_rol
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    res.json({
      data: rows,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    });

  } catch (error) {
    console.error('Error al consultar roles:', error);app.get
    res.status(500).json({
      message: 'Error al consultar roles'
    });
  }
});

app.post('/api/roles', guardRoles('write'), async (req, res) => {
  try {
    const { nombre_rol, descripcion } = req.body;

    if (!nombre_rol) {
      return res.status(400).json({
        message: 'El nombre del rol es obligatorio'
      });
    }

    const [result] = await mysql.query(
      `INSERT INTO rol (nombre_rol, descripcion)
       VALUES (?, ?)`,
      [nombre_rol, descripcion || null]
    );

    const [rows] = await mysql.query(
      `SELECT id_rol, nombre_rol, descripcion
       FROM rol
       WHERE id_rol = ?`,
      [result.insertId]
    );

    res.status(201).json(rows[0]);

  } catch (error) {
    console.error('Error al crear rol:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        message: 'El nombre del rol ya existe'
      });
    }

    res.status(500).json({
      message: 'Error al crear rol'
    });
  }
});

app.put('/api/roles/:id', guardRoles('write'), async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: 'El ID debe ser un número entero'
      });
    }

    const { nombre_rol, descripcion } = req.body;

    const [result] = await mysql.query(
      `UPDATE rol
       SET nombre_rol = ?, descripcion = ?
       WHERE id_rol = ?`,
      [nombre_rol, descripcion || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Rol no encontrado'
      });
    }

    const [rows] = await mysql.query(
      `SELECT id_rol, nombre_rol, descripcion
       FROM rol
       WHERE id_rol = ?`,
      [id]
    );

    res.json(rows[0]);

  } catch (error) {
    console.error('Error al actualizar rol:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        message: 'El nombre del rol ya existe'
      });
    }

    res.status(500).json({
      message: 'Error al actualizar rol'
    });
  }
});

app.delete('/api/roles/:id', guardRoles('write'), async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: 'El ID debe ser un número entero'
      });
    }

    await mysql.query(
      'DELETE FROM rol WHERE id_rol = ?',
      [id]
    );

    res.status(204).end();

  } catch (error) {
    console.error('Error al eliminar rol:', error);

    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(400).json({
        message: 'No se puede eliminar el rol porque tiene usuarios asociados'
      });
    }

    res.status(500).json({
      message: 'Error al eliminar rol'
    });
  }
});

// ===============================
// CURSOS - MYSQL
// ===============================

const guardCursos = (req, res, next) => {
  if (['admin', 'profesor', 'estudiante'].includes(req.user.rol)) {
    return next();
  }

  return res.status(403).json({
    message: 'Sin permisos'
  });
};


// LISTAR CURSOS
app.get('/api/cursos', guardCursos, async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);

    const limit = Math.min(
      Math.max(parseInt(req.query.limit) || 5, 1),
      50
    );

    const [countRows] = await mysql.query(
      'SELECT COUNT(*) AS total FROM curso'
    );

    const total = Number(countRows[0].total);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const offset = (page - 1) * limit;

    const [rows] = await mysql.query(
      `SELECT
        id_curso,
        id_seccion,
        nombre,
        descripcion,
        estado,
        fecha_creacion
       FROM curso
       ORDER BY id_curso
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    res.json({
      data: rows,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    });

  } catch (error) {
    console.error('Error al consultar cursos:', error);

    res.status(500).json({
      message: 'Error al consultar cursos'
    });
  }
});


// CREAR CURSO
app.post('/api/cursos', guardRoles('write'), async (req, res) => {
  try {
    const {
      id_seccion,
      nombre,
      descripcion,
      estado
    } = req.body;

    if (!nombre) {
      return res.status(400).json({
        message: 'El nombre del curso es obligatorio'
      });
    }

    if (
      id_seccion === undefined ||
      id_seccion === null ||
      !Number.isInteger(Number(id_seccion))
    ) {
      return res.status(400).json({
        message: 'La sección es obligatoria'
      });
    }

    const [result] = await mysql.query(
      `INSERT INTO curso
       (id_seccion, nombre, descripcion, estado)
       VALUES (?, ?, ?, ?)`,
      [
        Number(id_seccion),
        nombre,
        descripcion || null,
        estado === undefined ? 1 : Number(estado)
      ]
    );

    const [rows] = await mysql.query(
      `SELECT
        id_curso,
        id_seccion,
        nombre,
        descripcion,
        estado,
        fecha_creacion
       FROM curso
       WHERE id_curso = ?`,
      [result.insertId]
    );

    res.status(201).json(rows[0]);

  } catch (error) {
    console.error('Error al crear curso:', error);

    res.status(500).json({
      message: 'Error al crear el curso'
    });
  }
});


// EDITAR CURSO
app.put('/api/cursos/:id', guardRoles('write'), async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: 'El ID debe ser un número entero'
      });
    }

    const {
      id_seccion,
      nombre,
      descripcion,
      estado
    } = req.body;

    const [result] = await mysql.query(
      `UPDATE curso
       SET
         id_seccion = ?,
         nombre = ?,
         descripcion = ?,
         estado = ?
       WHERE id_curso = ?`,
      [
        Number(id_seccion),
        nombre,
        descripcion || null,
        Number(estado),
        id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Curso no encontrado'
      });
    }

    const [rows] = await mysql.query(
      `SELECT
        id_curso,
        id_seccion,
        nombre,
        descripcion,
        estado,
        fecha_creacion
       FROM curso
       WHERE id_curso = ?`,
      [id]
    );

    res.json(rows[0]);

  } catch (error) {
    console.error('Error al actualizar curso:', error);

    res.status(500).json({
      message: 'Error al actualizar el curso'
    });
  }
});


// ELIMINAR CURSO
app.delete('/api/cursos/:id', guardRoles('write'), async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: 'El ID debe ser un número entero'
      });
    }

    const [result] = await mysql.query(
      'DELETE FROM curso WHERE id_curso = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Curso no encontrado'
      });
    }

    res.status(204).end();

  } catch (error) {
    console.error('Error al eliminar curso:', error);

    if (error.code === 'ER_ROW_IS_REFERENCED_2' ||
        error.code === 'ER_ROW_IS_REFERENCED') {
      return res.status(400).json({
        message: 'No se puede eliminar el curso porque tiene notas asociadas'
      });
    }

    res.status(500).json({
      message: 'Error al eliminar el curso'
    });
  }
});

// ===============================
// NOTAS - MYSQL
// ===============================

const guardNotas = (req, res, next) => {
  if (['admin', 'profesor'].includes(req.user.rol)) {
    return next();
  }

  return res.status(403).json({
    message: 'Sin permisos'
  });
};


// CREAR NOTA
app.post('/api/notas', guardNotas, async (req, res) => {
  try {
    const {
      id_curso,
      id_alumno,
      nombre_evaluacion,
      calificacion,
      ponderacion
    } = req.body;

    if (
      !Number.isFinite(Number(id_curso)) ||
      !Number.isFinite(Number(id_alumno))
    ) {
      return res.status(400).json({
        message: 'Curso y alumno son obligatorios'
      });
    }

    const nota = Number(calificacion);
    const peso = Number(ponderacion);

    if (!Number.isFinite(nota) || nota < 0 || nota > 20) {
      return res.status(400).json({
        message: 'La calificación debe estar entre 0 y 20'
      });
    }

    if (!Number.isFinite(peso) || peso < 0 || peso > 100) {
      return res.status(400).json({
        message: 'La ponderación debe estar entre 0 y 100'
      });
    }

    const [alumnoRows] = await mysql.query(
      'SELECT id_alumno FROM alumno WHERE id_alumno = ?',
      [Number(id_alumno)]
    );

    if (alumnoRows.length === 0) {
      return res.status(404).json({
        message: 'Alumno no encontrado'
      });
    }

    const [cursoRows] = await mysql.query(
      'SELECT id_curso FROM curso WHERE id_curso = ?',
      [Number(id_curso)]
    );

    if (cursoRows.length === 0) {
      return res.status(404).json({
        message: 'Curso no encontrado'
      });
    }

    const [pesoRows] = await mysql.query(
      `SELECT COALESCE(SUM(ponderacion), 0) AS total
       FROM nota_curso
       WHERE id_curso = ? AND id_alumno = ?`,
      [Number(id_curso), Number(id_alumno)]
    );

    const pesoActual = Number(pesoRows[0].total);

    if (pesoActual + peso > 100) {
      return res.status(400).json({
        message: 'La ponderación total del curso no puede superar 100%'
      });
    }

    const [result] = await mysql.query(
      `INSERT INTO nota_curso
       (id_curso, id_alumno, nombre_evaluacion, calificacion, ponderacion)
       VALUES (?, ?, ?, ?, ?)`,
      [
        Number(id_curso),
        Number(id_alumno),
        nombre_evaluacion,
        nota,
        peso
      ]
    );

    const [rows] = await mysql.query(
      `SELECT
        id_nota,
        id_curso,
        id_alumno,
        nombre_evaluacion,
        calificacion,
        ponderacion,
        fecha_registro
       FROM nota_curso
       WHERE id_nota = ?`,
      [result.insertId]
    );

    const nuevaNota = {
      ...rows[0],
      calificacion: Number(rows[0].calificacion),
      ponderacion: Number(rows[0].ponderacion)
    };

    res.status(201).json(nuevaNota);

  } catch (error) {
    console.error('Error al crear nota:', error);

    res.status(500).json({
      message: 'Error al crear la nota'
    });
  }
});


// EDITAR NOTA
app.put('/api/notas/:id', guardNotas, async (req, res) => {
  try {

    console.log('PUT NOTA RECIBIDO:', req.params.id, req.body);

    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: 'El ID debe ser un número entero'
      });
    }

    const [actualRows] = await mysql.query(
      `SELECT *
       FROM nota_curso
       WHERE id_nota = ?`,
      [id]
    );

    if (actualRows.length === 0) {
      return res.status(404).json({
        message: 'Nota no encontrada'
      });
    }

    const actual = actualRows[0];

    const idCurso = Number(req.body.id_curso ?? actual.id_curso);
    const idAlumno = Number(req.body.id_alumno ?? actual.id_alumno);
    const calificacion = Number(
      req.body.calificacion ?? actual.calificacion
    );
    const ponderacion = Number(
      req.body.ponderacion ?? actual.ponderacion
    );

    const nombreEvaluacion =
      req.body.nombre_evaluacion ?? actual.nombre_evaluacion;

    if (
      !Number.isFinite(calificacion) ||
      calificacion < 0 ||
      calificacion > 20
    ) {
      return res.status(400).json({
        message: 'La calificación debe estar entre 0 y 20'
      });
    }

    if (
      !Number.isFinite(ponderacion) ||
      ponderacion < 0 ||
      ponderacion > 100
    ) {
      return res.status(400).json({
        message: 'La ponderación debe estar entre 0 y 100'
      });
    }

    const [pesoRows] = await mysql.query(
      `SELECT COALESCE(SUM(ponderacion), 0) AS total
       FROM nota_curso
       WHERE id_curso = ?
         AND id_alumno = ?
         AND id_nota <> ?`,
      [idCurso, idAlumno, id]
    );

    const pesoOtrasNotas = Number(pesoRows[0].total);

    if (pesoOtrasNotas + ponderacion > 100) {
      return res.status(400).json({
        message: 'La ponderación total del curso no puede superar 100%'
      });
    }

    const [result] = await mysql.query(
      `UPDATE nota_curso
       SET
         id_curso = ?,
         id_alumno = ?,
         nombre_evaluacion = ?,
         calificacion = ?,
         ponderacion = ?
       WHERE id_nota = ?`,
      [
        idCurso,
        idAlumno,
        nombreEvaluacion,
        calificacion,
        ponderacion,
        id
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Nota no encontrada'
      });
    }

    const [rows] = await mysql.query(
      `SELECT
        id_nota,
        id_curso,
        id_alumno,
        nombre_evaluacion,
        calificacion,
        ponderacion,
        fecha_registro
       FROM nota_curso
       WHERE id_nota = ?`,
      [id]
    );

    const notaActualizada = {
      ...rows[0],
      calificacion: Number(rows[0].calificacion),
      ponderacion: Number(rows[0].ponderacion)
    };

    res.json(notaActualizada);

  } catch (error) {
    console.error('Error al actualizar nota:', error);

    res.status(500).json({
      message: 'Error al actualizar la nota'
    });
  }
});


// ELIMINAR NOTA
app.delete('/api/notas/:id', guardNotas, async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: 'El ID debe ser un número entero'
      });
    }

    const [result] = await mysql.query(
      'DELETE FROM nota_curso WHERE id_nota = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Nota no encontrada'
      });
    }

    res.status(204).end();

  } catch (error) {
    console.error('Error al eliminar nota:', error);

    res.status(500).json({
      message: 'Error al eliminar la nota'
    });
  }
});

Object.keys(ids).forEach(r => {
  const k = ids[r], can = (req, op) => perms[r][op].includes(req.user.rol);
  const guard = op => (req, res, next) => can(req, op) ? next() : res.status(403).json({ message: 'Sin permisos' });

app.get(`/api/${r}`, guard('read'), async (req, res) => {
  let rows;

  if (r === 'notas') {
    const [result] = await mysql.query(`
      SELECT
        id_nota,
        id_curso,
        id_alumno,
        nombre_evaluacion,
        CAST(calificacion AS DECIMAL(5,2)) AS calificacion,
        CAST(ponderacion AS DECIMAL(5,2)) AS ponderacion,
        fecha_registro
      FROM nota_curso
      ORDER BY id_nota
    `);

    rows = result.map(n => ({
      ...n,
      calificacion: Number(n.calificacion),
      ponderacion: Number(n.ponderacion)
    }));

  } else if (r === 'alumnos') {

    const [result] = await mysql.query(`
      SELECT
        a.id_alumno,
        a.id_usuario,
        a.dni_apoderado,
        a.telefono,
        a.fecha_nacimiento,
        CONCAT(u.nombre, ' ', u.apellido) AS nombre_completo,
        u.dni AS usuario_dni,
        u.nombre AS usuario_nombre,
        u.apellido AS usuario_apellido,
        u.email AS usuario_email
      FROM alumno a
      INNER JOIN usuario u
        ON a.id_usuario = u.id_usuario
      ORDER BY a.id_alumno
    `);

    rows = result;

    // El estudiante solo puede ver su propio registro
    if (req.user.rol === 'estudiante') {
      rows = rows.filter(a =>
        a.id_usuario === req.user.id
      );
    }

  } else {

    rows = db[r];

  }

  // El estudiante solo puede ver sus propias notas
  if (r === 'notas' && req.user.rol === 'estudiante') {

    const [alumnoRows] = await mysql.query(
      'SELECT id_alumno FROM alumno WHERE id_usuario = ?',
      [req.user.id]
    );

    const idAlumno = alumnoRows.length > 0
      ? alumnoRows[0].id_alumno
      : null;

    rows = rows.filter(n =>
      idAlumno && Number(n.id_alumno) === Number(idAlumno)
    );
  }

    // PAGINACIÓN
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit) || 5, 1),
      50
    );

    const total = rows.length;

    const totalPages = Math.ceil(total / limit);

    const start = (page - 1) * limit;

    const paginatedRows = rows.slice(start, start + limit);

    res.json({
      data: paginatedRows,
      pagination: {
        page,
        limit,
        total,
        totalPages
      }
    });
  });

app.post('/api/alumnos', guardRoles('write'), async (req, res) => {
  let connection;

  try {
    const {
      usuario_dni,
      usuario_nombre,
      usuario_apellido,
      usuario_email,
      usuario_password,
      dni_apoderado,
      telefono,
      fecha_nacimiento
    } = req.body;

    // Validar datos del usuario
    if (
      !usuario_dni ||
      !usuario_nombre ||
      !usuario_apellido ||
      !usuario_email ||
      !usuario_password
    ) {
      return res.status(400).json({
        message: 'Los datos del usuario son obligatorios'
      });
    }

    // Validar datos del alumno
    if (!dni_apoderado) {
      return res.status(400).json({
        message: 'El DNI del apoderado es obligatorio'
      });
    }

    connection = await mysql.getConnection();

    await connection.beginTransaction();

    // 1. Crear el usuario con rol estudiante
    const [usuarioResult] = await connection.query(
      `INSERT INTO usuario
       (dni, nombre, apellido, email, password_hash, estado, id_rol)
       VALUES (?, ?, ?, ?, ?, 1, 3)`,
      [
        usuario_dni,
        usuario_nombre,
        usuario_apellido,
        usuario_email,
        usuario_password
      ]
    );

    const id_usuario = usuarioResult.insertId;

    // 2. Crear el alumno relacionado con ese usuario
    const [alumnoResult] = await connection.query(
      `INSERT INTO alumno
       (id_usuario, dni_apoderado, telefono, fecha_nacimiento)
       VALUES (?, ?, ?, ?)`,
      [
        id_usuario,
        dni_apoderado,
        telefono || null,
        fecha_nacimiento || null
      ]
    );

    // 3. Confirmar ambas operaciones
    await connection.commit();

    // 4. Obtener el alumno recién creado con sus datos de usuario
    const [rows] = await connection.query(
      `SELECT
        a.id_alumno,
        a.id_usuario,
        a.dni_apoderado,
        a.telefono,
        a.fecha_nacimiento,
        CONCAT(u.nombre, ' ', u.apellido) AS nombre_completo
       FROM alumno a
       INNER JOIN usuario u ON a.id_usuario = u.id_usuario
       WHERE a.id_alumno = ?`,
      [alumnoResult.insertId]
    );

    res.status(201).json(rows[0]);

  } catch (error) {

    if (connection) {
      await connection.rollback();
    }

    console.error('Error al crear alumno:', error);

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        message: 'El DNI o correo electrónico del usuario ya existe'
      });
    }

    res.status(500).json({
      message: 'Error al crear el alumno'
    });

  } finally {

    if (connection) {
      connection.release();
    }

  }
});


  app.post(`/api/${r}`, guard('write'), (req, res) => {

    // Validaciones específicas para notas
    if (r === 'notas') {

      const alumno = db.alumnos.find(
        a => a.id_alumno === Number(req.body.id_alumno)
      );

      if (!alumno) {
        return res.status(404).json({
          message: 'Alumno no encontrado'
        });
      }

      const curso = db.cursos.find(
        c => c.id_curso === Number(req.body.id_curso)
      );

      if (!curso) {
        return res.status(404).json({
          message: 'Curso no encontrado'
        });
      }

      // Validar ponderación
      if (
        typeof req.body.ponderacion !== 'number' ||
        req.body.ponderacion < 0 ||
        req.body.ponderacion > 100
      ) {
        return res.status(400).json({
          message: 'La ponderación debe estar entre 0 y 100'
        });
      }

      // Validar que la ponderación total no supere 100%
      const ponderacionActual = db.notas
        .filter(n =>
          n.id_alumno === Number(req.body.id_alumno) &&
          n.id_curso === Number(req.body.id_curso)
        )
        .reduce((total, n) => total + n.ponderacion, 0);

      if (ponderacionActual + req.body.ponderacion > 100) {
        return res.status(400).json({
          message: 'La ponderación total del curso no puede superar 100%'
        });
      }

      // Validar calificación
      if (
        typeof req.body.calificacion !== 'number' ||
        req.body.calificacion < 0 ||
        req.body.calificacion > 20
      ) {
        return res.status(400).json({
          message: 'La calificación debe estar entre 0 y 20'
        });
      }
    }

    const item = {
      ...req.body,
      [k]: Math.max(0, ...db[r].map(x => x[k])) + 1
    };

    if (r === 'usuarios' || r === 'cursos') {
      item.fecha_creacion = now();
    }

    if (r === 'notas') {
      item.fecha_registro = now();
    }

    db[r].push(item);

    res.status(201).json(item);
  });

  app.put(`/api/${r}/:id`, guard('write'), (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: 'El ID debe ser un número entero'
      });
    }

    const index = db[r].findIndex(x => x[k] === id);

    if (index === -1) {
      return res.status(404).json({
        message: `${r} no encontrado`
      });
    }

    // Validaciones específicas para notas
    if (r === 'notas') {

      const notaActual = db.notas[index];

      const alumno = db.alumnos.find(
        a => a.id_alumno === Number(req.body.id_alumno ?? notaActual.id_alumno)
      );

      if (!alumno) {
        return res.status(404).json({
          message: 'Alumno no encontrado'
        });
      }

      const curso = db.cursos.find(
        c => c.id_curso === Number(req.body.id_curso ?? notaActual.id_curso)
      );

      if (!curso) {
        return res.status(404).json({
          message: 'Curso no encontrado'
        });
      }

      const calificacion = req.body.calificacion ?? notaActual.calificacion;

      if (
        typeof calificacion !== 'number' ||
        calificacion < 0 ||
        calificacion > 20
      ) {
        return res.status(400).json({
          message: 'La calificación debe estar entre 0 y 20'
        });
      }

      const ponderacion = req.body.ponderacion ?? notaActual.ponderacion;

      if (
        typeof ponderacion !== 'number' ||
        ponderacion < 0 ||
        ponderacion > 100
      ) {
        return res.status(400).json({
          message: 'La ponderación debe estar entre 0 y 100'
        });
      }

      // Verificar que la ponderación total no supere 100%
      const otrasNotas = db.notas
        .filter((n, i) =>
          i !== index &&
          n.id_alumno === alumno.id_alumno &&
          n.id_curso === curso.id_curso
        );

      const ponderacionTotal = otrasNotas.reduce(
        (total, n) => total + n.ponderacion,
        0
      ) + ponderacion;

      if (ponderacionTotal > 100) {
        return res.status(400).json({
          message: 'La ponderación total del curso no puede superar 100%'
        });
      }
    }

    db[r][index] = {
      ...db[r][index],
      ...req.body,
      [k]: id
    };

    return res.status(200).json(db[r][index]);
  });

  app.delete('/api/alumnos/:id', guardRoles('write'), async (req, res) => {
  let connection;

  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: 'El ID debe ser un número entero'
      });
    }

    connection = await mysql.getConnection();
    await connection.beginTransaction();

    // Buscar el alumno y su usuario
    const [alumnoRows] = await connection.query(
      `SELECT id_alumno, id_usuario
       FROM alumno
       WHERE id_alumno = ?`,
      [id]
    );

    if (alumnoRows.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: 'Alumno no encontrado'
      });
    }

    const idUsuario = alumnoRows[0].id_usuario;

    // Eliminar primero las notas del alumno
    await connection.query(
      `DELETE FROM nota_curso
       WHERE id_alumno = ?`,
      [id]
    );

    // Eliminar el alumno
    await connection.query(
      `DELETE FROM alumno
       WHERE id_alumno = ?`,
      [id]
    );

    // Eliminar el usuario asociado
    await connection.query(
      `DELETE FROM usuario
       WHERE id_usuario = ?`,
      [idUsuario]
    );

    await connection.commit();

    res.status(204).end();

  } catch (error) {

    if (connection) {
      await connection.rollback();
    }

    console.error('Error al eliminar alumno:', error);

    res.status(500).json({
      message: 'Error al eliminar el alumno'
    });

  } finally {

    if (connection) {
      connection.release();
    }

  }
});
  
  app.delete(`/api/${r}/:id`, guard('write'), (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id)) {
      return res.status(400).json({
        message: 'El ID debe ser un número entero'
      });
    }

    const index = db[r].findIndex(x => x[k] === id);

    if (index === -1) {
      return res.status(404).json({
        message: `${r} no encontrado`
      });
    }

    db[r].splice(index, 1);

    return res.status(204).end();
  });
});
app.listen(3000, () => console.log('API en http://localhost:3000/api'));
