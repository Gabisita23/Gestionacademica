import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

// Inserta el JWT en cada petición y gestiona errores de autenticación globalmente.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService), router = inject(Router);
  const authReq = auth.token ? req.clone({ setHeaders: { Authorization: `Bearer ${auth.token}` } }) : req;
  return next(authReq).pipe(catchError(err => {
    if (err.status === 401 && !req.url.endsWith('/login')) auth.logout();
    if (err.status === 403) router.navigate(['/no-autorizado']);
    return throwError(() => err);
  }));
};
