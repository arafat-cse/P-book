import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { SiteFooterComponent } from '../shared/components/site-footer.component';
import { SiteHeaderComponent } from '../shared/components/site-header.component';

@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent],
  template: `
    <div class="public-layout">
      <app-site-header />
      <main class="public-main">
        <router-outlet />
      </main>
      <app-site-footer />
    </div>
  `,
})
export class PublicLayoutComponent {}
