import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, DestroyRef, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

import { AuthService } from '../core/services/auth.service';
import { PlatformService } from '../core/services/platform.service';
import { UiService } from '../core/services/ui.service';
import { Book } from '../core/types/models';

@Component({
  selector: 'app-book-detail-page',
  imports: [CommonModule, RouterLink, NgxExtendedPdfViewerModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    @if (book(); as currentBook) {
      <section class="detail-grid">
        <div class="panel detail-card">
          <img class="detail-cover" [src]="currentBook.cover_url || fallbackCover" [alt]="currentBook.title" />
          <div class="detail-copy">
            <p class="eyebrow">Book Details</p>
            <h1>{{ currentBook.title }}</h1>
            <p class="author-line">{{ currentBook.author || 'Unknown author' }}</p>
            <p>{{ currentBook.description }}</p>

            <div class="detail-meta">
              <span>{{ currentBook.price === 0 ? 'Free' : ('$' + currentBook.price.toFixed(2)) }}</span>
              <span>{{ currentBook.preview_page_count }} preview pages</span>
              <span>{{ currentBook.total_pages || 'Protected' }} total pages</span>
            </div>

            <div class="hero-actions">
              <ui5-button design="Emphasized" (click)="primaryAction(currentBook)">{{ primaryLabel() }}</ui5-button>
              <ui5-button design="Transparent" routerLink="/books">Back to Catalog</ui5-button>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="section-head compact">
            <div>
              <p class="eyebrow">Free Preview</p>
              <h2>Read the opening pages before purchasing</h2>
            </div>
          </div>

          @if (!isAuthenticated()) {
            <p class="section-text">Please log in to read the free preview.</p>
          } @else if (previewSrc()) {
            <div class="preview-shell" (contextmenu)="$event.preventDefault()">
              <ngx-extended-pdf-viewer
                [src]="previewSrc()!"
                [height]="'70vh'"
                [showDownloadButton]="false"
                [showPrintButton]="false"
                [showOpenFileButton]="false"
                [showBookmarkButton]="false"
                [showSecondaryToolbarButton]="false"
                [showRotateButton]="false"
                [showPresentationModeButton]="false"
              />
            </div>
          } @else {
            <p class="section-text">Preview loading...</p>
          }
        </div>
      </section>
    }
  `,
})
export class BookDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly platformService = inject(PlatformService);
  private readonly uiService = inject(UiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly fallbackCover = 'https://placehold.co/720x960/e2e8f0/0f172a?text=Book';
  protected readonly book = signal<Book | null>(null);
  protected readonly owned = signal(false);
  protected readonly previewSrc = signal<string | null>(null);
  protected readonly primaryLabel = signal('Login to Purchase');
  protected readonly isAuthenticated = this.authService.isAuthenticated;

  constructor() {
    const slug = this.route.snapshot.paramMap.get('slug')!;

    this.platformService.book(slug).subscribe((response) => {
      this.book.set(response.book);
      this.updateLabel();
    });

    if (this.isAuthenticated()) {
      this.platformService.previewBlob(slug).subscribe((blob) => this.setPreviewBlob(blob));

      this.platformService.myBooks().subscribe((response) => {
        this.owned.set(response.books.some((book) => book.slug === slug));
        this.updateLabel();
      });
    }
  }

  protected primaryAction(book: Book): void {
    if (!this.isAuthenticated()) {
      this.router.navigate(['/auth'], { queryParams: { redirect: `/books/${book.slug}` } });
      return;
    }

    this.router.navigateByUrl(this.owned() ? `/dashboard/books/${book.slug}/read` : `/dashboard/books/${book.slug}/payment`);
  }

  private updateLabel(): void {
    if (!this.isAuthenticated()) {
      this.primaryLabel.set('Login to Purchase');
      return;
    }

    this.primaryLabel.set(this.owned() ? 'Read Now' : 'Go to Payment');
  }

  private setPreviewBlob(blob: Blob): void {
    const url = URL.createObjectURL(blob);
    this.previewSrc.set(url);
    this.destroyRef.onDestroy(() => URL.revokeObjectURL(url));
  }
}
