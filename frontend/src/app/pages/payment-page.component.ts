import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { PlatformService } from '../core/services/platform.service';
import { UiService } from '../core/services/ui.service';
import { Book, Payment } from '../core/types/models';

@Component({
  selector: 'app-payment-page',
  imports: [CommonModule, FormsModule, RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    @if (book(); as currentBook) {
      <section class="section-split">
        <div class="panel hero-panel">
          <p class="eyebrow">Manual Payment</p>
          <h1>{{ currentBook.title }}</h1>
          <p class="section-text">{{ currentBook.description }}</p>

          <div class="info-card accent-card">
            <strong>{{ currentBook.price === 0 ? 'Free Book' : ('$' + currentBook.price.toFixed(2)) }}</strong>
            <p>Bkash / Nagad style flow. Submit the transaction ID, then wait for admin approval.</p>
          </div>

          @if (currentPayment(); as payment) {
            <div class="info-card">
              <p class="eyebrow">Current Payment Status</p>
              <h3>{{ payment.status | titlecase }}</h3>
              <p class="section-text">
                Transaction: {{ payment.transaction_id }}<br />
                Method: {{ payment.provider }}
              </p>
              @if (payment.admin_feedback) {
                <p class="section-text">Admin note: {{ payment.admin_feedback }}</p>
              }
            </div>
          }
        </div>

        <div class="panel">
          @if (currentBook.price === 0) {
            <p class="eyebrow">Free Access</p>
            <h2>Add this book to your library instantly</h2>
            <p class="section-text">No manual approval is needed for this title.</p>
            <ui5-button design="Emphasized" (click)="claimFreeBook()">Add to My Books</ui5-button>
          } @else if (currentPayment()?.status === 'approved') {
            <p class="eyebrow">Access Ready</p>
            <h2>Your payment is approved</h2>
            <p class="section-text">The book is unlocked. Open the protected reader.</p>
            <ui5-button design="Emphasized" (click)="router.navigateByUrl('/dashboard/books/' + currentBook.slug + '/read')">
              Open Reader
            </ui5-button>
          } @else if (currentPayment()?.status === 'pending') {
            <p class="eyebrow">Awaiting Review</p>
            <h2>Your transaction has been submitted</h2>
            <p class="section-text">Admin approval is pending. Reader access will appear after approval.</p>
            <ui5-button design="Transparent" routerLink="/dashboard/all-books">Back to Library</ui5-button>
          } @else {
            <p class="eyebrow">Submit Payment</p>
            <h2>Send your transaction details</h2>
            <p class="section-text">If a previous payment was rejected, submit a new valid transaction here.</p>
            <form class="form-grid" (ngSubmit)="submitPayment()">
              <label>
                <span>Payment Method</span>
                <select [(ngModel)]="form.provider" name="provider" required>
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                  <option value="rocket">Rocket</option>
                  <option value="bank">Bank</option>
                </select>
              </label>
              <label>
                <span>Transaction ID</span>
                <input [(ngModel)]="form.transaction_id" name="transaction_id" required />
              </label>
              <label class="full">
                <span>Notes</span>
                <textarea [(ngModel)]="form.notes" name="notes" rows="4"></textarea>
              </label>
              <ui5-button design="Emphasized" type="Submit">Submit for Review</ui5-button>
            </form>
          }
        </div>
      </section>
    }
  `,
})
export class PaymentPageComponent {
  private readonly route = inject(ActivatedRoute);
  protected readonly router = inject(Router);
  private readonly platformService = inject(PlatformService);
  private readonly uiService = inject(UiService);

  protected readonly book = signal<Book | null>(null);
  protected readonly currentPayment = signal<Payment | null>(null);
  protected readonly form = {
    provider: 'bkash',
    transaction_id: '',
    notes: '',
  };

  constructor() {
    const slug = this.route.snapshot.paramMap.get('slug')!;

    this.platformService.book(slug).subscribe((response) => this.book.set(response.book));
    this.loadPaymentState(slug);

    this.platformService.myBooks().subscribe((response) => {
      if (response.books.some((book) => book.slug === slug)) {
        this.router.navigateByUrl(`/dashboard/books/${slug}/read`);
      }
    });
  }

  protected submitPayment(): void {
    const slug = this.route.snapshot.paramMap.get('slug')!;

    this.platformService.submitPayment(slug, this.form).subscribe({
      next: () => {
        this.uiService.toast('Payment submitted and pending admin review.', 'success');
        this.form.transaction_id = '';
        this.form.notes = '';
        this.loadPaymentState(slug);
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Payment submission failed.', 'error'),
    });
  }

  protected claimFreeBook(): void {
    const slug = this.route.snapshot.paramMap.get('slug')!;

    this.platformService.submitPayment(slug, {}).subscribe({
      next: () => {
        this.uiService.toast('Book added to your library.', 'success');
        this.router.navigateByUrl(`/dashboard/books/${slug}/read`);
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Unable to add free book.', 'error'),
    });
  }

  private loadPaymentState(slug: string): void {
    this.platformService.payments().subscribe({
      next: (response) => {
        const payment = response.payments.find((item) => item.book?.slug === slug) || null;
        this.currentPayment.set(payment);
      },
      error: () => {
        this.currentPayment.set(null);
      },
    });
  }
}
