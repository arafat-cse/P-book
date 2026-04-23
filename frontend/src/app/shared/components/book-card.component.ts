import { CUSTOM_ELEMENTS_SCHEMA, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Book } from '../../core/types/models';

@Component({
  selector: 'app-book-card',
  imports: [RouterLink],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <article class="book-card">
      <div class="cover-wrap">
        @if (book().cover_url) {
          <img [src]="book().cover_url!" [alt]="book().title" />
        } @else {
          <div class="cover-placeholder">{{ book().title }}</div>
        }
      </div>

      <div class="book-body">
        <div class="meta">
          <span class="author">{{ book().author || 'Unknown author' }}</span>
          @if (book().is_featured) {
            <span class="badge">Featured</span>
          }
        </div>
        <h3>{{ book().title }}</h3>
        <p>{{ book().short_description }}</p>
        @if (book().access_status) {
          <span class="access-pill" [class.approved]="book().access_status === 'approved'">
            {{ book().access_status }}
          </span>
        }
      </div>

      <div class="book-footer">
        <strong>{{ book().price === 0 ? 'Free' : ('$' + book().price.toFixed(2)) }}</strong>
        <ui5-button design="Emphasized" [routerLink]="resolvedRoute()">{{ actionLabel() }}</ui5-button>
      </div>
    </article>
  `,
  styles: `
    .book-card {
      display: grid;
      height: 100%;
      overflow: hidden;
      border-radius: 1.6rem;
      border: 1px solid rgba(148, 163, 184, 0.18);
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.98), rgba(245, 247, 250, 0.94));
      box-shadow: 0 24px 60px rgba(15, 23, 42, 0.09);
      transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
    }

    .book-card:hover {
      transform: translateY(-4px);
      border-color: rgba(15, 118, 110, 0.25);
      box-shadow: 0 28px 80px rgba(15, 23, 42, 0.12);
    }

    .cover-wrap {
      aspect-ratio: 4 / 5;
      background: radial-gradient(circle at top, rgba(255, 255, 255, 0.7), transparent 28%),
        linear-gradient(180deg, #f8fafc, #dbe7e6);
    }

    img,
    .cover-placeholder {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .cover-placeholder {
      display: grid;
      place-items: center;
      padding: 1rem;
      text-align: center;
      color: #0f172a;
      font-weight: 700;
    }

    .book-body,
    .book-footer {
      padding: 1.1rem 1.15rem 1.2rem;
    }

    .book-body {
      display: grid;
      align-content: start;
      gap: 0.8rem;
    }

    .meta {
      display: flex;
      justify-content: space-between;
      gap: 0.75rem;
      align-items: center;
      color: #64748b;
      font-size: 0.92rem;
    }

    .badge {
      padding: 0.28rem 0.6rem;
      border-radius: 999px;
      background: rgba(15, 118, 110, 0.12);
      color: #0f766e;
      font-weight: 700;
    }

    h3,
    p {
      margin: 0;
    }

    p {
      color: #475569;
      line-height: 1.55;
    }

    .access-pill {
      justify-self: start;
      padding: 0.32rem 0.72rem;
      border-radius: 999px;
      background: rgba(249, 115, 22, 0.12);
      color: #c2410c;
      font-size: 0.82rem;
      font-weight: 700;
      text-transform: capitalize;
    }

    .access-pill.approved {
      background: rgba(15, 118, 110, 0.12);
      color: #0f766e;
    }

    .book-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      margin-top: auto;
      border-top: 1px solid rgba(148, 163, 184, 0.12);
    }
  `,
})
export class BookCardComponent {
  readonly book = input.required<Book>();
  readonly actionLabel = input('View Details');
  readonly route = input<string | readonly unknown[] | null>(null);

  protected resolvedRoute(): string | readonly unknown[] {
    return this.route() ?? ['/books', this.book().slug];
  }
}
