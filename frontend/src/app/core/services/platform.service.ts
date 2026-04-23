import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Book, Bookmark, Note, PaginatedResponse, Payment } from '../types/models';

@Injectable({ providedIn: 'root' })
export class PlatformService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  home(): Observable<{
    hero: { headline: string; subheadline: string };
    featured_books: Book[];
    latest_books: Book[];
    stats: { books: number; readers: number };
  }> {
    return this.http.get<{
      hero: { headline: string; subheadline: string };
      featured_books: Book[];
      latest_books: Book[];
      stats: { books: number; readers: number };
    }>(`${this.baseUrl}/home`);
  }

  books(filters: Record<string, string | number | null | undefined>): Observable<PaginatedResponse<Book>> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value);
      }
    });

    return this.http.get<PaginatedResponse<Book>>(`${this.baseUrl}/books`, { params });
  }

  book(slug: string): Observable<{ book: Book }> {
    return this.http.get<{ book: Book }>(`${this.baseUrl}/books/${slug}`);
  }

  previewBlob(slug: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/books/${slug}/preview`, { responseType: 'blob' });
  }

  contact(payload: { name: string; email: string; subject: string; message: string }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/contact`, payload);
  }

  dashboard(): Observable<{ stats: Record<string, number> }> {
    return this.http.get<{ stats: Record<string, number> }>(`${this.baseUrl}/dashboard`);
  }

  myBooks(): Observable<{ books: Book[] }> {
    return this.http.get<{ books: Book[] }>(`${this.baseUrl}/my-books`);
  }

  libraryBooks(filters: Record<string, string | number | null | undefined>): Observable<PaginatedResponse<Book>> {
    let params = new HttpParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params = params.set(key, value);
      }
    });

    return this.http.get<PaginatedResponse<Book>>(`${this.baseUrl}/library/books`, { params });
  }

  readerMeta(slug: string): Observable<{ book: Book; notes: Note[]; bookmarks: Bookmark[]; watermark: string }> {
    return this.http.get<{ book: Book; notes: Note[]; bookmarks: Bookmark[]; watermark: string }>(
      `${this.baseUrl}/books/${slug}/reader`,
    );
  }

  readerBlob(slug: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/books/${slug}/file`, { responseType: 'blob' });
  }

  payments(): Observable<{ payments: Payment[] }> {
    return this.http.get<{ payments: Payment[] }>(`${this.baseUrl}/payments`);
  }

  submitPayment(slug: string, payload: { provider?: string; transaction_id?: string; notes?: string }): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/books/${slug}/payments`, payload);
  }

  notes(): Observable<{ notes: Note[] }> {
    return this.http.get<{ notes: Note[] }>(`${this.baseUrl}/notes`);
  }

  saveNote(slug: string, payload: { page_number: number; note: string }): Observable<{ note: Note; message: string }> {
    return this.http.post<{ note: Note; message: string }>(`${this.baseUrl}/books/${slug}/notes`, payload);
  }

  deleteNote(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/notes/${id}`);
  }

  bookmarks(): Observable<{ bookmarks: Bookmark[] }> {
    return this.http.get<{ bookmarks: Bookmark[] }>(`${this.baseUrl}/bookmarks`);
  }

  saveBookmark(slug: string, payload: { page_number: number; label?: string | null }): Observable<{ bookmark: Bookmark; message: string }> {
    return this.http.post<{ bookmark: Bookmark; message: string }>(`${this.baseUrl}/books/${slug}/bookmarks`, payload);
  }

  deleteBookmark(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/bookmarks/${id}`);
  }

  profile(): Observable<{ profile: Record<string, string | number | null> }> {
    return this.http.get<{ profile: Record<string, string | number | null> }>(`${this.baseUrl}/profile`);
  }

  updateProfile(payload: { name: string; email: string }): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.baseUrl}/profile`, payload);
  }

  updatePassword(payload: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.baseUrl}/profile/password`, payload);
  }
}
