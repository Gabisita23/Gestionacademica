import { Component, Injector, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { forkJoin, of } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { AuthService } from '../../core/auth.service';
import { CrudService } from '../../core/services';
import { CrudConfig, Field } from './crud-configs';
import { EstadoPipe } from '../../shared/estado.pipe';
import { NotaDirective } from '../../shared/nota.directive';

// Una fila de la tabla de notas: un alumno en un curso con todas sus evaluaciones.
interface GrupoNotas {
  id_curso: number;
  id_alumno: number;
  lista: any[];
  promedio: number | null;
  ponderacionTotal: number;
}

// Componente reutilizable: tabla + formulario CRUD según la configuración de la ruta.
@Component({
  selector: 'app-crud',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    FormsModule,
    DatePipe,
    EstadoPipe,
    NotaDirective
  ],

  template: `
    <!-- ENCABEZADO -->
    <div class="page-head">
      <div>
        <span class="page-kicker">Gestión académica</span>
        <h2>{{ cfg.title }}</h2>
        <p class="page-description">
          Administra la información registrada en la plataforma.
        </p>
      </div>

      @if (canWrite && !editing) {
        <button class="btn primary" (click)="openForm()">
          + {{ article }} {{ singularTitle }}
        </button>
      }
    </div>

    <!-- MENSAJE DE ERROR -->
    @if (error) {
      <div class="alert-error">
        <span>⚠</span>
        <span>{{ error }}</span>
      </div>
    }

    <!-- FORMULARIO -->
    @if (editing) {
      <section class="card form-card">

        <div class="form-header">
          <div>
            <span class="form-kicker">
              {{ editId ? 'Actualización' : 'Registro' }}
            </span>

            <h3>
              {{ editId ? 'Editar' : article }} {{ singularTitle }}
            </h3>

            <p>
              {{ editId
                ? 'Actualiza la información del registro seleccionado.'
                : 'Completa la información para registrar un nuevo elemento.' }}
            </p>
          </div>

          <button
            type="button"
            class="close-btn"
            (click)="editing = false"
            aria-label="Cerrar">
            ×
          </button>
        </div>

        <form
          [formGroup]="form"
          (ngSubmit)="save()"
          class="form-content">

          <div class="form-grid">

            @for (f of formFields; track f.key) {

              @if (f.type === 'checkbox') {

                <div class="field checkbox-field">
                  <label class="checkbox-label">

                    <input
                      type="checkbox"
                      [formControlName]="f.key" />

                    <span>
                      <strong>{{ f.label }}</strong>
                      <small>
                        El registro se encuentra activo.
                      </small>
                    </span>

                  </label>
                </div>

              } @else {

                <div
                  class="field"
                  [class.full-width]="
                    f.type === 'textarea' ||
                    f.type === 'password' ||
                    f.key === 'email'
                  ">

                  <label [for]="f.key">
                    {{ f.label }}

                    @if (f.required) {
                      <span class="required">*</span>
                    }
                  </label>

                  @switch (f.type) {

                    @case ('select') {

                      <select
                        [id]="f.key"
                        [formControlName]="f.key">

                        <option [ngValue]="null">
                          -- Seleccione --
                        </option>

                        @for (o of opts[f.key]; track o.value) {
                          <option [ngValue]="o.value">
                            {{ o.label }}
                          </option>
                        }

                      </select>
                    }

                    @case ('textarea') {

                      <textarea
                        [id]="f.key"
                        [formControlName]="f.key"
                        rows="4"
                        [placeholder]="f.placeholder || ''">
                      </textarea>
                    }

                    @default {

                      <input
                        [id]="f.key"
                        [type]="f.type"
                        [formControlName]="f.key"
                        [placeholder]="f.placeholder || ''"
                        [attr.min]="f.min ?? null"
                        [attr.max]="f.max ?? null"
                        [attr.step]="f.step ?? null" />

                    }
                  }

                  @if (f.help) {
                    <small class="field-help">
                      {{ f.help }}
                    </small>
                  }

                  @if (
                    form.get(f.key)?.touched &&
                    form.get(f.key)?.invalid
                  ) {
                    <small class="field-error">
                      Campo obligatorio o inválido.
                    </small>
                  }

                </div>
              }
            }

          </div>

          <div class="form-divider"></div>

          <div class="form-actions">

            <button
              class="btn secondary"
              type="button"
              (click)="editing = false">
              Cancelar
            </button>

            <button
              class="btn primary"
              type="submit"
              [disabled]="form.invalid">
              {{ editId ? 'Guardar cambios' : 'Guardar' }}
            </button>

          </div>

        </form>
      </section>
    }

    <!-- TABLA -->
    <section class="card table-card">

      <div class="table-header">
        <div>
          <h3>Registros</h3>
          <p>
            Información registrada en {{ cfg.title.toLowerCase() }}.
          </p>
        </div>

        @if (total > 0) {
          <span class="record-count">
            {{ total }} registro{{ total === 1 ? '' : 's' }}
          </span>
        }
      </div>

      <div class="table-wrapper">

        @if (isNotas) {

          <table class="notas-table">

            <thead>
              <tr>
                <th>Curso</th>
                <th>Alumno</th>

                <th class="nota-col">
                  Examen parcial
                  <small class="nota-ponderacion-header">30%</small>
                </th>

                <th class="nota-col">
                  Examen final
                  <small class="nota-ponderacion-header">70%</small>
                </th>

                <th class="nota-col">Promedio</th>

                @if (canWrite) {
                  <th class="actions-header">Acciones</th>
                }
              </tr>
            </thead>

            <tbody>

              @for (g of gruposPagina; track g.id_curso + '-' + g.id_alumno) {

              <tr>

                <td>
                  {{ nombreCurso(g.id_curso) }}
                </td>

                <td>
                  {{ nombreAlumno(g.id_alumno) }}
                </td>

                <!-- EXAMEN PARCIAL -->
                <td class="nota-col">

                  @if (isEditingGroup(g)) {

                    <input
                      class="nota-input"
                      type="number"
                      min="0"
                      max="20"
                      step="0.01"
                      [(ngModel)]="draftNotas.parcial" />

                  } @else {

                    @if (getNota(g, 'Examen parcial'); as n) {

                      <div class="nota-linea">
                        <span [appNota]="n.calificacion">
                          {{ n.calificacion }}
                        </span>
                      </div>

                    } @else {

                      <span class="nota-vacia">—</span>

                    }

                  }

                </td>

                <!-- EXAMEN FINAL -->
                <td class="nota-col">

                  @if (isEditingGroup(g)) {

                    <input
                      class="nota-input"
                      type="number"
                      min="0"
                      max="20"
                      step="0.01"
                      [(ngModel)]="draftNotas.final" />

                  } @else {

                    @if (getNota(g, 'Examen final'); as n) {

                      <div class="nota-linea">
                        <span [appNota]="n.calificacion">
                          {{ n.calificacion }}
                        </span>
                      </div>

                    } @else {

                      <span class="nota-vacia">—</span>

                    }

                  }

                </td>

                <!-- PROMEDIO -->
                <td class="nota-col">

                  @if (g.promedio !== null) {

                    <strong class="promedio-chip">
                      {{ g.promedio }}
                    </strong>

                  } @else {

                    <span class="nota-vacia">—</span>

                  }

                </td>

                <!-- ACCIONES -->
                @if (canWrite) {

                  <td class="actions-cell">

                    @if (isEditingGroup(g)) {

                      <div class="nota-edit-actions">

                        <button
                          type="button"
                          class="table-action edit"
                          [disabled]="savingGroup"
                          (click)="saveGroup(g)">
                          {{ savingGroup ? 'Guardando...' : 'Guardar' }}
                        </button>

                        <button
                          type="button"
                          class="table-action delete"
                          (click)="cancelEditGroup()">
                          Cancelar
                        </button>

                      </div>

                    } @else {

                      <button
                        type="button"
                        class="table-action edit"
                        (click)="startEditGroup(g)">
                        Editar notas
                      </button>

                    }

                  </td>

                }

              </tr>

              } @empty {

                <tr>

                  <td
                    class="empty-cell"
                    [attr.colspan]="canWrite ? 6 : 5">

                    <div class="empty-state">

                      <div class="empty-icon">▦</div>

                      <strong>No hay registros todavía</strong>

                      <span>
                        Aún no se han registrado elementos en esta sección.
                      </span>

                      @if (canWrite) {

                        <button
                          class="btn primary small"
                          (click)="openForm()">
                          + Crear {{ singularTitle }}
                        </button>

                      }

                    </div>

                  </td>

                </tr>

              }

            </tbody>

          </table>

        } @else {

        <table>

          <thead>
            <tr>
              @for (f of tableFields; track f.key) {
                <th>{{ f.label }}</th>
              }

              @if (canWrite) {
                <th class="actions-header">Acciones</th>
              }
            </tr>
          </thead>

          <tbody>

            @for (r of rows; track r[idKey]) {

              <tr>

                @for (f of tableFields; track f.key) {

                  <td>

                    @if (f.key === 'calificacion') {

                      <span [appNota]="r[f.key]">
                        {{ r[f.key] }}
                      </span>

                    }

                    @else if (f.type === 'checkbox') {

                      <span class="status-badge">
                        {{ r[f.key] | estado }}
                      </span>

                    }

                    @else if (f.type === 'date') {

                      {{ r[f.key] | date: 'dd/MM/yyyy' }}

                    }

                    @else if (f.type === 'select') {

                      {{ label(f, r[f.key]) }}

                    }

                    @else {

                      {{ r[f.key] }}

                    }

                  </td>
                }

                @if (canWrite) {

                  <td class="actions-cell">

                    <button
                      class="table-action edit"
                      (click)="openForm(r)">
                      Editar
                    </button>

                    <button
                      class="table-action delete"
                      (click)="remove(r)">
                      Eliminar
                    </button>

                  </td>
                }

              </tr>

            }

            @empty {

              <tr>
                <td
                  class="empty-cell"
                  [attr.colspan]="tableFields.length + (canWrite ? 1 : 0)">

                  <div class="empty-state">

                    <div class="empty-icon">
                      ▦
                    </div>

                    <strong>No hay registros todavía</strong>

                    <span>
                      Aún no se han registrado elementos en esta sección.
                    </span>

                    @if (canWrite) {
                      <button
                        class="btn primary small"
                        (click)="openForm()">
                        + Crear {{ singularTitle }}
                      </button>
                    }

                  </div>

                </td>
              </tr>

            }

          </tbody>

        </table>

        }

      </div>

      <!-- PAGINACIÓN -->
      <div class="pagination">

        <button
          class="pagination-btn"
          (click)="previousPage()"
          [disabled]="page === 1">
          ← Anterior
        </button>

        <span class="pagination-info">
          Página <strong>{{ page }}</strong>
          de
          <strong>{{ totalPages }}</strong>
        </span>

        <button
          class="pagination-btn"
          (click)="nextPage()"
          [disabled]="page === totalPages">
          Siguiente →
        </button>

      </div>

    </section>
  `
})

export class CrudComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private injector = inject(Injector);
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);

  cfg: CrudConfig = this.route.snapshot.data['config'];

  svc!: CrudService<any>;

  rows: any[] = [];

  opts: Record<
    string,
    { value: number; label: string }[]
  > = {};

  form = this.fb.group({});

  editing = false;

  editId: number | null = null;

  error = '';

  page = 1;
  limit = 5;
  total = 0;
  totalPages = 1;

  get idKey() {
    return this.svc.idKey;
  }

  get canWrite() {
    return this.cfg.writeRoles.includes(
      this.auth.rol()!
    );
  }

  get formFields() {
    return this.cfg.fields.filter(
      f => !f.hideInForm
    );
  }

  get tableFields() {
    return this.cfg.fields.filter(
      f => !f.hideInTable
    );
  }

  get singularTitle(): string {

    const titles: Record<string, string> = {
      'Usuarios': 'usuario',
      'Roles': 'rol',
      'Alumnos': 'alumno',
      'Cursos': 'curso',
      'Notas por curso': 'nota'
    };

    return titles[this.cfg.title] ?? 'registro';
  }

  get article(): string {
    return this.singularTitle === 'nota' ? 'Nueva' : 'Nuevo';
  }

  get isNotas(): boolean {
    return this.cfg.title === 'Notas por curso';
  }

  // Notas agrupadas por alumno + curso (una fila por alumno).
  grupos: GrupoNotas[] = [];

  // Columnas dinámicas: una por cada evaluación registrada.
  evaluaciones: string[] = [];

  // Fila de notas que se encuentra actualmente en edición.
  editingGroupKey: string | null = null;

  // Valores temporales mientras el profesor edita las notas.
  draftNotas: {
    parcial: number | null;
    final: number | null;
  } = {
    parcial: null,
    final: null
  };

  savingGroup = false;

  notasDe(g: GrupoNotas, ev: string): any[] {
    return g.lista.filter(
      n => String(n.nombre_evaluacion ?? '').trim() === ev
    );
  }

  private grupoKey(g: GrupoNotas): string {
    return `${g.id_curso}-${g.id_alumno}`;
  }

  getNota(g: GrupoNotas, evaluacion: string): any | null {
    return g.lista.find(
      n => String(n.nombre_evaluacion ?? '').trim() === evaluacion
    ) ?? null;
  }

  isEditingGroup(g: GrupoNotas): boolean {
    return this.editingGroupKey === this.grupoKey(g);
  }

  startEditGroup(g: GrupoNotas): void {

    const parcial = this.getNota(g, 'Examen parcial');
    const final = this.getNota(g, 'Examen final');

    this.editingGroupKey = this.grupoKey(g);

    this.draftNotas = {
      parcial: parcial?.calificacion ?? null,
      final: final?.calificacion ?? null
    };

    this.error = '';
  }

  cancelEditGroup(): void {

    this.editingGroupKey = null;

    this.draftNotas = {
      parcial: null,
      final: null
    };

    this.error = '';
  }

saveGroup(g: GrupoNotas): void {

  if (this.savingGroup) {
    return;
  }

  const parcial =
    this.draftNotas.parcial !== null
      ? Number(this.draftNotas.parcial)
      : null;

  const final =
    this.draftNotas.final !== null
      ? Number(this.draftNotas.final)
      : null;

  // Debe haber al menos una nota para guardar
  if (parcial === null && final === null) {
    this.error = 'Debe ingresar al menos una nota.';
    return;
  }

  // Validar parcial solo si fue ingresado
  if (
    parcial !== null &&
    (
      !Number.isFinite(parcial) ||
      parcial < 0 ||
      parcial > 20
    )
  ) {
    this.error = 'La nota del examen parcial debe estar entre 0 y 20.';
    return;
  }

  // Validar final solo si fue ingresado
  if (
    final !== null &&
    (
      !Number.isFinite(final) ||
      final < 0 ||
      final > 20
    )
  ) {
    this.error = 'La nota del examen final debe estar entre 0 y 20.';
    return;
  }

  this.savingGroup = true;

  const notaParcial = this.getNota(g, 'Examen parcial');
  const notaFinal = this.getNota(g, 'Examen final');

  const requests: any[] = [];

  // EXAMEN PARCIAL
  if (parcial !== null) {

    if (notaParcial) {

      requests.push(
        this.svc.update(
          notaParcial.id_nota,
          {
            calificacion: parcial,
            ponderacion: 30,
            nombre_evaluacion: 'Examen parcial',
            id_curso: g.id_curso,
            id_alumno: g.id_alumno
          }
        )
      );

    } else {

      requests.push(
        this.svc.create({
          id_curso: g.id_curso,
          id_alumno: g.id_alumno,
          nombre_evaluacion: 'Examen parcial',
          calificacion: parcial,
          ponderacion: 30
        })
      );

    }
  }

  // EXAMEN FINAL
  if (final !== null) {

    if (notaFinal) {

      requests.push(
        this.svc.update(
          notaFinal.id_nota,
          {
            calificacion: final,
            ponderacion: 70,
            nombre_evaluacion: 'Examen final',
            id_curso: g.id_curso,
            id_alumno: g.id_alumno
          }
        )
      );

    } else {

      requests.push(
        this.svc.create({
          id_curso: g.id_curso,
          id_alumno: g.id_alumno,
          nombre_evaluacion: 'Examen final',
          calificacion: final,
          ponderacion: 70
        })
      );

    }
  }

  forkJoin(requests).subscribe({

    next: () => {

      this.editingGroupKey = null;

      this.draftNotas = {
        parcial: null,
        final: null
      };

      this.savingGroup = false;

      this.load();
    },

    error: e => {

      this.savingGroup = false;

      this.error =
        e.error?.message ??
        'No se pudieron guardar las notas.';
    }

  });
}

  get gruposPagina(): GrupoNotas[] {
    const ini = (this.page - 1) * this.limit;
    return this.grupos.slice(ini, ini + this.limit);
  }

  nombreCurso(id: number): string {
    return this.opts['id_curso']?.find(o => o.value === id)?.label
      ?? `Curso #${id}`;
  }

  nombreAlumno(id: number): string {
    return this.opts['id_alumno']?.find(o => o.value === id)?.label
      ?? `Alumno #${id}`;
  }

  private buildGrupos(notas: any[]) {

    const mapa = new Map<string, GrupoNotas>();
    const evals: string[] = [];

    for (const n of notas) {

      const key = `${n.id_curso}-${n.id_alumno}`;
      let g = mapa.get(key);

      if (!g) {
        g = {
          id_curso: n.id_curso,
          id_alumno: n.id_alumno,
          lista: [],
          promedio: null,
          ponderacionTotal: 0
        };
        mapa.set(key, g);
      }

      g.lista.push(n);

      const ev = String(n.nombre_evaluacion ?? '').trim();

      if (!evals.includes(ev)) {
        evals.push(ev);
      }
    }

    for (const g of mapa.values()) {

      const todas = g.lista;

      const pond = todas.reduce(
        (t, n) => t + Number(n.ponderacion || 0), 0
      );

      const prom = todas.reduce(
        (t, n) =>
          t +
          Number(n.calificacion || 0) *
          (Number(n.ponderacion || 0) / 100),
        0
      );

      g.ponderacionTotal = Number(pond.toFixed(2));
      g.promedio = pond === 0 ? null : Number(prom.toFixed(2));
    }

    this.grupos = [...mapa.values()];
    this.evaluaciones = evals;

    this.total = this.grupos.length;
    this.totalPages = Math.max(1, Math.ceil(this.total / this.limit));
    this.page = Math.min(this.page, this.totalPages);
  }

  // Trae TODAS las notas (el API pagina de 50 en 50) para agrupar por alumno.
  private loadNotas() {

    const pedir = (p: number) => this.svc.list(p, 50);

    pedir(1)
      .pipe(
        switchMap(first => {

          const n = first.pagination.totalPages;

          if (n <= 1) {
            return of([first]);
          }

          const resto = Array.from(
            { length: n - 1 },
            (_, i) => pedir(i + 2)
          );

          return forkJoin(resto).pipe(
            map(r => [first, ...r])
          );
        })
      )
      .subscribe({

        next: pages => {
          this.buildGrupos(pages.flatMap(p => p.data));
        },

        error: e => {
          this.error =
            e.error?.message ??
            'Error al cargar los registros.';
        }

      });
  }

  ngOnInit() {

    this.svc = this.injector.get(
      this.cfg.service
    );

    this.load();

    if (this.canWrite || this.isNotas) {

      this.cfg.fields
        .filter(f => f.options)
        .forEach(f => {

          const o = f.options!;

          this.opts[f.key] = [];

          this.injector
            .get(o.service)
            .list(1, 50)
            .subscribe({

              next: data => {

                this.opts[f.key] = data.data.map(
                  (d: any) => ({
                    value: d[o.value],
                    label: o.labels
                      .map(l => d[l])
                      .join(' ')
                  })
                );

              },

              error: () => {
                this.opts[f.key] = [];
              }

            });

        });

    }
  }

  load() {

    this.error = '';

    if (this.isNotas) {
      this.loadNotas();
      return;
    }

    this.svc
      .list(this.page, this.limit)
      .subscribe({

        next: d => {

          this.rows = d.data;

          this.page = d.pagination.page;

          this.limit = d.pagination.limit;

          this.total = d.pagination.total;

          this.totalPages =
            d.pagination.totalPages;
        },

        error: e => {

          this.error =
            e.error?.message ??
            'Error al cargar los registros.';
        }

      });
  }

  previousPage() {

    if (this.page > 1) {

      this.page--;

      if (!this.isNotas) {
        this.load();
      }
    }
  }

  nextPage() {

    if (this.page < this.totalPages) {

      this.page++;

      if (!this.isNotas) {
        this.load();
      }
    }
  }

  label(
    f: Field,
    value: any
  ): string {

    const option =
      this.opts[f.key]?.find(
        o => o.value === value
      );

    return option?.label ??
      String(value ?? '');
  }

  openForm(row?: any) {

    this.editId =
      row
        ? row[this.idKey]
        : null;

    this.error = '';

    const controls: any = {};

    this.formFields.forEach(f => {

      let v =
        row
          ? row[f.key]
          : (
              f.type === 'checkbox'
                ? true
                : null
            );

      if (f.type === 'checkbox') {
        v = !!v;
      }

      if (
        f.type === 'date' &&
        v
      ) {
        v = String(v)
          .substring(0, 10);
      }

      controls[f.key] = [

        v,

        f.required &&
        f.type !== 'checkbox' &&
        !(
          f.type === 'password' &&
          row
        )
          ? Validators.required
          : []

      ];

    });

    this.form =
      this.fb.group(controls);

    this.editing = true;
  }

  save() {

    const body: any = {
      ...this.form.value
    };

    this.formFields
      .filter(
        f => f.type === 'checkbox'
      )
      .forEach(
        f => {
          body[f.key] =
            body[f.key]
              ? 1
              : 0;
        }
      );

    if (!body.password_hash) {
      delete body.password_hash;
    }

    const req =
      this.editId
        ? this.svc.update(
            this.editId,
            body
          )
        : this.svc.create(body);

    req.subscribe({

      next: () => {

        this.editing = false;

        this.load();
      },

      error: e => {

        this.error =
          e.error?.message ??
          'No se pudo guardar el registro.';
      }

    });
  }

  remove(r: any) {

    if (
      confirm(
        '¿Está seguro de eliminar este registro?'
      )
    ) {

      this.svc
        .remove(r[this.idKey])
        .subscribe({

          next: () => this.load(),

          error: e => {

            this.error =
              e.error?.message ??
              'No se pudo eliminar el registro.';
          }

        });
    }
  }
}