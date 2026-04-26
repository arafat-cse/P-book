import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-dashboard-sidebar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <aside class="sidebar">
      <div class="sidebar-head">
        <span class="sidebar-mark">{{ title().slice(0, 2).toUpperCase() }}</span>
        <div>
          <strong>{{ title() }}</strong>
          <small>{{ subtitle() }}</small>
        </div>
      </div>

      <nav class="sidebar-nav">
        @for (item of items(); track item.path) {
          <a [routerLink]="item.path" routerLinkActive="active">{{ item.label }}</a>
        }
      </nav>
    </aside>
  `,
  styles: `
    .sidebar {
      display: grid;
      gap: 1rem;
      padding: 1.25rem;
      border-radius: 1.5rem;
      background: #0f172a;
      color: #e2e8f0;
      position: sticky;
      top: 1.5rem;
    }

    .sidebar-head {
      display: flex;
      gap: 0.85rem;
      align-items: center;
    }

    .sidebar-mark {
      width: 2.75rem;
      height: 2.75rem;
      display: grid;
      place-items: center;
      border-radius: 1rem;
      background: linear-gradient(135deg, #0f766e, #f97316);
      color: white;
      font-weight: 700;
    }

    small {
      display: block;
      color: #94a3b8;
    }

    .sidebar-nav {
      display: grid;
      gap: 0.4rem;
    }

    .sidebar-nav a {
      padding: 0.85rem 0.95rem;
      border-radius: 1rem;
      color: #cbd5e1;
      text-decoration: none;
      font-weight: 600;
    }

    .sidebar-nav a.active,
    .sidebar-nav a:hover {
      background: rgba(148, 163, 184, 0.14);
      color: white;
    }
  `,
})
export class DashboardSidebarComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly items = input.required<Array<{ label: string; path: string }>>();
}
