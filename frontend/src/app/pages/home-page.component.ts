import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { PlatformService } from '../core/services/platform.service';
import { Book } from '../core/types/models';
import { BookCardComponent } from '../shared/components/book-card.component';

@Component({
  selector: 'app-home-page',
  imports: [CommonModule, RouterLink, BookCardComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <section class="hero panel">
      <div class="hero-copy">
        <p class="eyebrow">Paid Digital Book Reading Platform</p>
        <h1>{{ headline() }}</h1>
        <p class="hero-text">{{ subheadline() }}</p>
        <div class="hero-actions">
          <ui5-button design="Emphasized" routerLink="/books">Browse Books</ui5-button>
          <ui5-button design="Transparent" routerLink="/about">How It Works</ui5-button>
        </div>
      </div>

      <div class="hero-stats">
        <div class="stat-card">
          <div class="stat-icon">📚</div>
          <div>
            <strong>{{ stats().books }}</strong>
            <span>Published Books</span>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">👥</div>
          <div>
            <strong>{{ stats().readers }}</strong>
            <span>Active Readers</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <div>
          <p class="eyebrow">Featured Library</p>
          <h2>Highlighted titles for your next reading session</h2>
        </div>
        <a routerLink="/books" class="text-link">See all books</a>
      </div>

      <div class="book-grid">
        @for (book of featuredBooks(); track book.slug) {
          <app-book-card [book]="book" />
        }
      </div>
    </section>

    <section class="section-block">
      <div class="section-head">
        <div>
          <p class="eyebrow">Platform Benefits</p>
          <h2>Designed for secure paid reading and operational clarity</h2>
        </div>
      </div>

      <div class="feature-grid">
        <article class="feature-card">
          <h3>Private PDF delivery</h3>
          <p>Books stay behind the API with preview copies separated from full-reader access.</p>
        </article>
        <article class="feature-card">
          <h3>Manual payment approval</h3>
          <p>Users submit transaction IDs while admins approve or reject purchases with audit context.</p>
        </article>
        <article class="feature-card">
          <h3>Reader productivity tools</h3>
          <p>Bookmarks, notes, per-page navigation, and watermark overlays stay inside the reading flow.</p>
        </article>
      </div>
    </section>
  `,
})
export class HomePageComponent {
  private readonly platformService = inject(PlatformService);

  protected readonly headline = signal('Read premium digital books inside a secure browser reader.');
  protected readonly subheadline = signal(
    'Purchase books, submit manual payments, and unlock protected access with notes, bookmarks, and admin moderation.',
  );
  protected readonly featuredBooks = signal<Book[]>([]);
  protected readonly stats = signal({ books: 0, readers: 0 });

  constructor() {
    this.platformService.home().subscribe((response) => {
      this.headline.set(response.hero.headline);
      this.subheadline.set(response.hero.subheadline);
      this.featuredBooks.set(response.featured_books);
      this.stats.set(response.stats);
    });
  }
}
