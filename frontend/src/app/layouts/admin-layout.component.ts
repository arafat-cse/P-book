import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { AuthService } from '../core/services/auth.service';
import { DashboardSidebarComponent } from '../shared/components/dashboard-sidebar.component';

@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, DashboardSidebarComponent],
  template: `
    <div class="dashboard-shell admin-shell">
      <app-dashboard-sidebar
        [title]="'Admin'"
        [subtitle]="'Books and payments'"
        [items]="navItems"
      />

      <section class="dashboard-content">
        <header class="dash-topbar">
          <div>
            <p class="eyebrow">Admin Panel</p>
            <h1>{{ authService.user()?.name }}</h1>
          </div>
          <button type="button" class="link-chip ghost" (click)="logout()">Logout</button>
        </header>

        <router-outlet />
      </section>
    </div>
  `,
})
export class AdminLayoutComponent {
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly navItems = [
    { label: 'Dashboard', path: '/admin/dashboard' },
    { label: 'Books', path: '/admin/books' },
    { label: 'Payments', path: '/admin/payments' },
    { label: 'Users', path: '/admin/users' },
  ];

  protected logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/');
  }
}
