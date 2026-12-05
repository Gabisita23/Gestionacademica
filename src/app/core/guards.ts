import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

// export const authGuard: CanActivateFn = () => {
  // const a = inject(AuthService), r = inject(Router);
  //return a.isLoggedIn() ? true : r.createUrlTree(['/login']);
//};
//export const loginGuard: CanActivateFn = () => {
  //const a = inject(AuthService), r = inject(Router);
  //return a.isLoggedIn() ? r.createUrlTree(['/dashboard']) : true;
//};
//export const roleGuard: CanActivateFn = route => {
  //const a = inject(AuthService), r = inject(Router);
  //const roles: string[] = route.data['roles'] ?? [];
  //return roles.includes(a.rol() ?? '') ? true : r.createUrlTree(['/no-autorizado']);
//};

export const authGuard: CanActivateFn = () => {
  const a = inject(AuthService);
  const r = inject(Router);

  return a.isLoggedIn()
    ? true
    : r.createUrlTree(['/login']);
};

export const loginGuard: CanActivateFn = () => {
  const a = inject(AuthService);
  const r = inject(Router);

  return a.isLoggedIn()
    ? r.createUrlTree(['/dashboard'])
    : true;
};

export const roleGuard: CanActivateFn = route => {
  const a = inject(AuthService);
  const r = inject(Router);

  const roles: string[] = route.data['roles'] ?? [];

  return roles.includes(a.rol() ?? '')
    ? true
    : r.createUrlTree(['/no-autorizado']);
};