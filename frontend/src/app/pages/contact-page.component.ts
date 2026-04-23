import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { PlatformService } from '../core/services/platform.service';
import { UiService } from '../core/services/ui.service';

@Component({
  selector: 'app-contact-page',
  imports: [CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <section class="panel form-panel">
      <div>
        <p class="eyebrow">Contact</p>
        <h1>Send a message to the platform team</h1>
        <p class="section-text">Messages are stored through the backend API with full validation.</p>
      </div>

      <form class="form-grid" (ngSubmit)="submit()">
        <label>
          <span>Name</span>
          <input [(ngModel)]="form.name" name="name" required />
        </label>
        <label>
          <span>Email</span>
          <input [(ngModel)]="form.email" name="email" type="email" required />
        </label>
        <label class="full">
          <span>Subject</span>
          <input [(ngModel)]="form.subject" name="subject" required />
        </label>
        <label class="full">
          <span>Message</span>
          <textarea [(ngModel)]="form.message" name="message" rows="6" required></textarea>
        </label>
        <ui5-button design="Emphasized" type="Submit">Send Message</ui5-button>
      </form>
    </section>
  `,
})
export class ContactPageComponent {
  private readonly platformService = inject(PlatformService);
  private readonly uiService = inject(UiService);

  protected readonly submitted = signal(false);
  protected readonly form = {
    name: '',
    email: '',
    subject: '',
    message: '',
  };

  protected submit(): void {
    this.platformService.contact(this.form).subscribe({
      next: (response) => {
        this.uiService.toast(response.message, 'success');
        this.form.name = '';
        this.form.email = '';
        this.form.subject = '';
        this.form.message = '';
      },
      error: (error) => this.uiService.toast(error.error?.message || 'Unable to submit your message.', 'error'),
    });
  }
}
