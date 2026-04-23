import { Component, inject } from '@angular/core';

import { UiService } from '../../core/services/ui.service';

@Component({
  selector: 'app-loading-overlay',
  template: `
    @if (uiService.busyCount() > 0) {
      <div class="overlay">
        <div class="spinner"></div>
      </div>
    }
  `,
  styles: `
    .overlay {
      position: fixed;
      inset: 0;
      display: grid;
      place-items: center;
      background: rgba(248, 250, 252, 0.52);
      z-index: 50;
      backdrop-filter: blur(2px);
    }

    .spinner {
      width: 3rem;
      height: 3rem;
      border-radius: 999px;
      border: 4px solid rgba(15, 118, 110, 0.18);
      border-top-color: #0f766e;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  `,
})
export class LoadingOverlayComponent {
  protected readonly uiService = inject(UiService);
}
