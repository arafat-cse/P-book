import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';

import { AuthService } from '../core/services/auth.service';
import { DashboardSidebarComponent } from '../shared/components/dashboard-sidebar.component';

@Component({
  selector: 'app-dashboard-layout',
  imports: [RouterOutlet, RouterLink, DashboardSidebarComponent],
  template: `
    <div class="dashboard-shell">
      <app-dashboard-sidebar
        [title]="'Reader'"
        [subtitle]="'Your purchased library'"
        [items]="navItems"
      />

      <section class="dashboard-content">
        <header class="dash-topbar">
          <div>
            <p class="eyebrow">User Dashboard</p>
            <h1>{{ authService.user()?.name }}</h1>
          </div>
          <div class="dash-actions">
            <a class="link-chip" routerLink="/books">Explore Books</a>
            <button type="button" class="link-chip ghost" (click)="logout()">Logout</button>
          </div>
        </header>

        <router-outlet />
      </section>
    </div>
  `,
})
export class DashboardLayoutComponent {
  protected readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly navItems = [
    { label: 'My Books', path: '/dashboard/my-books' },
    { label: 'All Books', path: '/dashboard/all-books' },
    { label: 'Notes', path: '/dashboard/notes' },
    { label: 'Profile', path: '/dashboard/profile' },
  ];

  protected logout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/');
  }
}
