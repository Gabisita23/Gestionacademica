import { Routes } from '@angular/router';
import { roleGuard } from '../../core/guards';
import { CrudComponent } from './crud.component';
import { ALUMNO_CFG, CURSO_CFG, NOTA_CFG, ROL_CFG, USUARIO_CFG } from './crud-configs';

// Rutas hijas (lazy loading): cada formulario está protegido por RoleGuard.
export const CRUD_ROUTES: Routes = [
  { path: 'usuarios', component: CrudComponent, canActivate: [roleGuard], data: { roles: ['admin'], config: USUARIO_CFG } },
  { path: 'roles', component: CrudComponent, canActivate: [roleGuard], data: { roles: ['admin'], config: ROL_CFG } },
  { path: 'alumnos', component: CrudComponent, canActivate: [roleGuard], data: { roles: ['admin', 'profesor'], config: ALUMNO_CFG } },
  { path: 'cursos', component: CrudComponent, canActivate: [roleGuard], data: { roles: ['admin', 'profesor', 'estudiante'], config: CURSO_CFG } },
  { path: 'notas', component: CrudComponent, canActivate: [roleGuard], data: { roles: ['admin', 'profesor', 'estudiante'], config: NOTA_CFG } }
];
