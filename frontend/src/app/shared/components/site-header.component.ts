import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-site-header',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <header class="site-header">
      <a class="brand" routerLink="/">
        <span class="brand-mark">PB</span>
        <div>
          <strong>P-Book</strong>
          <small>Secure reader platform</small>
        </div>
      </a>

      <nav class="nav-links">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">Home</a>
        <a routerLink="/books" routerLinkActive="active">Books</a>
        <a routerLink="/about" routerLinkActive="active">About</a>
        <a routerLink="/contact" routerLinkActive="active">Contact</a>
      </nav>

      <div class="actions">
        @if (authService.isAuthenticated()) {
          <a class="user-link" [routerLink]="dashboardLink()">{{ authService.user()?.name }}</a>
          <ui5-button design="Transparent" (click)="authService.logout()">Logout</ui5-button>
        } @else {
          <ui5-button design="Transparent" routerLink="/auth">Login</ui5-button>
          <ui5-button design="Emphasized" routerLink="/auth" [attr.data-mode]="'register'">Get Started</ui5-button>
        }
      </div>
    </header>
  `,
  styles: `
    :host {
      position: sticky;
      top: 0;
      z-index: 50;
      display: block;
    }

    .site-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.4);
      background: rgba(255, 255, 255, 0.7);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      box-shadow: 0 4px 30px rgba(0, 0, 0, 0.03);
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: 0.9rem;
      text-decoration: none;
      color: #0f172a;
    }

    .brand-mark {
      display: grid;
      place-items: center;
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 0.95rem;
      background: linear-gradient(135deg, #0f766e, #ea580c);
      color: white;
      font-weight: 700;
    }

    .brand small {
      display: block;
      color: #64748b;
    }

    .nav-links {
      display: none;
      gap: 1rem;
    }

    .nav-links a,
    .user-link {
      color: #334155;
      text-decoration: none;
      font-weight: 600;
    }

    .nav-links a.active,
    .user-link {
      color: #0f766e;
    }

    .actions {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
    }

    @media (min-width: 900px) {
      .nav-links {
        display: inline-flex;
      }
    }
  `,
})
export class SiteHeaderComponent {
  protected readonly authService = inject(AuthService);
  protected readonly dashboardLink = computed(() => (this.authService.isAdmin() ? '/admin' : '/dashboard'));
}
