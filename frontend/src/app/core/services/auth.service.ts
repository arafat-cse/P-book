import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { User } from '../types/models';

interface AuthResponse {
  token: string;
  user: User;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = environment.apiBaseUrl;

  readonly token = signal<string | null>(localStorage.getItem('pbook_token'));
  readonly user = signal<User | null>(this.readStoredUser());
  readonly isAuthenticated = computed(() => !!this.token() && !!this.user());
  readonly isAdmin = computed(() => this.user()?.role === 'admin');

  bootstrap(): void {
    if (!this.token()) {
      return;
    }

    this.http
      .get<{ user: User }>(`${this.baseUrl}/me`)
      .pipe(
        tap((response) => this.setSession(this.token(), response.user)),
        catchError(() => {
          this.clearSession();
          return of(null);
        }),
      )
      .subscribe();
  }

  login(payload: { email: string; password: string }): Observable<User> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, payload).pipe(
      tap((response) => this.setSession(response.token, response.user)),
      map((response) => response.user),
    );
  }

  register(payload: { name: string; email: string; password: string; password_confirmation: string }): Observable<User> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/register`, payload).pipe(
      tap((response) => this.setSession(response.token, response.user)),
      map((response) => response.user),
    );
  }

  adminLogin(payload: { email: string; password: string }): Observable<User> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/admin/login`, payload).pipe(
      tap((response) => this.setSession(response.token, response.user)),
      map((response) => response.user),
    );
  }

  logout(): void {
    this.http.post(`${this.baseUrl}/logout`, {}).subscribe({
      complete: () => this.finishLogout(),
      error: () => this.finishLogout(),
    });
  }

  forceLogout(): void {
    this.finishLogout();
  }

  private finishLogout(): void {
    this.clearSession();
    this.router.navigateByUrl('/');
  }

  private setSession(token: string | null, user: User): void {
    if (token) {
      localStorage.setItem('pbook_token', token);
      this.token.set(token);
    }

    localStorage.setItem('pbook_user', JSON.stringify(user));
    this.user.set(user);
  }

  private clearSession(): void {
    localStorage.removeItem('pbook_token');
    localStorage.removeItem('pbook_user');
    this.token.set(null);
    this.user.set(null);
  }

  private readStoredUser(): User | null {
    const raw = localStorage.getItem('pbook_user');
    return raw ? (JSON.parse(raw) as User) : null;
  }
}
