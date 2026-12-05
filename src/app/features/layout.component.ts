import { Component, inject } from '@angular/core';
import {
  RouterLink,
  RouterLinkActive,
  RouterOutlet
} from '@angular/router';
import { AuthService } from '../core/auth.service';

const NAV = [
  {
    path: '/dashboard',
    label: 'Inicio',
    icon: '⌂',
    roles: ['admin', 'profesor', 'estudiante']
  },
  {
    path: '/usuarios',
    label: 'Usuarios',
    icon: '♙',
    roles: ['admin']
  },
  {
    path: '/roles',
    label: 'Roles',
    icon: '◈',
    roles: ['admin']
  },
  {
    path: '/alumnos',
    label: 'Alumnos',
    icon: '♙',
    roles: ['admin', 'profesor']
  },
  {
    path: '/cursos',
    label: 'Cursos',
    icon: '▣',
    roles: ['admin', 'profesor', 'estudiante']
  },
  {
    path: '/notas',
    label: 'Notas',
    icon: '▤',
    roles: ['admin', 'profesor', 'estudiante']
  }
];

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  template: `
    <div class="app-shell">

      <!-- BARRA LATERAL -->
      <aside class="sidebar">

        <div class="brand">
          <div class="brand-icon">🎓</div>

          <div class="brand-text">
            <strong>Gestión</strong>
            <span>Académica</span>
          </div>
        </div>

        <div class="menu-title">
          MENÚ PRINCIPAL
        </div>

        <nav class="sidebar-nav">

          @for (n of links(); track n.path) {

            <a
              class="nav-item"
              [routerLink]="n.path"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: n.path === '/dashboard' }"
            >
              <span class="nav-icon">
                {{ n.icon }}
              </span>

              <span>
                {{ n.label }}
              </span>
            </a>

          }

        </nav>

        <div class="sidebar-bottom">

          <div class="user-mini">

            <div class="avatar">
              {{ iniciales() }}
            </div>

            <div class="user-info">
              <strong>{{ auth.user()?.nombre }}</strong>
              <span>{{ nombreRol() }}</span>
            </div>

          </div>

          <button
            class="logout-btn"
            type="button"
            (click)="auth.logout()"
          >
            <span>⇥</span>
            Cerrar sesión
          </button>

        </div>

      </aside>


      <!-- CONTENIDO PRINCIPAL -->
      <section class="content-area">

        <!-- ENCABEZADO -->
        <header class="topbar">

          <div>
            <span class="welcome-label">
              Plataforma académica
            </span>

            <h1>
              Gestión Académica
            </h1>
          </div>

          <div class="top-user">

            <div class="top-avatar">
              {{ iniciales() }}
            </div>

            <div class="top-user-info">
              <strong>
                {{ auth.user()?.nombre }}
              </strong>

              <span>
                {{ nombreRol() }}
              </span>
            </div>

          </div>

        </header>


        <!-- CONTENIDO DE CADA PÁGINA -->
        <main class="main-content">
          <router-outlet />
        </main>

      </section>

    </div>


    <style>

      /* ================================
         ESTRUCTURA GENERAL
         ================================ */

      :host {
        display: block;
        min-height: 100vh;
        font-family:
          Inter,
          "Segoe UI",
          Arial,
          sans-serif;
        color: #202033;
      }

      * {
        box-sizing: border-box;
      }

      .app-shell {
        min-height: 100vh;
        display: flex;
        background: #f5f5fa;
      }


      /* ================================
         BARRA LATERAL
         ================================ */

      .sidebar {
        width: 250px;
        min-height: 100vh;
        background: #ffffff;
        border-right: 1px solid #e8e7ef;
        display: flex;
        flex-direction: column;
        position: fixed;
        left: 0;
        top: 0;
        bottom: 0;
        z-index: 10;
      }


      /* LOGO */

      .brand {
        height: 82px;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 0 24px;
        border-bottom: 1px solid #eeeeF3;
      }

      .brand-icon {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        background: #7028e4;
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 21px;
        box-shadow: 0 5px 14px rgba(112, 40, 228, 0.22);
      }

      .brand-text {
        display: flex;
        flex-direction: column;
        line-height: 1.2;
      }

      .brand-text strong {
        font-size: 16px;
        color: #242338;
      }

      .brand-text span {
        font-size: 13px;
        color: #77758a;
      }


      /* MENÚ */

      .menu-title {
        padding: 28px 24px 12px;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 1px;
        color: #9b99a8;
      }

      .sidebar-nav {
        padding: 0 14px;
        display: flex;
        flex-direction: column;
        gap: 5px;
      }

      .nav-item {
        height: 46px;
        padding: 0 14px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        gap: 13px;
        text-decoration: none;
        color: #656375;
        font-size: 14px;
        font-weight: 500;
        transition:
          background 0.2s ease,
          color 0.2s ease,
          transform 0.2s ease;
      }

      .nav-item:hover {
        background: #f5efff;
        color: #7028e4;
      }

      .nav-item.active {
        background: #7028e4;
        color: white;
        box-shadow: 0 5px 14px rgba(112, 40, 228, 0.18);
      }

      .nav-icon {
        width: 25px;
        text-align: center;
        font-size: 18px;
        line-height: 1;
      }


      /* PARTE INFERIOR */

      .sidebar-bottom {
        margin-top: auto;
        padding: 16px;
        border-top: 1px solid #eeeeF3;
      }

      .user-mini {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px;
        margin-bottom: 10px;
      }

      .avatar,
      .top-avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        background: #eee5ff;
        color: #7028e4;
        font-weight: 700;
      }

      .avatar {
        width: 38px;
        height: 38px;
        font-size: 12px;
      }

      .user-info {
        min-width: 0;
        display: flex;
        flex-direction: column;
      }

      .user-info strong {
        font-size: 12px;
        color: #343246;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .user-info span {
        font-size: 11px;
        color: #8a8798;
        text-transform: capitalize;
      }

      .logout-btn {
        width: 100%;
        height: 40px;
        border: 1px solid #e3e1e9;
        border-radius: 9px;
        background: white;
        color: #696777;
        font-size: 13px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        transition: 0.2s;
      }

      .logout-btn:hover {
        border-color: #7028e4;
        color: #7028e4;
        background: #faf7ff;
      }


      /* ================================
         ÁREA PRINCIPAL
         ================================ */

      .content-area {
        margin-left: 250px;
        width: calc(100% - 250px);
        min-height: 100vh;
      }


      /* ================================
         TOPBAR
         ================================ */

      .topbar {
        height: 82px;
        padding: 0 38px;
        background: #ffffff;
        border-bottom: 1px solid #e8e7ef;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .welcome-label {
        font-size: 11px;
        color: #8c899b;
      }

      .topbar h1 {
        margin: 3px 0 0;
        font-size: 19px;
        color: #25243a;
        font-weight: 700;
      }

      .top-user {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .top-avatar {
        width: 40px;
        height: 40px;
        font-size: 12px;
      }

      .top-user-info {
        display: flex;
        flex-direction: column;
      }

      .top-user-info strong {
        font-size: 13px;
        color: #333143;
      }

      .top-user-info span {
        font-size: 11px;
        color: #8b8998;
        text-transform: capitalize;
      }


      /* ================================
         CONTENIDO
         ================================ */

      .main-content {
        padding: 32px 38px 45px;
        max-width: 1500px;
      }


      /* ================================
         RESPONSIVE
         ================================ */

      @media (max-width: 900px) {

        .sidebar {
          width: 76px;
        }

        .brand {
          justify-content: center;
          padding: 0;
        }

        .brand-text,
        .menu-title,
        .nav-item span:not(.nav-icon),
        .user-info,
        .logout-btn {
          display: none;
        }

        .sidebar-nav {
          padding: 0 10px;
        }

        .nav-item {
          justify-content: center;
          padding: 0;
        }

        .user-mini {
          justify-content: center;
          padding: 8px 0;
        }

        .content-area {
          margin-left: 76px;
          width: calc(100% - 76px);
        }

        .topbar {
          padding: 0 22px;
        }

        .main-content {
          padding: 24px 20px;
        }

      }

    </style>
  `
})
export class LayoutComponent {

  auth = inject(AuthService);

  links() {
    return NAV.filter(
      n => n.roles.includes(this.auth.rol()!)
    );
  }

  iniciales(): string {
    const nombre = this.auth.user()?.nombre ?? '';

    const partes = nombre
      .trim()
      .split(' ')
      .filter(Boolean);

    if (partes.length === 0) {
      return 'U';
    }

    if (partes.length === 1) {
      return partes[0].substring(0, 2).toUpperCase();
    }

    return (
      partes[0][0] +
      partes[1][0]
    ).toUpperCase();
  }

  nombreRol(): string {
    const rol = this.auth.rol();

    switch (rol) {
      case 'admin':
        return 'Administrador';

      case 'profesor':
        return 'Profesor';

      case 'estudiante':
        return 'Estudiante';

      default:
        return 'Usuario';
    }
  }
}