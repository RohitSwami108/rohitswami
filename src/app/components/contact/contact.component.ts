import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PROFILE_DATA } from '../../data/portfolio.data';

@Component({
  selector: 'app-contact',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="contact" class="section contact" aria-labelledby="contact-heading">
      <div class="container">
        <div class="contact__wrap" data-reveal>
          <span class="eyebrow">Get in touch</span>
          <h2 id="contact-heading" class="contact__title">Let’s talk</h2>
          <p class="contact__copy">
            If you’re working on Angular applications, ASP.NET Core services, or travel and
            enterprise web platforms, feel free to reach out.
          </p>

          @if (profile.email) {
            <div class="contact__actions">
              <a class="btn-primary" [href]="'mailto:' + profile.email">
                <span>{{ profile.email }}</span>
                <span aria-hidden="true">↗</span>
              </a>
              <button
                type="button"
                class="btn-ghost"
                (click)="copyEmail()"
                aria-live="polite"
              >
                {{ copied() ? 'Email copied' : 'Copy email' }}
              </button>
            </div>
          }

          @if (profile.socialLinks.length) {
            <div class="social-links" aria-label="External profiles">
              @for (link of profile.socialLinks; track link.url) {
                <a
                  class="contact__link"
                  [href]="link.url"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>{{ link.label }}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              }
            </div>
          }
        </div>

        <footer class="footer">
          <div class="footer__left">
            <span class="footer__name">{{ profile.name }}</span>
            @if (profile.location) {
              <span class="footer__sep" aria-hidden="true">·</span>
              <span>{{ profile.location }}</span>
            }
          </div>
          <div class="footer__right">
            <span>Senior Full-Stack Developer</span>
          </div>
        </footer>
      </div>
    </section>
  `,
  styles: `
    .contact {
      padding-bottom: clamp(2.5rem, 6vw, 4rem);
    }

    .contact__wrap {
      max-width: 660px;
    }

    .contact__title {
      font-size: clamp(2.5rem, 5.5vw, 4.2rem);
      font-weight: 500;
      letter-spacing: -0.036em;
      color: var(--text-primary);
    }

    .contact__copy {
      margin-top: 1.25rem;
      max-width: 50ch;
      font-size: 1.06rem;
      line-height: 1.68;
      color: var(--text-secondary);
    }

    .contact__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.9rem;
      margin-top: 2.25rem;
      align-items: center;
    }

    .social-links {
      display: flex;
      flex-wrap: wrap;
      gap: 1.25rem;
      margin-top: 1.75rem;
    }

    .contact__link {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding-bottom: 0.2rem;
      font-size: 0.92rem;
      color: var(--text-secondary);
      border-bottom: 1px solid var(--line-medium);
      transition: color 0.22s var(--ease-out), border-color 0.22s var(--ease-out);
    }

    .contact__link:hover {
      color: var(--amber);
      border-bottom-color: var(--amber);
    }

    .footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      margin-top: clamp(4rem, 8vw, 6rem);
      padding-top: 1.5rem;
      border-top: 1px solid var(--line-subtle);
      font-size: 0.82rem;
      color: var(--text-muted);
    }

    .footer__left {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .footer__name {
      color: var(--text-primary);
      font-weight: 500;
    }

    .footer__sep {
      color: var(--amber);
    }
  `,
})
export class ContactComponent {
  protected readonly profile = PROFILE_DATA;
  protected readonly copied = signal(false);

  protected async copyEmail(): Promise<void> {
    if (!this.profile.email) return;
    try {
      await navigator.clipboard.writeText(this.profile.email);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2400);
    } catch {
      this.copied.set(false);
    }
  }
}
