import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { PlatformService } from '../core/services/platform.service';
import { Book } from '../core/types/models';
import { BookCardComponent } from '../shared/components/book-card.component';

@Component({
  selector: 'app-books-page',
  imports: [CommonModule, FormsModule, BookCardComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <section class="panel filter-panel">
      <div>
        <p class="eyebrow">Book Catalog</p>
        <h1>Explore paid titles and free previews</h1>
      </div>

      <div class="filter-row">
        <input [(ngModel)]="filters.search" placeholder="Search books or authors" />
        <input [(ngModel)]="filters.min_price" type="number" min="0" placeholder="Min price" />
        <input [(ngModel)]="filters.max_price" type="number" min="0" placeholder="Max price" />
        <ui5-button design="Emphasized" (click)="loadBooks()">Apply</ui5-button>
      </div>
    </section>

    <section class="section-block">
      <div class="book-grid">
        @for (book of books(); track book.slug) {
          <app-book-card [book]="book" />
        }
      </div>
    </section>
  `,
  styles: `
    :host {
      display: grid;
      gap: 2rem;
    }
    
    .filter-panel {
      display: grid;
      gap: 1.5rem;
    }

    .filter-row {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
    }
  `
})
export class BooksPageComponent {
  private readonly platformService = inject(PlatformService);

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
    this.platformService.books(this.filters).subscribe((response) => this.books.set(response.data));
  }
}
