import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { JwtPayload } from '../models/models';

export const API = 'http://localhost:3000/api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private _token = signal<string | null>(localStorage.getItem('token'));
  user = computed<JwtPayload | null>(() => this.decode(this._token()));

  get token() { return this._token(); }
  rol() { return this.user()?.rol; }
  isLoggedIn() { const u = this.user(); return !!u && u.exp * 1000 > Date.now(); }

  login(email: string, password: string) {
    return this.http.post<{ token: string }>(`${API}/login`, { email, password }).pipe(
      tap(r => { localStorage.setItem('token', r.token); this._token.set(r.token); }));
  }
  logout() {
    localStorage.removeItem('token'); this._token.set(null);
    this.router.navigate(['/login']);
  }
  private decode(t: string | null): JwtPayload | null {
    try { return JSON.parse(atob(t!.split('.')[1])); } catch { return null; }
  }
}
