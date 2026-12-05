import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API } from './auth.service';
import { Alumno, Curso, NotaCurso, Rol, Usuario } from '../models/models';

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Lógica HTTP centralizada; un servicio por entidad.
export abstract class CrudService<T> {
  protected http = inject(HttpClient);

  constructor(
    protected resource: string,
    public idKey: string
  ) {}

  private get url() {
    return `${API}/${this.resource}`;
  }

  list(page: number = 1, limit: number = 5) {
    return this.http.get<PaginatedResponse<T>>(
      `${this.url}?page=${page}&limit=${limit}`
    );
  }

  create(b: Partial<T>) {
    return this.http.post<T>(this.url, b);
  }

  update(id: number, b: Partial<T>) {
    return this.http.put<T>(`${this.url}/${id}`, b);
  }

  remove(id: number) {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class UsuarioService extends CrudService<Usuario> {
  constructor() {
    super('usuarios', 'id_usuario');
  }
}

@Injectable({ providedIn: 'root' })
export class RolService extends CrudService<Rol> {
  constructor() {
    super('roles', 'id_rol');
  }
}

@Injectable({ providedIn: 'root' })
export class AlumnoService extends CrudService<Alumno> {
  constructor() {
    super('alumnos', 'id_alumno');
  }
}

@Injectable({ providedIn: 'root' })
export class CursoService extends CrudService<Curso> {
  constructor() {
    super('cursos', 'id_curso');
  }
}

@Injectable({ providedIn: 'root' })
export class NotaService extends CrudService<NotaCurso> {
  constructor() {
    super('notas', 'id_nota');
  }
}