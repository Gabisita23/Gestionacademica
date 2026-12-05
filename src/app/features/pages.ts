import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { CursoService, NotaService } from '../core/services';

@Component({
  selector: 'app-login', standalone: true, imports: [ReactiveFormsModule],
  template: `
  <div class="login"><form class="card" [formGroup]="form" (ngSubmit)="submit()">
    <h2>Iniciar sesión</h2>
    <label>Email <input type="email" formControlName="email" /></label>
    <label>Contraseña <input type="password" formControlName="password" /></label>
    @if (error) { <p class="err">{{ error }}</p> }
    <button class="btn" [disabled]="form.invalid">Ingresar</button>
  </form></div>`
})
export class LoginComponent {
  private fb = inject(FormBuilder); private auth = inject(AuthService); private router = inject(Router);
  form = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]], password: ['', Validators.required] });
  error = '';
  submit() {
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: e => this.error = e.error?.message ?? 'No se pudo conectar con la API'
    });
  }
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
  <h2>Bienvenido, {{ auth.user()?.nombre }}</h2>
  <p>Rol: <b>{{ auth.user()?.rol }}</b></p>

  <div class="stats">
    <div class="card">
      <h3>{{ cursos }}</h3>
      <small>Cursos</small>
    </div>

    <div class="card">
      <h3>{{ notas }}</h3>
      <small>Notas registradas</small>
    </div>

    <div class="card">
      <h3>{{ promedio }}</h3>
      <small>Promedio ponderado</small>
    </div>
  </div>
  `
})
export class DashboardComponent implements OnInit {

  auth = inject(AuthService);
  private cs = inject(CursoService);
  private ns = inject(NotaService);

  cursos = 0;
  notas = 0;
  promedio = '-';

  ngOnInit() {

    console.log('Dashboard cargando datos...');

    forkJoin([
      this.cs.list(),
      this.ns.list()
    ]).subscribe({

      next: ([c, n]) => {

        console.log('NOTAS:', n);
        console.log('DATOS DE NOTAS:', n.data);
        console.log('CALIFICACIONES:', n.data.map(x => x.calificacion));
        console.log('PONDERACIONES:', n.data.map(x => x.ponderacion));

        this.cursos = c.pagination.total;
        this.notas = n.pagination.total;

        const peso = n.data.reduce(
          (s, x) => s + x.ponderacion,
          0
        );

        if (peso) {

          this.promedio = (
            n.data.reduce(
              (s, x) =>
                s + x.calificacion * x.ponderacion,
              0
            ) / peso
          ).toFixed(2);

        } else {

          this.promedio = '-';

        }
      },

      error: err => {

        console.error('ERROR EN DASHBOARD:', err);

      }

    });
  }
}

@Component({ selector: 'app-forbidden', standalone: true, imports: [RouterLink],
  template: `<h2>Acceso denegado</h2><p>No tienes permisos para ver esta sección.</p><a routerLink="/dashboard">Volver al inicio</a>` })
export class ForbiddenComponent {}

@Component({ selector: 'app-notfound', standalone: true, imports: [RouterLink],
  template: `<div style="padding:2rem"><h2>404 - Página no encontrada</h2><a routerLink="/dashboard">Volver al inicio</a></div>` })
export class NotFoundComponent {}
