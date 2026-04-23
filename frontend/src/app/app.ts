import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AuthService } from './core/services/auth.service';
import { LoadingOverlayComponent } from './shared/components/loading-overlay.component';
import { ToastContainerComponent } from './shared/components/toast-container.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastContainerComponent, LoadingOverlayComponent],
  template: `
    <app-loading-overlay />
    <router-outlet />
    <app-toast-container />
  `,
})
export class App {
  private readonly authService = inject(AuthService);

  constructor() {
    this.authService.bootstrap();
  }
}
