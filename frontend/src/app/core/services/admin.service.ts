import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Book, PaginatedResponse, Payment } from '../types/models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/admin`;

  dashboard(): Observable<{
    stats: Record<string, number>;
    recent_payments: Payment[];
  }> {
    return this.http.get<{ stats: Record<string, number>; recent_payments: Payment[] }>(`${this.baseUrl}/dashboard`);
  }

  books(search = ''): Observable<PaginatedResponse<Book>> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<PaginatedResponse<Book>>(`${this.baseUrl}/books`, { params });
  }

  createBook(payload: FormData): Observable<{ message: string; book: Book }> {
    return this.http.post<{ message: string; book: Book }>(`${this.baseUrl}/books`, payload);
  }

  updateBook(slug: string, payload: FormData): Observable<{ message: string; book: Book }> {
    payload.append('_method', 'PUT');
    return this.http.post<{ message: string; book: Book }>(`${this.baseUrl}/books/${slug}`, payload);
  }

  deleteBook(slug: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/books/${slug}`);
  }

  payments(status = 'pending'): Observable<PaginatedResponse<Payment>> {
    const params = new HttpParams().set('status', status);
    return this.http.get<PaginatedResponse<Payment>>(`${this.baseUrl}/payments`, { params });
  }

  approvePayment(id: number, admin_feedback?: string): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.baseUrl}/payments/${id}/approve`, { admin_feedback });
  }

  rejectPayment(id: number, admin_feedback: string): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.baseUrl}/payments/${id}/reject`, { admin_feedback });
  }
}
