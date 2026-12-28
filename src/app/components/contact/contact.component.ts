import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PROFILE_DATA } from '../../data/portfolio.data';

@Component({
  selector: 'app-contact',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="contact" class="section contact" aria-labelledby="contact-heading">
      <div class="contact__glow" aria-hidden="true"></div>
      <div class="container">
        <div class="contact__wrap" data-reveal>
          <span class="eyebrow">Contact</span>
          <h2 id="contact-heading" class="contact__title">{{ profile.contactTitle }}</h2>
          <p class="contact__lead">{{ profile.aboutSummary }}</p>
          <p class="contact__copy">{{ profile.contactCopy }}</p>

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
            <div class="social-links" aria-label="Verified profiles">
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
            <span class="footer__sep" aria-hidden="true">·</span>
            <span>{{ profile.location }}</span>
          </div>
          <div class="footer__right">
            <span>{{ profile.role }}</span>
          </div>
        </footer>
      </div>
    </section>
  `,
  styles: `
    .contact {
      position: relative;
      padding-top: clamp(5rem, 11vw, 9rem);
      padding-bottom: clamp(2.5rem, 5vw, 3.75rem);
      border-top: 1px solid var(--line-subtle);
      overflow: hidden;
    }

    .contact__glow {
      position: absolute;
      inset: auto -20% -60% -20%;
      height: 110%;
      border-radius: 50%;
      background: radial-gradient(
        ellipse 60% 50% at 50% 0%,
        rgba(226, 141, 87, 0.14),
        rgba(74, 130, 216, 0.1) 40%,
        transparent 72%
      );
      pointer-events: none;
    }

    .contact__wrap {
      position: relative;
      z-index: 2;
      max-width: 660px;
      text-shadow: 0 2px 20px rgba(7, 11, 20, 0.72);
    }

    .contact__title {
      font-size: clamp(2.5rem, 5.5vw, 4.15rem);
      font-weight: 500;
      letter-spacing: -0.036em;
      color: var(--text-primary);
    }

    .contact__lead {
      margin-top: 1.25rem;
      font-family: var(--font-display);
      font-size: clamp(1.08rem, 1.5vw, 1.26rem);
      line-height: 1.56;
      color: var(--text-primary);
      max-width: 50ch;
    }

    .contact__copy {
      margin-top: 0.9rem;
      max-width: 50ch;
      font-size: 1rem;
      line-height: 1.68;
      color: var(--text-secondary);
    }

    .contact__actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.9rem;
      margin-top: 2.2rem;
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
    }

    .contact__link:hover {
      color: var(--amber);
      border-bottom-color: var(--amber);
    }

    .footer {
      position: relative;
      z-index: 2;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      margin-top: clamp(4rem, 8vw, 6rem);
      padding-top: 1.5rem;
      border-top: 1px solid var(--line-subtle);
      font-size: 0.84rem;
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
