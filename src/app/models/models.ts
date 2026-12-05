export type RolNombre = 'admin' | 'profesor' | 'estudiante';
export interface Rol { id_rol: number; nombre_rol: string; descripcion?: string; }
export interface Usuario { id_usuario: number; dni: string; nombre: string; apellido: string; email: string; password_hash?: string; estado: number; fecha_creacion: string; id_rol: number; }
export interface Alumno { id_alumno: number; id_usuario: number; dni_apoderado: string; telefono: string; fecha_nacimiento: string; nombre_completo?: string; }
export interface Curso { id_curso: number; id_seccion: number; nombre: string; descripcion?: string; estado: number; fecha_creacion: string; }
export interface NotaCurso { id_nota: number; id_curso: number; id_alumno: number; nombre_evaluacion: string; calificacion: number; ponderacion: number; fecha_registro: string; }
export interface JwtPayload { id: number; nombre: string; rol: RolNombre; exp: number; }
