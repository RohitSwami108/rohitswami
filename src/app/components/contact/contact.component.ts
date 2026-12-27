import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PROFILE_DATA } from '../../data/portfolio.data';

@Component({
  selector: 'app-contact',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="contact" class="section contact" aria-labelledby="contact-heading">
      <div class="container">
        <div class="contact__card tick-frame" data-reveal>
          <div class="contact__top">
            <div>
              <span class="eyebrow eyebrow--amber">Open Connection</span>
              <h2 id="contact-heading" class="contact__title">
                Let’s talk about web systems & thoughtful engineering.
              </h2>
              <p class="contact__copy">
                Available for conversations around Angular, TypeScript, ASP.NET Core full-stack
                work, and collaborative product engineering.
              </p>
            </div>
            <span class="section-meta">SYS.05 · CONTACT</span>
          </div>

          <div class="contact__rule" data-draw-line></div>

          <div class="contact__channels">
            @if (profile.email) {
              <div class="channel-primary">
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
            } @else {
              <div class="email-placeholder">
                <span class="placeholder-tag">Draft Contact Field</span>
                <p>
                  No email address was found in the local workspace files, and no address or phone
                  number has been invented. Add Rohit’s preferred public email in
                  <code>src/app/data/portfolio.data.ts</code> (<code>PROFILE_DATA.email</code>) to
                  enable the direct mail link and copy button.
                </p>
              </div>
            }

            @if (profile.socialLinks.length) {
              <div class="social-links" aria-label="External profiles">
                @for (link of profile.socialLinks; track link.url) {
                  <a
                    class="btn-ghost"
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
        </div>

        <footer class="footer">
          <div class="footer__left">
            <span class="footer__name">{{ profile.name }}</span>
            <span class="footer__sep" aria-hidden="true">·</span>
            <span class="footer__concept">{{ profile.conceptTitle }}</span>
          </div>
          <div class="footer__right">
            <span>Angular · Three.js · GLSL · GSAP</span>
          </div>
        </footer>
      </div>
    </section>
  `,
  styles: `
    .contact {
      padding-bottom: clamp(2.5rem, 6vw, 4rem);
    }

    .contact__card {
      padding: clamp(2rem, 4.5vw, 3.5rem);
      background: rgba(9, 16, 33, 0.76);
      border: 1px solid var(--line-medium);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-radius: var(--radius-xs);
    }

    .contact__top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1.5rem 2rem;
      flex-wrap: wrap;
    }

    .contact__title {
      max-width: 22ch;
      font-size: clamp(1.85rem, 3.8vw, 2.95rem);
      letter-spacing: -0.03em;
    }

    .contact__copy {
      margin-top: 1rem;
      max-width: 54ch;
      color: var(--text-secondary);
      font-size: 1rem;
    }

    .contact__rule {
      height: 1px;
      margin-block: 2rem;
      background: linear-gradient(90deg, var(--amber-border), var(--line-subtle) 60%, transparent);
    }

    .contact__channels {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .channel-primary {
      display: flex;
      flex-wrap: wrap;
      gap: 0.9rem;
      align-items: center;
    }

    .email-placeholder {
      padding: 1.15rem 1.35rem;
      border: 1px dashed rgba(244, 162, 97, 0.42);
      background: rgba(244, 162, 97, 0.05);
      border-radius: var(--radius-xs);
      max-width: 68ch;
    }

    .placeholder-tag {
      display: inline-block;
      margin-bottom: 0.45rem;
      font-family: var(--font-mono);
      font-size: 0.64rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--amber);
    }

    .email-placeholder p {
      font-size: 0.92rem;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    .email-placeholder code {
      font-family: var(--font-mono);
      font-size: 0.82em;
      color: var(--cyan);
      background: rgba(92, 225, 255, 0.08);
      padding: 0.1em 0.35em;
      border-radius: 3px;
    }

    .social-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
      margin-top: 3rem;
      padding-top: 1.5rem;
      border-top: 1px solid var(--line-subtle);
      font-family: var(--font-mono);
      font-size: 0.7rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .footer__left {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
    }

    .footer__name {
      color: var(--text-primary);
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
