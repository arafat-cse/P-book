import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AdminService } from '../core/services/admin.service';
import { UiService } from '../core/services/ui.service';
import { Payment } from '../core/types/models';

@Component({
  selector: 'app-admin-payments-page',
  imports: [CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <section class="panel">
      <div class="section-head compact">
        <div>
          <p class="eyebrow">Payment Queue</p>
          <h2>Approve or reject pending manual submissions</h2>
        </div>
      </div>

      <div class="filter-row">
        <select [(ngModel)]="status" (ngModelChange)="loadPayments()">
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div class="list-grid">
        @for (payment of payments(); track payment.id) {
          <article class="mini-card">
            <div>
              <h3>{{ payment.book?.title }}</h3>
              <p>{{ payment.user?.name }} • {{ payment.provider }} • {{ payment.transaction_id }}</p>
              <small>Status: {{ payment.status }}</small>
            </div>

            <div class="form-grid compact-form">
              <textarea
                [(ngModel)]="feedback[payment.id]"
                [name]="'feedback_' + payment.id"
                rows="3"
                placeholder="Optional feedback"
              ></textarea>
              @if (payment.status === 'pending') {
                <div class="inline-actions">
                  <ui5-button design="Emphasized" (click)="approve(payment)">Approve</ui5-button>
                  <ui5-button design="Negative" (click)="reject(payment)">Reject</ui5-button>
                </div>
              }
            </div>
          </article>
        }
      </div>
    </section>
  `,
})
export class AdminPaymentsPageComponent {
  private readonly adminService = inject(AdminService);
  private readonly uiService = inject(UiService);

  protected readonly payments = signal<Payment[]>([]);
  protected status = 'pending';
  protected readonly feedback: Record<number, string> = {};

  constructor() {
    this.loadPayments();
  }

  protected loadPayments(): void {
    this.adminService.payments(this.status).subscribe((response) => this.payments.set(response.data));
  }

  protected approve(payment: Payment): void {
    this.adminService.approvePayment(payment.id, this.feedback[payment.id]).subscribe({
      next: (response) => {
        this.uiService.toast(response.message, 'success');
        this.loadPayments();
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Unable to approve payment.', 'error'),
    });
  }

  protected reject(payment: Payment): void {
    this.adminService.rejectPayment(payment.id, this.feedback[payment.id] || 'Transaction could not be verified.').subscribe({
      next: (response) => {
        this.uiService.toast(response.message, 'success');
        this.loadPayments();
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Unable to reject payment.', 'error'),
    });
  }
}
