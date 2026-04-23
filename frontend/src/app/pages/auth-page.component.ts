import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from '../core/services/auth.service';
import { UiService } from '../core/services/ui.service';

@Component({
  selector: 'app-auth-page',
  imports: [CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <section class="auth-shell">
      <div class="panel auth-copy">
        <p class="eyebrow">Account Access</p>
        <h1>Register or sign in to purchase and read protected books.</h1>
        <p>New users are logged in automatically after registration through the Sanctum-backed API.</p>
      </div>

      <div class="panel auth-forms">
        <div class="tab-row">
          <button type="button" [class.active]="mode() === 'login'" (click)="mode.set('login')">Login</button>
          <button type="button" [class.active]="mode() === 'register'" (click)="mode.set('register')">Register</button>
        </div>

        @if (mode() === 'login') {
          <form class="form-grid" (ngSubmit)="login()">
            <label><span>Email</span><input [(ngModel)]="loginForm.email" name="login_email" type="email" required /></label>
            <label><span>Password</span><input [(ngModel)]="loginForm.password" name="login_password" type="password" required /></label>
            <ui5-button design="Emphasized" type="Submit">Login</ui5-button>
          </form>
        } @else {
          <form class="form-grid" (ngSubmit)="register()">
            <label><span>Name</span><input [(ngModel)]="registerForm.name" name="register_name" required /></label>
            <label><span>Email</span><input [(ngModel)]="registerForm.email" name="register_email" type="email" required /></label>
            <label><span>Password</span><input [(ngModel)]="registerForm.password" name="register_password" type="password" required /></label>
            <label><span>Confirm Password</span><input [(ngModel)]="registerForm.password_confirmation" name="register_password_confirmation" type="password" required /></label>
            <ui5-button design="Emphasized" type="Submit">Create Account</ui5-button>
          </form>
        }
      </div>
    </section>
  `,
})
export class AuthPageComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly uiService = inject(UiService);

  protected readonly mode = signal<'login' | 'register'>('login');
  protected readonly loginForm = { email: '', password: '' };
  protected readonly registerForm = { name: '', email: '', password: '', password_confirmation: '' };

  protected login(): void {
    this.authService.login(this.loginForm).subscribe({
      next: () => {
        this.uiService.toast('Login successful.', 'success');
        this.finishAuth();
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Login failed.', 'error'),
    });
  }

  protected register(): void {
    this.authService.register(this.registerForm).subscribe({
      next: () => {
        this.uiService.toast('Account created successfully.', 'success');
        this.finishAuth();
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Registration failed.', 'error'),
    });
  }

  private finishAuth(): void {
    const redirect = this.route.snapshot.queryParamMap.get('redirect') || '/dashboard';
    this.router.navigateByUrl(redirect);
  }
}
