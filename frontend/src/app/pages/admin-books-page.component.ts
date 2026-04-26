import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AdminService } from '../core/services/admin.service';
import { UiService } from '../core/services/ui.service';
import { Book } from '../core/types/models';

@Component({
  selector: 'app-admin-books-page',
  imports: [CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <section class="admin-books-full">
      <div class="panel">
        <div class="section-head">
          <div>
            <p class="eyebrow">Catalog</p>
            <h2>Existing books</h2>
          </div>
          <ui5-button design="Emphasized" (click)="openAddDialog()">Add New Book</ui5-button>
        </div>

        <div class="list-grid">
          @for (book of books(); track book.slug) {
            <article class="mini-card">
              <div>
                <h3>{{ book.title }}</h3>
                <p>{{ book.short_description }}</p>
              </div>
              <div class="mini-actions">
                <button type="button" class="link-chip" (click)="editBook(book)">Edit</button>
                <button type="button" class="link-chip" [class.danger]="book.is_published" (click)="toggleActive(book)">
                  {{ book.is_published ? 'Set Inactive' : 'Set Active' }}
                </button>
                <button type="button" class="link-chip danger" (click)="deleteBook(book.slug)">Delete</button>
              </div>
            </article>
          }
        </div>
      </div>
    </section>

    <dialog #bookDialog class="panel dialog-panel">
      <div class="dialog-header">
        <h2>{{ editingBook() ? 'Edit book' : 'Add a new book' }}</h2>
        <button type="button" class="icon-btn" (click)="closeDialog()">✕</button>
      </div>
      <form class="form-grid" (ngSubmit)="saveBook()">
        <label><span>Title</span><input [(ngModel)]="form.title" name="title" required /></label>
        <label><span>Author</span><input [(ngModel)]="form.author" name="author" /></label>
        <label><span>Price</span><input [(ngModel)]="form.price" name="price" type="number" min="0" step="0.01" required /></label>
        <label><span>Preview Pages</span><input [(ngModel)]="form.preview_page_count" name="preview_page_count" type="number" min="1" max="20" required /></label>
        <label class="full"><span>Short Description</span><textarea [(ngModel)]="form.short_description" name="short_description" rows="3" required></textarea></label>
        <label class="full"><span>Description</span><textarea [(ngModel)]="form.description" name="description" rows="6" required></textarea></label>
        <label><span>Cover Image</span><input type="file" accept=".jpg,.jpeg,.png,.webp,.svg" (change)="handleFile($event, 'cover')" /></label>
        <label><span>PDF File</span><input type="file" accept=".pdf" (change)="handleFile($event, 'pdf')" /></label>
        <label class="checkbox"><input [(ngModel)]="form.is_featured" name="is_featured" type="checkbox" /> Featured</label>
        <label class="checkbox"><input [(ngModel)]="form.is_published" name="is_published" type="checkbox" /> Published</label>
        <div class="inline-actions">
          <ui5-button design="Emphasized" type="Submit">{{ editingBook() ? 'Update Book' : 'Create Book' }}</ui5-button>
          <ui5-button design="Transparent" type="Button" (click)="closeDialog()">Cancel</ui5-button>
        </div>
      </form>
    </dialog>
  `,
  styles: `
    .admin-books-full {
      display: grid;
      gap: 1.5rem;
    }
    .dialog-panel {
      width: min(90vw, 600px);
      padding: 2rem;
      border: 1px solid var(--border);
      border-radius: 1.5rem;
      background: #fff;
      box-shadow: var(--shadow-strong);
    }
    .dialog-panel::backdrop {
      background: rgba(15, 23, 42, 0.4);
      backdrop-filter: blur(4px);
    }
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }
    .dialog-header h2 { margin: 0; }
    .icon-btn {
      background: none;
      border: none;
      font-size: 1.25rem;
      cursor: pointer;
      color: var(--muted);
    }
  `
})
export class AdminBooksPageComponent {
  @ViewChild('bookDialog') bookDialog!: ElementRef<HTMLDialogElement>;

  private readonly adminService = inject(AdminService);
  private readonly uiService = inject(UiService);

  protected readonly books = signal<Book[]>([]);
  protected readonly editingBook = signal<Book | null>(null);

  protected readonly form = {
    title: '',
    author: '',
    short_description: '',
    description: '',
    price: 0,
    preview_page_count: 3,
    is_featured: false,
    is_published: true,
  };

  private coverFile: File | null = null;
  private pdfFile: File | null = null;

  constructor() {
    this.loadBooks();
  }

  protected loadBooks(): void {
    this.adminService.books().subscribe((response) => this.books.set(response.data));
  }

  protected handleFile(event: Event, type: 'cover' | 'pdf'): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] || null;

    if (type === 'cover') {
      this.coverFile = file;
    } else {
      this.pdfFile = file;
    }
  }

  protected saveBook(): void {
    const payload = new FormData();
    payload.append('title', this.form.title);
    payload.append('author', this.form.author);
    payload.append('short_description', this.form.short_description);
    payload.append('description', this.form.description);
    payload.append('price', String(this.form.price));
    payload.append('preview_page_count', String(this.form.preview_page_count));
    payload.append('is_featured', this.form.is_featured ? '1' : '0');
    payload.append('is_published', this.form.is_published ? '1' : '0');

    if (this.coverFile) {
      payload.append('cover_image', this.coverFile);
    }

    if (this.pdfFile) {
      payload.append('pdf', this.pdfFile);
    }

    const request = this.editingBook()
      ? this.adminService.updateBook(this.editingBook()!.slug, payload)
      : this.adminService.createBook(payload);

    request.subscribe({
      next: (response) => {
        this.uiService.toast(response.message, 'success');
        this.closeDialog();
        this.loadBooks();
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Unable to save book.', 'error'),
    });
  }

  protected editBook(book: Book): void {
    this.editingBook.set(book);
    this.form.title = book.title;
    this.form.author = book.author || '';
    this.form.short_description = book.short_description;
    this.form.description = book.description || '';
    this.form.price = book.price;
    this.form.preview_page_count = book.preview_page_count;
    this.form.is_featured = !!book.is_featured;
    this.form.is_published = book.is_published !== false;
    this.bookDialog.nativeElement.showModal();
  }

  protected deleteBook(slug: string): void {
    this.adminService.deleteBook(slug).subscribe({
      next: (response) => {
        this.uiService.toast(response.message, 'success');
        this.loadBooks();
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Unable to delete book.', 'error'),
    });
  }

  protected toggleActive(book: Book): void {
    const payload = new FormData();
    payload.append('is_published', book.is_published ? '0' : '1');
    this.adminService.updateBook(book.slug, payload).subscribe({
      next: (response) => {
        this.uiService.toast(book.is_published ? 'Book set to inactive' : 'Book set to active', 'success');
        this.loadBooks();
      },
      error: (error) => this.uiService.toast('Unable to update book status', 'error')
    });
  }

  protected openAddDialog(): void {
    this.resetForm();
    this.bookDialog.nativeElement.showModal();
  }

  protected closeDialog(): void {
    this.bookDialog.nativeElement.close();
    this.resetForm();
  }

  protected resetForm(): void {
    this.editingBook.set(null);
    this.form.title = '';
    this.form.author = '';
    this.form.short_description = '';
    this.form.description = '';
    this.form.price = 0;
    this.form.preview_page_count = 3;
    this.form.is_featured = false;
    this.form.is_published = true;
    this.coverFile = null;
    this.pdfFile = null;
  }
}
