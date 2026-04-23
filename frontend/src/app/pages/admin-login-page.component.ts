import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { AuthService } from '../core/services/auth.service';
import { UiService } from '../core/services/ui.service';

@Component({
  selector: 'app-admin-login-page',
  imports: [CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <section class="auth-shell admin-login-shell">
      <div class="panel auth-forms">
        <p class="eyebrow">Admin Login</p>
        <h1>Approve payments and manage books</h1>
        <form class="form-grid" (ngSubmit)="login()">
          <label><span>Email</span><input [(ngModel)]="form.email" name="email" type="email" required /></label>
          <label><span>Password</span><input [(ngModel)]="form.password" name="password" type="password" required /></label>
          <ui5-button design="Emphasized" type="Submit">Admin Sign In</ui5-button>
        </form>
      </div>
    </section>
  `,
})
export class AdminLoginPageComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly uiService = inject(UiService);

  protected readonly form = { email: '', password: '' };

  protected login(): void {
    this.authService.adminLogin(this.form).subscribe({
      next: () => {
        this.uiService.toast('Admin login successful.', 'success');
        this.router.navigateByUrl('/admin');
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Admin login failed.', 'error'),
    });
  }
}
