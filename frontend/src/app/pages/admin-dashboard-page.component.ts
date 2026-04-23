import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';

import { AdminService } from '../core/services/admin.service';
import { Payment } from '../core/types/models';

@Component({
  selector: 'app-admin-dashboard-page',
  imports: [CommonModule],
  template: `
    <section class="section-block">
      <div class="stats-grid">
        @for (entry of statEntries(); track entry.label) {
          <article class="panel stat-panel">
            <p>{{ entry.label }}</p>
            <strong>{{ entry.value }}</strong>
          </article>
        }
      </div>

      <div class="panel">
        <div class="section-head compact">
          <div>
            <p class="eyebrow">Recent Payments</p>
            <h2>Latest transactions hitting the queue</h2>
          </div>
        </div>

        <div class="list-grid">
          @for (payment of recentPayments(); track payment.id) {
            <article class="mini-card">
              <div>
                <h3>{{ payment.book?.title }}</h3>
                <p>{{ payment.user?.name }} • {{ payment.provider }} • {{ payment.transaction_id }}</p>
              </div>
              <strong>{{ payment.status }}</strong>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class AdminDashboardPageComponent {
  private readonly adminService = inject(AdminService);

  protected readonly stats = signal<Record<string, number>>({});
  protected readonly recentPayments = signal<Payment[]>([]);
  protected readonly statEntries = signal<Array<{ label: string; value: number }>>([]);

  constructor() {
    this.adminService.dashboard().subscribe((response) => {
      this.stats.set(response.stats);
      this.recentPayments.set(response.recent_payments);
      this.statEntries.set([
        { label: 'Books', value: response.stats['books'] || 0 },
        { label: 'Published Books', value: response.stats['published_books'] || 0 },
        { label: 'Readers', value: response.stats['users'] || 0 },
        { label: 'Pending Payments', value: response.stats['pending_payments'] || 0 },
      ]);
    });
  }
}
