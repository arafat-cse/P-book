import { Injectable, signal } from '@angular/core';

type ToastTone = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class UiService {
  readonly busyCount = signal(0);
  readonly toasts = signal<ToastItem[]>([]);

  beginRequest(): void {
    this.busyCount.update((value) => value + 1);
  }

  endRequest(): void {
    this.busyCount.update((value) => Math.max(0, value - 1));
  }

  toast(message: string, tone: ToastTone = 'info'): void {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    this.toasts.update((items) => [...items, { id, tone, message }]);

    window.setTimeout(() => this.dismiss(id), 3200);
  }

  dismiss(id: number): void {
    this.toasts.update((items) => items.filter((item) => item.id !== id));
  }
}
