import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { JOURNEY_CHAPTERS, LEARNING_REFLECTION, PROJECTS_DATA } from '../../data/portfolio.data';
import { MotionService } from '../../services/motion.service';
import { SceneService } from '../../services/scene.service';

@Component({
  selector: 'app-journey',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="journey" class="section section--paper journey" aria-labelledby="journey-heading">
      <div class="container">
        <header class="section-header" data-reveal>
          <div>
            <span class="eyebrow">2020 – Present</span>
            <h2 id="journey-heading" class="section-title">The path so far</h2>
            <p class="section-lead">
              A look at how each role broadened what I worked on—from campaign interfaces and
              advertising APIs to larger Angular applications, enterprise integrations, and
              full-stack travel platforms.
            </p>
          </div>
          <span class="section-meta">{{ chapters.length }} roles</span>
        </header>

        <!-- Clean editorial chapter tabs on warm paper -->
        <div
          class="chapter-tabs"
          role="tablist"
          aria-label="Career chapters"
          data-reveal
        >
          @for (chapter of chapters; track chapter.id; let idx = $index) {
            <button
              type="button"
              role="tab"
              class="chapter-tab"
              [class.chapter-tab--active]="activeIndex() === idx"
              [attr.id]="'chapter-tab-' + chapter.id"
              [attr.aria-selected]="activeIndex() === idx"
              [attr.aria-controls]="'chapter-panel-' + chapter.id"
              [attr.tabindex]="activeIndex() === idx ? 0 : -1"
              (click)="selectChapter(idx)"
              (keydown)="onTabKeydown($event, idx)"
            >
              <span class="chapter-tab__years">{{ chapter.code }}</span>
              <span class="chapter-tab__company">{{ chapter.company }}</span>
            </button>
          }
        </div>

        <div class="journey__grid">
          <article
            class="chapter-body"
            role="tabpanel"
            [attr.id]="'chapter-panel-' + activeChapter().id"
            [attr.aria-labelledby]="'chapter-tab-' + activeChapter().id"
            data-reveal
          >
            <div class="chapter-body__meta">
              <span>{{ activeChapter().role }}</span>
              <span class="sep" aria-hidden="true">·</span>
              <span>{{ activeChapter().period }}</span>
            </div>

            <h3 class="chapter-body__company">{{ activeChapter().company }}</h3>
            <p class="chapter-body__phase">{{ activeChapter().phaseLabel }}</p>

            <p class="chapter-body__summary">{{ activeChapter().summary }}</p>

            <ul class="chapter-body__list">
              @for (item of activeChapter().focusAreas; track item) {
                <li>{{ item }}</li>
              }
            </ul>

            <div class="chapter-body__tech" aria-label="Technologies used">
              @for (tech of activeChapter().technologies; track tech) {
                <span class="chip">{{ tech }}</span>
              }
            </div>

            @if (relatedProjects().length) {
              <div class="chapter-body__projects">
                <span class="mini-label">Related work</span>
                <div class="project-links">
                  @for (proj of relatedProjects(); track proj.id) {
                    <button
                      type="button"
                      class="project-link"
                      (click)="openRelatedProject(proj.id)"
                    >
                      <span>{{ proj.title }}</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  }
                </div>
              </div>
            }
          </article>

          <aside class="reflection" aria-labelledby="reflection-heading" data-reveal>
            <span class="eyebrow">{{ reflection.eyebrow }}</span>
            <h3 id="reflection-heading" class="reflection__title">
              {{ reflection.heading }}
            </h3>
            <p class="reflection__body">{{ reflection.body }}</p>

            <ol class="progression">
              @for (step of reflection.stages; track step.stage) {
                <li
                  class="progression__item"
                  [class.progression__item--active]="activeChapter().threadStage === step.stage"
                >
                  <span class="progression__label">{{ step.label }}</span>
                  <span class="progression__detail">{{ step.detail }}</span>
                </li>
              }
            </ol>
          </aside>
        </div>
      </div>
    </section>
  `,
  styles: `
    .chapter-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem 2.25rem;
      border-bottom: 1px solid var(--paper-rule);
      margin-bottom: clamp(2rem, 4vw, 3.25rem);
    }

    .chapter-tab {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.18rem;
      padding: 0 0 1rem;
      text-align: left;
      color: var(--paper-faint);
      transition: color 0.22s var(--ease-out);
    }

    .chapter-tab::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: -1px;
      height: 2px;
      background: var(--coral);
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.28s var(--ease-out);
    }

    .chapter-tab:hover {
      color: var(--paper-ink);
    }

    .chapter-tab--active {
      color: var(--paper-ink);
    }

    .chapter-tab--active::after {
      transform: scaleX(1);
    }

    .chapter-tab__years {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      color: inherit;
    }

    .chapter-tab--active .chapter-tab__years {
      color: var(--coral-ink);
    }

    .chapter-tab__company {
      font-family: var(--font-display);
      font-size: clamp(1.1rem, 1.8vw, 1.35rem);
      font-weight: 500;
    }

    .journey__grid {
      display: grid;
      grid-template-columns: minmax(0, 1.45fr) minmax(260px, 0.85fr);
      gap: clamp(2.5rem, 5vw, 5rem);
      align-items: start;
    }

    .chapter-body__meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      font-family: var(--font-mono);
      font-size: 0.76rem;
      color: var(--coral-ink);
      margin-bottom: 0.65rem;
    }

    .sep {
      opacity: 0.5;
    }

    .chapter-body__company {
      font-size: clamp(1.9rem, 3.2vw, 2.75rem);
      font-weight: 500;
      color: var(--paper-ink);
    }

    .chapter-body__phase {
      margin-top: 0.35rem;
      font-family: var(--font-display);
      font-size: 1.12rem;
      color: var(--paper-muted);
    }

    .chapter-body__summary {
      margin-top: 1.5rem;
      max-width: 60ch;
      font-size: 1.04rem;
      line-height: 1.72;
      color: var(--paper-ink);
    }

    .chapter-body__list {
      margin: 1.4rem 0 0;
      padding-left: 1.2rem;
      display: grid;
      gap: 0.6rem;
      max-width: 58ch;
      font-size: 0.96rem;
      color: var(--paper-muted);
    }

    .chapter-body__list li::marker {
      color: var(--coral);
    }

    .chapter-body__tech {
      display: flex;
      flex-wrap: wrap;
      gap: 0.42rem;
      margin-top: 1.75rem;
    }

    .chapter-body__projects {
      margin-top: 1.75rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--paper-rule);
    }

    .mini-label {
      display: block;
      font-family: var(--font-mono);
      font-size: 0.68rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--paper-faint);
      margin-bottom: 0.65rem;
    }

    .project-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem 1.25rem;
    }

    .project-link {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding-bottom: 0.2rem;
      font-size: 0.92rem;
      font-weight: 500;
      color: var(--paper-ink);
      border-bottom: 1px solid var(--paper-rule-strong);
      transition: color 0.22s var(--ease-out), border-color 0.22s var(--ease-out);
    }

    .project-link:hover {
      color: var(--coral-ink);
      border-bottom-color: var(--coral);
    }

    /* Warm editorial side note — no glowing box */
    .reflection {
      padding: 1.75rem 0 0;
      border-top: 2px solid var(--paper-ink);
    }

    .reflection .eyebrow {
      margin-bottom: 0.5rem;
    }

    .reflection__title {
      font-size: 1.45rem;
      font-weight: 500;
      color: var(--paper-ink);
      margin-bottom: 0.85rem;
    }

    .reflection__body {
      font-size: 0.96rem;
      line-height: 1.7;
      color: var(--paper-muted);
    }

    .progression {
      margin: 1.75rem 0 0;
      padding: 0;
      list-style: none;
      display: grid;
      gap: 0;
      border-top: 1px solid var(--paper-rule);
    }

    .progression__item {
      display: grid;
      gap: 0.16rem;
      padding: 0.85rem 0;
      border-bottom: 1px solid var(--paper-rule);
      opacity: 0.62;
      transition: opacity 0.25s var(--ease-out);
    }

    .progression__item--active {
      opacity: 1;
    }

    .progression__label {
      font-family: var(--font-display);
      font-size: 0.96rem;
      font-weight: 600;
      color: var(--paper-ink);
    }

    .progression__item--active .progression__label {
      color: var(--coral-ink);
    }

    .progression__detail {
      font-size: 0.86rem;
      color: var(--paper-muted);
    }

    @media (max-width: 900px) {
      .journey__grid {
        grid-template-columns: 1fr;
        gap: 2.5rem;
      }
    }
  `,
})
export class JourneyComponent {
  private readonly scene = inject(SceneService);
  private readonly motion = inject(MotionService);

  protected readonly chapters = JOURNEY_CHAPTERS;
  protected readonly reflection = LEARNING_REFLECTION;
  protected readonly activeIndex = signal(JOURNEY_CHAPTERS.length - 1);

  protected readonly activeChapter = computed(() => this.chapters[this.activeIndex()]);
  protected readonly relatedProjects = computed(() => {
    const ids = new Set(this.activeChapter().relatedProjectIds);
    return PROJECTS_DATA.filter((p) => ids.has(p.id));
  });

  protected selectChapter(index: number): void {
    this.activeIndex.set(index);
    this.scene.setActiveChapter(index);
  }

  protected openRelatedProject(projectId: string): void {
    this.motion.openProjectById(projectId);
  }

  protected onTabKeydown(event: KeyboardEvent, index: number): void {
    let next = index;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      next = (index + 1) % this.chapters.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      next = (index - 1 + this.chapters.length) % this.chapters.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = this.chapters.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    this.selectChapter(next);
    document.getElementById('chapter-tab-' + this.chapters[next].id)?.focus();
  }
}
