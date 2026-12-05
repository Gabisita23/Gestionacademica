import { Routes } from '@angular/router';
import { authGuard, loginGuard } from './core/guards';
import { LayoutComponent } from './features/layout.component';

export const routes: Routes = [
  { path: 'login', canActivate: [loginGuard], loadComponent: () => import('./features/pages').then(m => m.LoginComponent) },
  {
    path: '', component: LayoutComponent, canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', loadComponent: () => import('./features/pages').then(m => m.DashboardComponent) },
      { path: 'no-autorizado', loadComponent: () => import('./features/pages').then(m => m.ForbiddenComponent) },
      { path: '', loadChildren: () => import('./features/crud/crud.routes').then(m => m.CRUD_ROUTES) }
    ]
  },
  { path: '**', loadComponent: () => import('./features/pages').then(m => m.NotFoundComponent) }
];
