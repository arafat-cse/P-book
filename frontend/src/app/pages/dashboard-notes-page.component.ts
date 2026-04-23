import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { PlatformService } from '../core/services/platform.service';
import { Bookmark, Note } from '../core/types/models';

@Component({
  selector: 'app-dashboard-notes-page',
  imports: [CommonModule],
  template: `
    <section class="section-split">
      <div class="panel">
        <div class="section-head compact">
          <div>
            <p class="eyebrow">Notes</p>
            <h2>Saved page notes</h2>
          </div>
        </div>

        <div class="list-grid">
          @for (note of notes(); track note.id) {
            <article class="mini-card clickable" (click)="goToPage(note.book?.slug, note.page_number)">
              <div>
                <h3>{{ note.book?.title }}</h3>
                <p>{{ note.note }}</p>
              </div>
              <strong>Page {{ note.page_number }}</strong>
            </article>
          }
        </div>
      </div>

      <div class="panel">
        <div class="section-head compact">
          <div>
            <p class="eyebrow">Bookmarks</p>
            <h2>Quick return points</h2>
          </div>
        </div>

        <div class="list-grid">
          @for (bookmark of bookmarks(); track bookmark.id) {
            <article class="mini-card clickable" (click)="goToPage(bookmark.book?.slug, bookmark.page_number)">
              <div>
                <h3>{{ bookmark.book?.title }}</h3>
                <p>{{ bookmark.label || 'Saved bookmark' }}</p>
              </div>
              <strong>Page {{ bookmark.page_number }}</strong>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class DashboardNotesPageComponent {
  private readonly platformService = inject(PlatformService);
  private readonly router = inject(Router);

  protected readonly notes = signal<Note[]>([]);
  protected readonly bookmarks = signal<Bookmark[]>([]);

  constructor() {
    this.platformService.notes().subscribe((response) => this.notes.set(response.notes));
    this.platformService.bookmarks().subscribe((response) => this.bookmarks.set(response.bookmarks));
  }

  protected goToPage(slug: string | undefined, page: number): void {
    if (!slug) {
      return;
    }

    this.router.navigateByUrl(`/dashboard/books/${slug}/read?page=${page}`);
  }
}
