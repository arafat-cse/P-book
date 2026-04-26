import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

import { PlatformService } from '../core/services/platform.service';
import { UiService } from '../core/services/ui.service';
import { Bookmark, Book, Note } from '../core/types/models';

@Component({
  selector: 'app-reader-page',
  imports: [CommonModule, FormsModule, NgxExtendedPdfViewerModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    @if (book(); as currentBook) {
      <section class="reader-shell" (contextmenu)="$event.preventDefault()">
        <div class="reader-main">
          <div class="reader-bar">
            <div class="reader-bar-left">
              <button class="icon-btn" (click)="goBack()">
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <div>
                <p class="eyebrow">Protected Reader</p>
                <h2>{{ currentBook.title }}</h2>
              </div>
            </div>
            <span class="status-chip dark">Watermark: {{ watermark() }}</span>
          </div>

          @if (pdfSrc()) {
            <div class="reader-stage">
              <div class="watermark">{{ watermark() }}</div>
              <ngx-extended-pdf-viewer
                [src]="pdfSrc()!"
                [page]="currentPage()"
                [height]="'100%'"
                [showDownloadButton]="false"
                [showPrintButton]="false"
                [showOpenFileButton]="false"
                [showBookmarkButton]="false"
                [showSecondaryToolbarButton]="false"
                [showRotateButton]="false"
                [showPresentationModeButton]="false"
                (pageChange)="currentPage.set($event || 1)"
                theme="dark"
              />
            </div>
          }
        </div>

        <div class="reader-sidebar">
          <div class="reader-sidebar-section">
            <p class="eyebrow">Page</p>
            <h3>{{ currentPage() }}</h3>
            <p class="section-text">Notes and bookmarks are saved per page for this approved book.</p>
          </div>

          <div class="reader-sidebar-section">
            <label><span>Note</span><textarea [(ngModel)]="noteText" rows="4"></textarea></label>
            <ui5-button design="Emphasized" (click)="saveNote()">Save Note</ui5-button>
          </div>

          <div class="reader-sidebar-section">
            <label><span>Bookmark Label</span><input [(ngModel)]="bookmarkLabel" /></label>
            <ui5-button design="Transparent" (click)="saveBookmark()">Save Bookmark</ui5-button>
          </div>

          <div class="reader-sidebar-section">
            <h3>Notes</h3>
            @for (note of notes(); track note.id) {
              <button type="button" class="reader-list-item" (click)="jumpToPage(note.page_number)">
                <strong>Page {{ note.page_number }}</strong>
                <span>{{ note.note }}</span>
              </button>
            }
          </div>

          <div class="reader-sidebar-section">
            <h3>Bookmarks</h3>
            @for (bookmark of bookmarks(); track bookmark.id) {
              <button type="button" class="reader-list-item" (click)="jumpToPage(bookmark.page_number)">
                <strong>Page {{ bookmark.page_number }}</strong>
                <span>{{ bookmark.label || 'Saved bookmark' }}</span>
              </button>
            }
          </div>
        </div>
      </section>
    }
  `,
})
export class ReaderPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platformService = inject(PlatformService);
  private readonly uiService = inject(UiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly book = signal<Book | null>(null);
  protected readonly notes = signal<Note[]>([]);
  protected readonly bookmarks = signal<Bookmark[]>([]);
  protected readonly watermark = signal('');
  protected readonly pdfSrc = signal<string | null>(null);
  protected readonly currentPage = signal(1);
  protected noteText = '';
  protected bookmarkLabel = '';

  constructor() {
    const slug = this.route.snapshot.paramMap.get('slug')!;
    const requestedPage = Number(this.route.snapshot.queryParamMap.get('page') || '1');
    this.currentPage.set(requestedPage || 1);

    this.platformService.readerMeta(slug).subscribe({
      next: (response) => {
        this.book.set(response.book);
        this.notes.set(response.notes);
        this.bookmarks.set(response.bookmarks);
        this.watermark.set(response.watermark);
      },
      error: (error) => {
        this.uiService.toast(error.error?.message || 'You do not have access to this book yet.', 'error');
        this.router.navigateByUrl(`/dashboard/books/${slug}/payment`);
      },
    });

    this.platformService.readerBlob(slug).subscribe({
      next: (blob) => this.setReaderBlob(blob),
      error: (error) => {
        this.uiService.toast(error.error?.message || 'Reader PDF could not be loaded.', 'error');
        this.router.navigateByUrl(`/dashboard/books/${slug}/payment`);
      },
    });
  }

  protected saveNote(): void {
    const slug = this.route.snapshot.paramMap.get('slug')!;
    this.platformService.saveNote(slug, { page_number: this.currentPage(), note: this.noteText }).subscribe({
      next: (response) => {
        this.notes.update((notes) => [response.note, ...notes.filter((item) => item.id !== response.note.id)]);
        this.noteText = '';
        this.uiService.toast(response.message, 'success');
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Unable to save note.', 'error'),
    });
  }

  protected saveBookmark(): void {
    const slug = this.route.snapshot.paramMap.get('slug')!;
    this.platformService.saveBookmark(slug, { page_number: this.currentPage(), label: this.bookmarkLabel || null }).subscribe({
      next: (response) => {
        this.bookmarks.update((items) => [response.bookmark, ...items.filter((item) => item.id !== response.bookmark.id)]);
        this.bookmarkLabel = '';
        this.uiService.toast(response.message, 'success');
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Unable to save bookmark.', 'error'),
    });
  }

  protected jumpToPage(page: number): void {
    this.currentPage.set(page);
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { page },
      queryParamsHandling: 'merge',
    });
  }

  protected goBack(): void {
    this.router.navigateByUrl('/dashboard/my-books');
  }

  private setReaderBlob(blob: Blob): void {
    const url = URL.createObjectURL(blob);
    this.pdfSrc.set(url);
    this.destroyRef.onDestroy(() => URL.revokeObjectURL(url));
  }
}
