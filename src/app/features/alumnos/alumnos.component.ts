import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

interface Alumno {
  id_alumno: number;
  id_usuario: number;
  dni_apoderado: string;
  telefono: string;
  fecha_nacimiento: string;
  nombre_completo: string;
}

interface RespuestaAlumnos {
  data: Alumno[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

@Component({
  selector: 'app-alumnos',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './alumnos.component.html',
  styleUrl: './alumnos.component.css'
})
export class AlumnosComponent implements OnInit {

  alumnos: Alumno[] = [];

  paginaActual = 1;
  limite = 5;
  totalPaginas = 1;

  cargando = false;
  mensaje = '';

  private apiUrl = 'http://localhost:3000/api/alumnos';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarAlumnos();
  }

  cargarAlumnos(): void {
    this.cargando = true;
    this.mensaje = '';

    this.http.get<RespuestaAlumnos>(
      `${this.apiUrl}?page=${this.paginaActual}&limit=${this.limite}`
    ).subscribe({
      next: (respuesta) => {
        this.alumnos = respuesta.data;
        this.totalPaginas = respuesta.pagination.totalPages;
        this.cargando = false;
      },
      error: (error) => {
        console.error(error);
        this.mensaje = 'No se pudieron cargar los alumnos.';
        this.cargando = false;
      }
    });
  }

  siguientePagina(): void {
    if (this.paginaActual < this.totalPaginas) {
      this.paginaActual++;
      this.cargarAlumnos();
    }
  }

  paginaAnterior(): void {
    if (this.paginaActual > 1) {
      this.paginaActual--;
      this.cargarAlumnos();
    }
  }
}