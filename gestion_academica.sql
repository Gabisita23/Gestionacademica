CREATE DATABASE IF NOT EXISTS gestion_academica;

CREATE DATABASE gestion_academica;

USE gestion_academica;

CREATE TABLE rol (
    id_rol INT AUTO_INCREMENT PRIMARY KEY,
    nombre_rol VARCHAR(50) NOT NULL UNIQUE,
    descripcion VARCHAR(150)
);

CREATE TABLE usuario (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    dni VARCHAR(20) NOT NULL UNIQUE,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    estado TINYINT(1) NOT NULL DEFAULT 1,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    id_rol INT NOT NULL,

    CONSTRAINT fk_usuario_rol
        FOREIGN KEY (id_rol)
        REFERENCES rol(id_rol)
);

CREATE TABLE alumno (
    id_alumno INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    dni_apoderado VARCHAR(20) NOT NULL,
    telefono VARCHAR(20),
    fecha_nacimiento DATE,

    CONSTRAINT fk_alumno_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES usuario(id_usuario)
);

CREATE TABLE curso (
    id_curso INT AUTO_INCREMENT PRIMARY KEY,
    id_seccion INT NOT NULL,
    nombre VARCHAR(150) NOT NULL,
    descripcion VARCHAR(255),
    estado TINYINT(1) NOT NULL DEFAULT 1,
    fecha_creacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE nota_curso (
    id_nota INT AUTO_INCREMENT PRIMARY KEY,
    id_curso INT NOT NULL,
    id_alumno INT NOT NULL,
    nombre_evaluacion VARCHAR(150) NOT NULL,
    calificacion DECIMAL(5,2) NOT NULL,
    ponderacion DECIMAL(5,2) NOT NULL,
    fecha_registro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_nota_curso
        FOREIGN KEY (id_curso)
        REFERENCES curso(id_curso),

    CONSTRAINT fk_nota_alumno
        FOREIGN KEY (id_alumno)
        REFERENCES alumno(id_alumno)
);

USE gestion_academica;

INSERT INTO rol (id_rol, nombre_rol, descripcion) VALUES
(1, 'admin', 'Administrador del sistema'),
(2, 'profesor', 'Docente'),
(3, 'estudiante', 'Alumno');

INSERT INTO usuario
(id_usuario, dni, nombre, apellido, email, password_hash, estado, id_rol)
VALUES
(1, '70000001', 'Ana', 'Admin', 'admin@idat.edu.pe', 'admin123', 1, 1),
(2, '70000002', 'Pedro', 'Profe', 'profe@idat.edu.pe', 'profe123', 1, 2),
(3, '70000003', 'Luis', 'Alumno', 'alumno@idat.edu.pe', 'alumno123', 1, 3);

INSERT INTO alumno
(id_alumno, id_usuario, dni_apoderado, telefono, fecha_nacimiento)
VALUES
(1, 3, '40000001', '999888777', '2004-05-10');

INSERT INTO curso
(id_curso, id_seccion, nombre, descripcion, estado)
VALUES
(1, 1, 'Desarrollo de Interfaces 3', 'Angular, rutas, guards y JWT', 1),
(2, 1, 'Base de Datos', 'Modelado y SQL', 1);

INSERT INTO nota_curso
(id_nota, id_curso, id_alumno, nombre_evaluacion, calificacion, ponderacion)
VALUES
(1, 1, 1, 'Examen parcial', 16, 30),
(2, 1, 1, 'Examen final', 9, 70);

USE gestion_academica;

SELECT * FROM rol;
SELECT * FROM usuario;
SELECT * FROM alumno;
SELECT * FROM curso;
SELECT * FROM nota_curso;

USE gestion_academica;

SHOW TABLES;