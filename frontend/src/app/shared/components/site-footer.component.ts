import { Component } from '@angular/core';

@Component({
  selector: 'app-site-footer',
  template: `
    <footer class="site-footer">
      <p>Protected reading platform with manual payment review, notes, bookmarks, and admin moderation.</p>
      <small>Built with Angular, UI5 Web Components, Laravel Sanctum, and MySQL-ready APIs.</small>
    </footer>
  `,
  styles: `
    .site-footer {
      padding: 2rem 1.25rem 3rem;
      color: #475569;
      text-align: center;
    }

    p {
      margin: 0 0 0.5rem;
    }
  `,
})
export class SiteFooterComponent {}
