import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { PlatformService } from '../core/services/platform.service';
import { UiService } from '../core/services/ui.service';

@Component({
  selector: 'app-profile-page',
  imports: [CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <section class="section-split">
      <div class="panel">
        <p class="eyebrow">Profile</p>
        <h2>Update your account</h2>

        <form class="form-grid" (ngSubmit)="saveProfile()">
          <label><span>Name</span><input [(ngModel)]="profile.name" name="profile_name" required /></label>
          <label><span>Email</span><input [(ngModel)]="profile.email" name="profile_email" type="email" required /></label>
          <ui5-button design="Emphasized" type="Submit">Save Profile</ui5-button>
        </form>
      </div>

      <div class="panel">
        <p class="eyebrow">Password</p>
        <h2>Change your password</h2>

        <form class="form-grid" (ngSubmit)="savePassword()">
          <label><span>Current password</span><input [(ngModel)]="password.current_password" name="current_password" type="password" required /></label>
          <label><span>New password</span><input [(ngModel)]="password.password" name="password" type="password" required /></label>
          <label><span>Confirm password</span><input [(ngModel)]="password.password_confirmation" name="password_confirmation" type="password" required /></label>
          <ui5-button design="Emphasized" type="Submit">Update Password</ui5-button>
        </form>
      </div>
    </section>
  `,
})
export class ProfilePageComponent {
  private readonly platformService = inject(PlatformService);
  private readonly uiService = inject(UiService);

  protected readonly profile = { name: '', email: '' };
  protected readonly password = { current_password: '', password: '', password_confirmation: '' };
  protected readonly counts = signal<Record<string, string | number | null> | null>(null);

  constructor() {
    this.platformService.profile().subscribe((response) => {
      this.profile.name = String(response.profile['name'] || '');
      this.profile.email = String(response.profile['email'] || '');
      this.counts.set(response.profile);
    });
  }

  protected saveProfile(): void {
    this.platformService.updateProfile(this.profile).subscribe({
      next: (response) => this.uiService.toast(response.message, 'success'),
      error: (error) => this.uiService.toast(error.error?.message || 'Profile update failed.', 'error'),
    });
  }

  protected savePassword(): void {
    this.platformService.updatePassword(this.password).subscribe({
      next: (response) => {
        this.uiService.toast(response.message, 'success');
        this.password.current_password = '';
        this.password.password = '';
        this.password.password_confirmation = '';
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Password update failed.', 'error'),
    });
  }
}
