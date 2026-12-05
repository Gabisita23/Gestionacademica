# 🎓 Gestión Académica

Sistema web para la gestión académica, desarrollado como proyecto final. La plataforma permite administrar usuarios, roles, alumnos, cursos y notas, utilizando Angular en el frontend, Node.js con Express en el backend y MySQL como base de datos.

---

## 📌 Descripción

**Gestión Académica** es una plataforma que permite gestionar información académica de manera organizada y centralizada.

El sistema cuenta con diferentes roles de usuario:

- 👩‍💼 **Administrador:** administra usuarios, roles, alumnos, cursos y notas.
- 👨‍🏫 **Profesor:** consulta alumnos y cursos, además de registrar y editar notas.
- 👨‍🎓 **Estudiante:** consulta su información y sus propias notas.

El sistema utiliza autenticación mediante **JWT** y control de permisos según el rol del usuario.

---

## 🛠️ Tecnologías utilizadas

### Frontend
- Angular
- TypeScript
- HTML5
- CSS3
- Angular Router
- Reactive Forms

### Backend
- Node.js
- Express.js
- JWT
- MySQL2

### Base de datos
- MySQL
- MySQL Workbench

### Herramientas
- Visual Studio Code
- Git
- GitHub
- Postman

---

## 📂 Estructura del proyecto

```text
Gestionacademica/
│
├── mock-api/
│   ├── db.js
│   ├── server.js
│   ├── server-backup.js
│   ├── package.json
│   └── package-lock.json
│
├── src/
│   └── app/
│       ├── core/
│       ├── features/
│       │   ├── alumnos/
│       │   └── crud/
│       ├── models/
│       └── shared/
│
├── gestion_academica.sql
├── package.json
├── angular.json
├── tsconfig.json
├── .gitignore
└── README.md
```

---

## 🗄️ Base de datos

La base de datos utilizada se llama:

```text
gestion_academica
```

El proyecto incluye el archivo:

```text
gestion_academica.sql
```

Este archivo contiene la estructura y datos iniciales necesarios para ejecutar el sistema.

### Tablas principales

- `rol`
- `usuario`
- `alumno`
- `curso`
- `nota_curso`

---

## ⚙️ Configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/Gabisita23/Gestionacademica.git
```

Luego ingresar a la carpeta:

```bash
cd Gestionacademica
```

---

### 2. Configurar MySQL

Abrir **MySQL Workbench** e importar el archivo:

```text
gestion_academica.sql
```

La conexión utilizada por el backend trabaja con:

```text
Host: localhost
Puerto: 3307
Usuario: root
Base de datos: gestion_academica
```

La contraseña es: 123456 de la base de datos.

---

### 3. Configurar el archivo `.env`

Dentro de la carpeta:

```text
mock-api/
```

crear un archivo llamado:

```text
.env
```

y colocar la contraseña correspondiente de MySQL:

```env
DB_PASSWORD=TU_CONTRASEÑA_DE_MYSQL
```

⚠️ **Importante:** el archivo `.env` no debe subirse a GitHub, ya que contiene información privada de configuración.

---

## 📦 Instalación de dependencias

### Frontend

Desde la carpeta principal del proyecto:

```bash
npm install
```

### Backend

Ingresar a la carpeta del backend:

```bash
cd mock-api
npm install
```

---

# ▶️ Ejecución del proyecto

Para ejecutar correctamente el sistema se deben utilizar **dos terminales al mismo tiempo**.

## 💻 Terminal 1 — Angular

En la primera terminal, ubicarse en la carpeta principal del proyecto:

```bash
npm start
```

Esto iniciará la aplicación Angular.

Generalmente estará disponible en:

```text
http://localhost:4200
```

---

## 🖥️ Terminal 2 — Node.js / Express

Abrir una segunda terminal y entrar a la carpeta del backend:

```bash
cd mock-api
```

Luego ejecutar:

```bash
node server.js
```

Esta terminal mantiene funcionando la API de Node.js y permite que Angular se comunique con el backend y la base de datos MySQL.

### ⚠️ Importante

**Las dos terminales deben permanecer ejecutándose mientras se utiliza el sistema:**

```text
TERMINAL 1
Angular
npm start
      ↓
http://localhost:4200


TERMINAL 2
Node.js / Express
cd mock-api
node server.js
      ↓
API + MySQL
```

Si se cierra alguna de las dos terminales, una parte del sistema dejará de funcionar correctamente.

---

# 🔐 Roles y permisos

## Administrador

Puede:

- Gestionar usuarios.
- Gestionar roles.
- Registrar y administrar alumnos.
- Registrar y administrar cursos.
- Registrar y editar notas.
- Eliminar registros según los permisos establecidos.

## Profesor

Puede:

- Consultar alumnos.
- Consultar cursos.
- Consultar notas.
- Registrar notas.
- Editar notas.

No puede:

- Gestionar usuarios.
- Gestionar roles.
- Registrar alumnos.
- Registrar cursos.
- Eliminar registros.

## Estudiante

Puede:

- Consultar su información.
- Consultar sus propias notas.

No puede:

- Registrar información.
- Editar información académica.
- Eliminar registros.

---

# 📚 Funcionalidades principales

### 👥 Gestión de usuarios
- Registro de usuarios.
- Inicio de sesión.
- Autenticación mediante JWT.
- Control de acceso según el rol.

### 👨‍🎓 Gestión de alumnos
- Registro de alumnos.
- Consulta de alumnos.
- Información del usuario asociado.
- Datos del apoderado.
- Teléfono y fecha de nacimiento.

### 📖 Gestión de cursos
- Registro de cursos.
- Consulta de cursos.
- Descripción y estado del curso.
- Paginación.

### 📝 Gestión de notas
- Registro de notas.
- Edición de notas.
- Validación de calificaciones entre 0 y 20.
- Validación de ponderaciones.
- Ponderación del examen parcial: **30%**.
- Ponderación del examen final: **70%**.
- Cálculo y visualización del promedio.
- Restricción de acceso según el rol.

---

# 👤 Usuarios de prueba

El proyecto incluye usuarios iniciales para realizar pruebas:

| Rol | Correo |
|---|---|
| Administrador | admin@idat.edu.pe |
| Profesor | profe@idat.edu.pe |
| Estudiante | alumno@idat.edu.pe |

Las credenciales iniciales se encuentran definidas en el archivo:

```text
gestion_academica.sql
```

---

# 🔒 Seguridad

El proyecto utiliza:

- Autenticación mediante JWT.
- Guards para controlar el acceso a las rutas.
- Interceptor para enviar el token de autenticación.
- Permisos diferenciados según el rol.
- Variables de entorno para la contraseña de MySQL.
- `.gitignore` para evitar subir archivos sensibles como `.env`.

---

# 📄 Archivos importantes

| Archivo | Descripción |
|---|---|
| `gestion_academica.sql` | Script de creación y datos iniciales de MySQL |
| `mock-api/server.js` | Servidor Node.js y API REST |
| `mock-api/db.js` | Configuración de conexión con MySQL |
| `src/app/core/auth.service.ts` | Servicio de autenticación |
| `src/app/core/guards.ts` | Control de acceso |
| `src/app/core/auth.interceptor.ts` | Envío del token JWT |
| `src/app/features/crud/` | Componentes y configuración del CRUD |
| `src/app/models/` | Modelos utilizados por la aplicación |

---

# 🚀 Resumen de ejecución

Para ejecutar el proyecto:

### Terminal 1

```bash
npm install
npm start
```

### Terminal 2

```bash
cd mock-api
npm install
node server.js
```

### Base de datos

Importar:

```text
gestion_academica.sql
```

y verificar que MySQL esté ejecutándose en el **puerto 3307**.

---

## 👩‍💻 Proyecto académico

**Proyecto Final — Gestión Académica**

Desarrollado utilizando Angular, Node.js, Express, JWT y MySQL.