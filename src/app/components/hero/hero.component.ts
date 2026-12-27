import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { JOURNEY_CHAPTERS, PROFILE_DATA, PROJECTS_DATA } from '../../data/portfolio.data';
import { MotionService } from '../../services/motion.service';

@Component({
  selector: 'app-hero',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="hero" class="hero" aria-labelledby="hero-heading">
      <div class="container hero__layout">
        <div class="hero__content">
          <div class="hero__meta-row" data-hero-enter>
            <span class="eyebrow">{{ profile.conceptTitle }}</span>
            <span class="hero__coord">SYS.00 / OPEN</span>
          </div>

          <h1 id="hero-heading" class="hero__title" data-hero-enter>
            <span class="hero__name">{{ profile.name }}</span>
            <span class="hero__role">{{ profile.role }}</span>
          </h1>

          <p class="hero__tagline" data-hero-enter>
            {{ profile.tagline }}
          </p>

          <p class="hero__stack" data-hero-enter>
            {{ profile.heroStatus }}
          </p>

          <div class="hero__actions" data-hero-enter>
            <a
              href="#work"
              class="btn-primary"
              (click)="goTo($event, 'work')"
            >
              <span>Explore selected work</span>
              <span aria-hidden="true">→</span>
            </a>

            <a
              href="#journey"
              class="btn-ghost"
              (click)="goTo($event, 'journey')"
            >
              <span>Read the journey</span>
            </a>
          </div>
        </div>

        <!-- Subtle architectural telemetry column synced with real CV entries -->
        <aside class="hero__rail" aria-label="System index" data-hero-enter data-parallax="24">
          <div class="rail-card tick-frame">
            <div class="rail-card__row">
              <span class="rail-label">Active Node</span>
              <span class="rail-value rail-value--amber">Quadlabs Technologies</span>
            </div>
            <div class="rail-divider" data-draw-line></div>
            <div class="rail-card__row">
              <span class="rail-label">Chapters</span>
              <span class="rail-value">{{ chaptersCount }} career stages</span>
            </div>
            <div class="rail-card__row">
              <span class="rail-label">Selected Work</span>
              <span class="rail-value">{{ projectsCount }} systems</span>
            </div>
            @if (profile.location) {
              <div class="rail-card__row">
                <span class="rail-label">Location</span>
                <span class="rail-value">{{ profile.location }}</span>
              </div>
            }
          </div>
        </aside>
      </div>

      <div class="container hero__footer" data-hero-enter>
        <div class="hero__scroll-cue">
          <span class="scroll-line" aria-hidden="true"></span>
          <span>Scroll to evolve the system</span>
        </div>
        <span class="hero__coords" aria-hidden="true">
          LAYER 01 · CORE → CONSTELLATION → CLUSTERS
        </span>
      </div>
    </section>
  `,
  styles: `
    .hero {
      position: relative;
      min-height: 100svh;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding-top: calc(var(--nav-height) + clamp(3rem, 7vw, 5.5rem));
      padding-bottom: clamp(1.75rem, 4vw, 2.75rem);
    }

    .hero__layout {
      flex: 1;
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(240px, 0.55fr);
      align-items: center;
      gap: 3rem 4rem;
    }

    .hero__content {
      max-width: 680px;
      position: relative;
      z-index: 2;
    }

    .hero__meta-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem 1.5rem;
      margin-bottom: 1.5rem;
    }

    .hero__meta-row .eyebrow {
      margin-bottom: 0;
    }

    .hero__coord {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      letter-spacing: 0.14em;
      color: var(--text-muted);
      padding-left: 1rem;
      border-left: 1px solid var(--line-medium);
    }

    .hero__title {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
    }

    .hero__name {
      font-size: clamp(3rem, 7.6vw, 5.9rem);
      font-weight: 500;
      letter-spacing: -0.04em;
      line-height: 0.98;
      color: var(--text-primary);
    }

    .hero__role {
      font-family: var(--font-display);
      font-size: clamp(1.25rem, 2.8vw, 2rem);
      font-weight: 400;
      letter-spacing: -0.02em;
      color: var(--blue-soft);
    }

    .hero__tagline {
      margin-top: 1.85rem;
      max-width: 50ch;
      font-size: clamp(1.05rem, 1.6vw, 1.25rem);
      line-height: 1.58;
      color: var(--text-secondary);
    }

    .hero__stack {
      margin-top: 1.15rem;
      font-family: var(--font-mono);
      font-size: 0.74rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .hero__actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 1rem;
      margin-top: 2.35rem;
    }

    /* Right-hand subtle glass telemetry panel aligned off-axis */
    .hero__rail {
      align-self: end;
      justify-self: end;
      width: 100%;
      max-width: 300px;
      margin-bottom: 1.5rem;
    }

    .rail-card {
      padding: 1.25rem 1.35rem;
      background: rgba(7, 13, 28, 0.62);
      border: 1px solid var(--line-subtle);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border-radius: var(--radius-xs);
      display: grid;
      gap: 0.85rem;
    }

    .rail-card__row {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 0.75rem;
    }

    .rail-label {
      font-family: var(--font-mono);
      font-size: 0.66rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .rail-value {
      font-family: var(--font-mono);
      font-size: 0.74rem;
      color: var(--text-primary);
      text-align: right;
    }

    .rail-value--amber {
      color: var(--amber);
    }

    .rail-divider {
      height: 1px;
      background: linear-gradient(90deg, var(--cyan-soft), transparent);
      opacity: 0.4;
    }

    .hero__footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding-top: 2.5rem;
      border-top: 1px solid var(--line-subtle);
      margin-top: 2rem;
    }

    .hero__scroll-cue {
      display: inline-flex;
      align-items: center;
      gap: 0.85rem;
      font-family: var(--font-mono);
      font-size: 0.68rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--text-secondary);
    }

    .scroll-line {
      width: 2.5rem;
      height: 1px;
      background: linear-gradient(90deg, var(--cyan), transparent);
    }

    .hero__coords {
      font-family: var(--font-mono);
      font-size: 0.66rem;
      letter-spacing: 0.12em;
      color: var(--text-faint);
    }

    @media (max-width: 960px) {
      .hero__layout {
        grid-template-columns: 1fr;
        align-items: start;
        gap: 2.5rem;
      }

      .hero__rail {
        justify-self: start;
        max-width: 360px;
        margin-bottom: 0;
      }
    }

    @media (max-width: 600px) {
      .hero__footer {
        flex-direction: column;
        align-items: flex-start;
      }

      .hero__coord {
        padding-left: 0;
        border-left: none;
      }
    }
  `,
})
export class HeroComponent {
  protected readonly profile = PROFILE_DATA;
  protected readonly chaptersCount = JOURNEY_CHAPTERS.length;
  protected readonly projectsCount = PROJECTS_DATA.length;
  private readonly motion = inject(MotionService);

  protected goTo(event: Event, sectionId: string): void {
    event.preventDefault();
    this.motion.scrollToSection(sectionId);
  }
}
