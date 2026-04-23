import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';

import { PlatformService } from '../core/services/platform.service';
import { Book } from '../core/types/models';
import { BookCardComponent } from '../shared/components/book-card.component';

@Component({
  selector: 'app-dashboard-my-books-page',
  imports: [CommonModule, BookCardComponent],
  template: `
    <section class="panel">
      <div class="section-head compact">
        <div>
          <p class="eyebrow">My Books</p>
          <h2>Only approved purchases appear here</h2>
        </div>
        <p class="section-text">Your purchased titles open directly in the protected reader.</p>
      </div>

      <div class="book-grid">
        @for (book of books(); track book.slug) {
          <app-book-card [book]="book" [actionLabel]="'Read Book'" [route]="['/dashboard/books', book.slug, 'read']" />
        }
      </div>
    </section>
  `,
})
export class DashboardMyBooksPageComponent {
  private readonly platformService = inject(PlatformService);

  protected readonly books = signal<Book[]>([]);

  constructor() {
    this.platformService.myBooks().subscribe((response) => this.books.set(response.books));
  }
}
