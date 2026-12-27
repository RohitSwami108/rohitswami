import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROFILE_DATA } from '../../data/portfolio.data';

@Component({
  selector: 'app-about',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="about" class="section section--paper about" aria-labelledby="about-heading">
      <div class="container">
        <header class="section-header" data-reveal>
          <div>
            <span class="eyebrow">Background</span>
            <h2 id="about-heading" class="section-title">About</h2>
          </div>
        </header>

        <div class="about__grid">
          <div class="about__narrative" data-reveal>
            <p class="about__lead">{{ profile.aboutLead }}</p>
            <div class="about__paragraphs">
              @for (para of profile.aboutParagraphs; track para) {
                <p>{{ para }}</p>
              }
            </div>
          </div>

          <dl class="about__facts" data-reveal>
            <div class="fact-row">
              <dt>Current role</dt>
              <dd>Software Developer, Quadlabs Technologies</dd>
            </div>
            <div class="fact-row">
              <dt>Experience</dt>
              <dd>May 2020 – Present</dd>
            </div>
            <div class="fact-row">
              <dt>Primary stack</dt>
              <dd>Angular, TypeScript, ASP.NET Core, SQL Server</dd>
            </div>
            @if (profile.location) {
              <div class="fact-row">
                <dt>Location</dt>
                <dd>{{ profile.location }}</dd>
              </div>
            }
          </dl>
        </div>
      </div>
    </section>
  `,
  styles: `
    .about__grid {
      display: grid;
      grid-template-columns: minmax(0, 1.5fr) minmax(240px, 0.72fr);
      gap: clamp(2.5rem, 6vw, 5.5rem);
      align-items: start;
    }

    .about__lead {
      font-family: var(--font-display);
      font-size: clamp(1.38rem, 2.35vw, 1.85rem);
      font-weight: 400;
      line-height: 1.42;
      letter-spacing: -0.02em;
      color: var(--paper-ink);
      margin-bottom: 1.9rem;
      max-width: 42ch;
    }

    .about__paragraphs {
      display: grid;
      gap: 1.2rem;
      color: var(--paper-muted);
      font-size: 1.02rem;
      line-height: 1.76;
      max-width: 60ch;
    }

    .about__facts {
      margin: 0;
      padding: 0;
      border-top: 2px solid var(--paper-ink);
    }

    .fact-row {
      padding: 1rem 0;
      border-bottom: 1px solid var(--paper-rule);
      display: grid;
      gap: 0.25rem;
    }

    .fact-row dt {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--coral-ink);
    }

    .fact-row dd {
      margin: 0;
      font-size: 0.96rem;
      color: var(--paper-ink);
      line-height: 1.45;
    }

    @media (max-width: 880px) {
      .about__grid {
        grid-template-columns: 1fr;
        gap: 2.75rem;
      }
    }
  `,
})
export class AboutComponent {
  protected readonly profile = PROFILE_DATA;
}
