# Gestión de cursos y usuarios (Angular + JWT)

SPA en Angular (standalone, v17+) con login JWT, guards (Auth, Login, Role), lazy loading,
HttpInterceptor y CRUD de: usuario, rol, alumno, curso y nota_curso.

## Instalación
1. Crear el proyecto base: `ng new gestion-cursos --routing --style=css --ssr=false`
2. Copiar `src/` de este repositorio sobre el `src/` del proyecto (reemplazar archivos).
3. Si `angular.json` usa `src/main.ts` e `src/index.html`, no hay nada más que configurar.

## Ejecución
- API simulada: `cd mock-api && npm install && npm start` (http://localhost:3000/api)
- Angular: `ng serve` (http://localhost:4200)

## Usuarios de prueba
| Rol | Email | Clave |
|---|---|---|
| admin | admin@idat.edu.pe | admin123 |
| profesor | profe@idat.edu.pe | profe123 |
| estudiante | alumno@idat.edu.pe | alumno123 |

## Permisos
- admin: CRUD en usuarios, roles, alumnos, cursos y notas
- profesor: consulta alumnos y cursos; CRUD de notas
- estudiante: consulta cursos y sus propias notas
