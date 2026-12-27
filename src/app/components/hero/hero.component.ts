import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PROFILE_DATA } from '../../data/portfolio.data';
import { MotionService } from '../../services/motion.service';

@Component({
  selector: 'app-hero',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="hero" class="hero" aria-labelledby="hero-heading">
      <div class="container hero__content">
        <p class="hero__intro" data-hero-enter>
          {{ profile.name }} · {{ profile.role }}
        </p>

        <h1 id="hero-heading" class="hero__headline" data-hero-enter>
          {{ profile.conceptTitle }}
        </h1>

        <p class="hero__body" data-hero-enter>
          {{ profile.tagline }}
        </p>

        <div class="hero__actions" data-hero-enter>
          <a
            href="#work"
            class="btn-primary"
            (click)="goTo($event, 'work')"
          >
            <span>See selected work</span>
            <span aria-hidden="true">→</span>
          </a>

          <a
            href="#journey"
            class="hero__text-link"
            (click)="goTo($event, 'journey')"
          >
            Read the path so far
          </a>
        </div>
      </div>

      <div class="container hero__bottom" data-hero-enter>
        <a
          href="#work"
          class="hero__cue"
          (click)="goTo($event, 'work')"
        >
          <span>Explore the work</span>
          <span aria-hidden="true">↓</span>
        </a>
        <span class="hero__stack">{{ profile.heroStatus }}</span>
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
      padding-top: calc(var(--nav-height) + clamp(4rem, 11vw, 8rem));
      padding-bottom: clamp(2rem, 4vw, 3rem);
    }

    .hero__content {
      max-width: 780px;
      margin-left: max(var(--gutter), calc((100% - var(--container-max)) / 2));
      margin-right: var(--gutter);
      position: relative;
      z-index: 2;
    }

    .hero__intro {
      font-family: var(--font-mono);
      font-size: 0.78rem;
      letter-spacing: 0.04em;
      color: var(--amber);
      margin-bottom: 1.5rem;
    }

    .hero__headline {
      font-size: clamp(2.9rem, 7.2vw, 5.6rem);
      font-weight: 500;
      letter-spacing: -0.04em;
      line-height: 1.02;
      color: var(--text-primary);
      max-width: 12ch;
    }

    .hero__body {
      margin-top: 2rem;
      max-width: 52ch;
      font-size: clamp(1.06rem, 1.55vw, 1.24rem);
      line-height: 1.66;
      color: var(--text-secondary);
    }

    .hero__actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 1.15rem 1.75rem;
      margin-top: 2.5rem;
    }

    .hero__text-link {
      font-size: 0.92rem;
      font-weight: 500;
      color: var(--text-primary);
      padding-bottom: 0.25rem;
      border-bottom: 1px solid var(--line-medium);
      transition: color 0.22s var(--ease-out), border-color 0.22s var(--ease-out);
    }

    .hero__text-link:hover {
      color: var(--amber);
      border-bottom-color: var(--amber);
    }

    .hero__bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 1rem;
      padding-top: 1.75rem;
      margin-top: 3rem;
      border-top: 1px solid var(--line-subtle);
    }

    .hero__cue {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      font-size: 0.88rem;
      color: var(--text-secondary);
      transition: color 0.22s var(--ease-out);
    }

    .hero__cue:hover {
      color: var(--amber);
    }

    .hero__stack {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      color: var(--text-muted);
    }

    @media (max-width: 720px) {
      .hero__content {
        margin-inline: var(--gutter);
      }

      .hero__bottom {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `,
})
export class HeroComponent {
  protected readonly profile = PROFILE_DATA;
  private readonly motion = inject(MotionService);

  protected goTo(event: Event, sectionId: string): void {
    event.preventDefault();
    this.motion.scrollToSection(sectionId);
  }
}
