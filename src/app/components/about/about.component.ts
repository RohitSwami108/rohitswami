import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROFILE_DATA } from '../../data/portfolio.data';

@Component({
  selector: 'app-about',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="about" class="section about" aria-labelledby="about-heading">
      <div class="container">
        <header class="section-header" data-reveal>
          <div>
            <span class="eyebrow">Profile & Practice</span>
            <h2 id="about-heading" class="section-title">About</h2>
          </div>
          <span class="section-meta">SYS.04 · HUMAN CONTEXT</span>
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

          <aside class="about__principles" aria-label="Core engineering focus">
            @for (item of profile.aboutPrinciples; track item.code) {
              <div class="principle tick-frame" data-reveal>
                <span class="principle__code">{{ item.code }}</span>
                <h3 class="principle__title">{{ item.title }}</h3>
                <p class="principle__desc">{{ item.description }}</p>
              </div>
            }
          </aside>
        </div>
      </div>
    </section>
  `,
  styles: `
    .about__grid {
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(260px, 0.85fr);
      gap: clamp(2rem, 5vw, 4.5rem);
      align-items: start;
    }

    .about__lead {
      font-family: var(--font-display);
      font-size: clamp(1.3rem, 2.25vw, 1.75rem);
      font-weight: 400;
      line-height: 1.42;
      letter-spacing: -0.018em;
      color: var(--text-primary);
      margin-bottom: 1.85rem;
      max-width: 44ch;
    }

    .about__paragraphs {
      display: grid;
      gap: 1.15rem;
      color: var(--text-secondary);
      font-size: 1rem;
      line-height: 1.72;
      max-width: 60ch;
    }

    .about__principles {
      display: grid;
      gap: 1rem;
    }

    .principle {
      padding: 1.35rem 1.45rem;
      background: var(--bg-panel);
      border: 1px solid var(--line-subtle);
      border-radius: var(--radius-xs);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
    }

    .principle__code {
      display: block;
      font-family: var(--font-mono);
      font-size: 0.65rem;
      letter-spacing: 0.14em;
      color: var(--amber);
      margin-bottom: 0.45rem;
    }

    .principle__title {
      font-size: 1.12rem;
      font-weight: 500;
      margin-bottom: 0.4rem;
    }

    .principle__desc {
      font-size: 0.9rem;
      color: var(--text-secondary);
      line-height: 1.58;
    }

    @media (max-width: 900px) {
      .about__grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class AboutComponent {
  protected readonly profile = PROFILE_DATA;
}
