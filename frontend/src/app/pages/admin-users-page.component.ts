import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { UiService } from '../core/services/ui.service';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  accesses_count?: number;
}

interface UserAccess {
  id: number;
  book: { id: number; title: string; slug: string };
  status: string;
}

@Component({
  selector: 'app-admin-users-page',
  imports: [CommonModule],
  template: `
    <section class="section-split">
      <div class="panel">
        <div class="section-head compact">
          <div>
            <p class="eyebrow">User Management</p>
            <h2>All Users</h2>
          </div>
        </div>

        <div class="list-grid">
          @for (user of users(); track user.id) {
            <article class="mini-card" style="cursor: pointer;" (click)="viewUserAccesses(user)">
              <div>
                <h3>{{ user.name }}</h3>
                <p>{{ user.email }} • Role: {{ user.role }}</p>
                <p>Purchased Books: {{ user.accesses_count || 0 }}</p>
              </div>
            </article>
          }
        </div>
      </div>

      <div class="panel">
        <div class="section-head compact">
          <div>
            <p class="eyebrow">Book Access</p>
            <h2>{{ selectedUser() ? selectedUser()!.name + "'s Books" : 'Select a user' }}</h2>
          </div>
        </div>

        @if (selectedUser()) {
          <div class="list-grid">
            @for (access of userAccesses(); track access.id) {
              <article class="mini-card">
                <div>
                  <h3>{{ access.book.title }}</h3>
                  <p>Status: <strong>{{ access.status }}</strong></p>
                </div>
                <div class="mini-actions">
                  <button type="button" class="link-chip" [class.danger]="access.status === 'approved'" (click)="toggleAccess(access)">
                    {{ access.status === 'approved' ? 'Revoke Access' : 'Grant Access' }}
                  </button>
                </div>
              </article>
            }
            @if (userAccesses().length === 0) {
              <p>No book access records found for this user.</p>
            }
          </div>
        } @else {
          <p class="section-text">Click on a user to view and manage their book purchases and access.</p>
        }
      </div>
    </section>
  `,
})
export class AdminUsersPageComponent {
  private readonly http = inject(HttpClient);
  private readonly uiService = inject(UiService);
  private readonly baseUrl = `${environment.apiBaseUrl}/admin/users`;

  protected readonly users = signal<User[]>([]);
  protected readonly selectedUser = signal<User | null>(null);
  protected readonly userAccesses = signal<UserAccess[]>([]);

  constructor() {
    this.loadUsers();
  }

  loadUsers() {
    this.http.get<{ data: User[] }>(this.baseUrl).subscribe((res) => {
      this.users.set(res.data);
    });
  }

  viewUserAccesses(user: User) {
    this.selectedUser.set(user);
    this.http.get<{ data: UserAccess[] }>(`${this.baseUrl}/${user.id}/accesses`).subscribe((res) => {
      this.userAccesses.set(res.data);
    });
  }

  toggleAccess(access: UserAccess) {
    const newStatus = access.status === 'approved' ? 'revoked' : 'approved';
    this.http.patch<{ access: UserAccess }>(`${this.baseUrl}/accesses/${access.id}`, { status: newStatus }).subscribe({
      next: (res) => {
        this.uiService.toast('Access updated successfully', 'success');
        this.userAccesses.update(accesses => accesses.map(a => a.id === access.id ? res.access : a));
      },
      error: () => this.uiService.toast('Failed to update access', 'error'),
    });
  }
}
