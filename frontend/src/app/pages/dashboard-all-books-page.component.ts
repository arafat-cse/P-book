import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { PlatformService } from '../core/services/platform.service';
import { Book } from '../core/types/models';

@Component({
  selector: 'app-dashboard-all-books-page',
  imports: [CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <section class="panel">
      <div class="section-head compact">
        <div>
          <p class="eyebrow">All Books</p>
          <h2>Search titles, preview pricing, and continue to payment or reading</h2>
        </div>
        <p class="section-text">Uploaded books appear here immediately. Approved books open in-reader.</p>
      </div>

      <div class="filter-row">
        <input [(ngModel)]="filters.search" placeholder="Search title or author" />
        <input [(ngModel)]="filters.min_price" type="number" min="0" placeholder="Min price" />
        <input [(ngModel)]="filters.max_price" type="number" min="0" placeholder="Max price" />
        <ui5-button design="Emphasized" (click)="loadBooks()">Refresh</ui5-button>
      </div>

      <div class="list-grid">
        @for (book of books(); track book.slug) {
          <article class="mini-card content-card">
            <div class="mini-copy">
              <h3>{{ book.title }}</h3>
              <p class="mini-meta">{{ book.author || 'Unknown author' }} • {{ book.price === 0 ? 'Free' : ('$' + book.price.toFixed(2)) }}</p>
              <p>{{ book.short_description }}</p>
            </div>
            <div class="mini-actions">
              <span class="status-chip" [class.warn]="book.access_status === 'pending'" [class.danger]="book.access_status === 'rejected'">
                {{ labelForStatus(book.access_status) }}
              </span>
              <ui5-button design="Emphasized" (click)="openBook(book)">
                {{ actionForBook(book) }}
              </ui5-button>
            </div>
          </article>
        }
      </div>
    </section>
  `,
})
export class DashboardAllBooksPageComponent {
  private readonly platformService = inject(PlatformService);
  private readonly router = inject(Router);

  protected readonly books = signal<Book[]>([]);
  protected readonly filters = {
    search: '',
    min_price: '',
    max_price: '',
  };

  constructor() {
    this.loadBooks();
  }

  protected loadBooks(): void {
    this.platformService.libraryBooks(this.filters).subscribe((response) => this.books.set(response.data));
  }

  protected openBook(book: Book): void {
    this.router.navigateByUrl(
      book.access_status === 'approved' ? `/dashboard/books/${book.slug}/read` : `/dashboard/books/${book.slug}/payment`,
    );
  }

  protected labelForStatus(status: Book['access_status']): string {
    if (status === 'approved') {
      return 'Approved';
    }

    if (status === 'pending') {
      return 'Pending review';
    }

    if (status === 'rejected') {
      return 'Rejected';
    }

    return 'Not purchased';
  }

  protected actionForBook(book: Book): string {
    if (book.access_status === 'approved') {
      return 'Read now';
    }

    if (book.access_status === 'pending') {
      return 'View payment';
    }

    if (book.access_status === 'rejected') {
      return 'Retry payment';
    }

    return 'Buy access';
  }
}
