import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PROFILE_DATA } from '../../data/portfolio.data';
import { MotionService } from '../../services/motion.service';

@Component({
  selector: 'app-hero',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="hero" class="hero" aria-labelledby="hero-heading">
      <div class="container hero__layout">
        <div class="hero__content" data-parallax="18">
          <p class="hero__identity">
            <span class="hero__name">{{ profile.name }}</span>
            <span class="hero__sep" aria-hidden="true">·</span>
            <span class="hero__role">{{ profile.role }}</span>
          </p>

          <h1 id="hero-heading" class="hero__headline">
            {{ profile.headline }}
          </h1>

          <p class="hero__body">
            {{ profile.tagline }}
          </p>

          <div class="hero__actions">
            <button
              type="button"
              class="btn-primary"
              (click)="launch()"
            >
              <span>{{ profile.launchCta }}</span>
              <span aria-hidden="true">↑</span>
            </button>

            <a
              href="#work"
              class="hero__skip"
              (click)="skipToWork($event)"
            >
              {{ profile.skipCta }} →
            </a>
          </div>
        </div>

        <!-- Open negative space on desktop for the grounded procedural rocket -->
        <div class="hero__sky-space" aria-hidden="true"></div>
      </div>

      <div class="container hero__foot">
        <span class="hero__scroll-hint">Scroll to explore ↓</span>
        <span class="hero__place">{{ profile.location }}</span>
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
      padding-top: calc(var(--nav-height) + clamp(3rem, 8vw, 6rem));
      padding-bottom: clamp(1.75rem, 3.5vw, 2.75rem);
    }

    .hero__layout {
      display: grid;
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
      gap: 2rem;
      align-items: center;
      margin-block: auto;
    }

    .hero__content {
      max-width: 660px;
      position: relative;
      z-index: 2;
    }

    .hero__identity {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.35rem 0.55rem;
      margin-bottom: 1.4rem;
      font-family: var(--font-display);
      font-size: clamp(0.96rem, 1.3vw, 1.08rem);
      font-weight: 500;
      color: var(--amber);
    }

    .hero__sep {
      opacity: 0.5;
    }

    .hero__headline {
      font-size: clamp(2.55rem, 5.6vw, 4.55rem);
      font-weight: 500;
      letter-spacing: -0.036em;
      line-height: 1.06;
      max-width: 15ch;
      color: var(--text-primary);
      text-shadow: 0 4px 28px rgba(7, 11, 20, 0.65);
    }

    .hero__body {
      margin-top: 1.7rem;
      max-width: 54ch;
      font-size: clamp(1rem, 1.32vw, 1.12rem);
      line-height: 1.72;
      color: var(--text-secondary);
      text-shadow: 0 2px 18px rgba(7, 11, 20, 0.78);
    }

    .hero__actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 1rem 1.75rem;
      margin-top: 2.35rem;
    }

    .hero__skip {
      font-size: 0.94rem;
      font-weight: 500;
      color: var(--text-primary);
      padding-bottom: 0.25rem;
      border-bottom: 1px solid var(--line-medium);
      transition: color 0.22s var(--ease-out), border-color 0.22s var(--ease-out);
    }

    .hero__skip:hover {
      color: var(--amber);
      border-bottom-color: var(--amber);
    }

    .hero__sky-space {
      min-height: 280px;
      pointer-events: none;
    }

    .hero__foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.75rem 1.5rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--line-subtle);
      font-size: 0.84rem;
      color: var(--text-muted);
    }

    @media (max-width: 959px) {
      .hero__layout {
        grid-template-columns: 1fr;
      }

      .hero__sky-space {
        display: none;
      }

      .hero__content {
        padding: 1.2rem 0;
      }

      .hero__foot {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `,
})
export class HeroComponent {
  protected readonly profile = PROFILE_DATA;
  private readonly motion = inject(MotionService);

  protected launch(): void {
    this.motion.launchJourney();
  }

  protected skipToWork(event: Event): void {
    event.preventDefault();
    this.motion.scrollToSection('work');
  }
}
