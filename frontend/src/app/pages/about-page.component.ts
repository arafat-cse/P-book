import { Component } from '@angular/core';

@Component({
  selector: 'app-about-page',
  template: `
    <section class="panel about-panel">
      <p class="eyebrow">About P-Book</p>
      <h1>Built for paid reading products that need secure delivery and simple operations.</h1>
      <p>
        This platform combines public discovery pages, token-based authentication, manual payment approval, protected PDF
        delivery, notes, bookmarks, and separate admin workflows in one stack.
      </p>

      <div class="feature-grid">
        <article class="feature-card">
          <h3>Frontend</h3>
          <p>Angular with responsive dashboard layouts and UI5 Web Components for polished controls.</p>
        </article>
        <article class="feature-card">
          <h3>Backend</h3>
          <p>Laravel Sanctum APIs with protected file storage, validation, and role-based access control.</p>
        </article>
        <article class="feature-card">
          <h3>Reader Focus</h3>
          <p>Preview-first discovery, approved-access enforcement, on-page notes, and email watermarks.</p>
        </article>
      </div>
    </section>
  `,
})
export class AboutPageComponent {}
