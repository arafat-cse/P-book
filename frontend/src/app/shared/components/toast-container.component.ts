import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';

import { UiService } from '../../core/services/ui.service';

@Component({
  selector: 'app-toast-container',
  imports: [CommonModule],
  template: `
    <div class="toast-stack">
      @for (toast of uiService.toasts(); track toast.id) {
        <div class="toast" [class.success]="toast.tone === 'success'" [class.error]="toast.tone === 'error'">
          <span>{{ toast.message }}</span>
          <button type="button" (click)="uiService.dismiss(toast.id)">Close</button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-stack {
      position: fixed;
      right: 1rem;
      bottom: 1rem;
      z-index: 40;
      display: grid;
      gap: 0.75rem;
      width: min(22rem, calc(100vw - 2rem));
    }

    .toast {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      padding: 1rem 1.1rem;
      border-radius: 1rem;
      border: 1px solid rgba(148, 163, 184, 0.25);
      background: rgba(15, 23, 42, 0.92);
      color: #f8fafc;
      box-shadow: 0 16px 36px rgba(15, 23, 42, 0.28);
      backdrop-filter: blur(14px);
    }

    .toast.success {
      border-color: rgba(16, 185, 129, 0.35);
    }

    .toast.error {
      border-color: rgba(239, 68, 68, 0.35);
    }

    button {
      border: 0;
      background: transparent;
      color: inherit;
      cursor: pointer;
    }
  `,
})
export class ToastContainerComponent {
  protected readonly uiService = inject(UiService);
}
