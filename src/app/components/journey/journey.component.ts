import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { JOURNEY_CHAPTERS, PROJECTS_DATA, SECTION_COPY } from '../../data/portfolio.data';
import { MotionService } from '../../services/motion.service';
import { SceneService } from '../../services/scene.service';

@Component({
  selector: 'app-journey',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="journey" class="section journey" aria-labelledby="journey-heading">
      <div class="container">
        <div class="journey__layout">
          <div class="journey__editorial">
            <header class="section-header journey__header" data-reveal>
              <div>
                <span class="eyebrow">{{ copy.eyebrow }}</span>
                <h2 id="journey-heading" class="section-title">{{ copy.title }}</h2>
                <p class="section-lead">{{ copy.lead }}</p>
              </div>
            </header>

            <!-- Quiet vertical trail tabs (ANSIT -> Cinntra -> Quadlabs) -->
            <div class="trail-tabs" role="tablist" aria-label="Career chapters" data-reveal>
              <span class="trail-tabs__line" data-draw-line aria-hidden="true"></span>
              @for (chapter of chapters; track chapter.id; let idx = $index) {
                <button
                  type="button"
                  role="tab"
                  class="trail-tab"
                  [class.trail-tab--active]="activeIndex() === idx"
                  [attr.id]="'chapter-tab-' + chapter.id"
                  [attr.aria-selected]="activeIndex() === idx"
                  [attr.aria-controls]="'chapter-panel-' + chapter.id"
                  [attr.tabindex]="activeIndex() === idx ? 0 : -1"
                  (click)="selectChapter(idx)"
                  (keydown)="onTabKeydown($event, idx)"
                >
                  <span class="trail-tab__dot" aria-hidden="true"></span>
                  <span class="trail-tab__years">{{ chapter.code }}</span>
                  <span class="trail-tab__company">{{ chapter.company }}</span>
                </button>
              }
            </div>

            <!-- Open borderless editorial chapter panel (no boxed card) -->
            <article
              class="chapter-detail"
              role="tabpanel"
              [attr.id]="'chapter-panel-' + activeChapter().id"
              [attr.aria-labelledby]="'chapter-tab-' + activeChapter().id"
              aria-live="polite"
            >
              <p class="chapter-detail__meta">
                <span>{{ activeChapter().role }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ activeChapter().period }}</span>
              </p>

              <h3 class="chapter-detail__company">{{ activeChapter().company }}</h3>
              <p class="chapter-detail__phase">{{ activeChapter().phaseLabel }}</p>
              <p class="chapter-detail__scope">{{ activeChapter().scopeNote }}</p>
              <p class="chapter-detail__summary">{{ activeChapter().summary }}</p>

              <ul class="chapter-detail__list">
                @for (item of activeChapter().focusAreas; track item) {
                  <li>{{ item }}</li>
                }
              </ul>

              <div class="chapter-detail__tech" aria-label="Technologies used">
                @for (tech of activeChapter().technologies; track tech) {
                  <span class="chip">{{ tech }}</span>
                }
              </div>

              @if (relatedProjects().length) {
                <div class="chapter-detail__links">
                  @for (proj of relatedProjects(); track proj.id) {
                    <button
                      type="button"
                      class="inline-link"
                      (click)="openRelatedProject(proj.id)"
                    >
                      <span>{{ proj.title }}</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  }
                </div>
              }
            </article>
          </div>

          <!-- Open sky column reserved on desktop for the climbing rocket & 3D trail markers -->
          <div class="journey__sky" aria-hidden="true"></div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .journey {
      background: radial-gradient(
        ellipse 62% 52% at 24% 48%,
        rgba(201, 98, 64, 0.065),
        transparent 72%
      );
      border-top: 1px solid var(--line-subtle);
    }

    .journey__layout {
      display: grid;
      grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
      gap: clamp(2rem, 5vw, 4rem);
      align-items: start;
    }

    .journey__editorial {
      padding: clamp(0.5rem, 2vw, 1rem) 0;
    }

    .journey__header {
      margin-bottom: 2rem;
    }

    .trail-tabs {
      position: relative;
      display: flex;
      flex-direction: column-reverse;
      gap: 0.45rem;
      padding-left: 1.5rem;
      margin-bottom: 2.25rem;
    }

    .trail-tabs__line {
      position: absolute;
      left: 0.3rem;
      top: 0.65rem;
      bottom: 0.65rem;
      width: 1.5px;
      background: linear-gradient(0deg, var(--coral), var(--amber) 45%, var(--cyan));
      opacity: 0.68;
    }

    .trail-tab {
      position: relative;
      display: flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 0.5rem 0.9rem;
      padding: 0.55rem 0.25rem;
      text-align: left;
      color: var(--text-muted);
      transition: color 0.22s var(--ease-out);
    }

    .trail-tab:hover,
    .trail-tab--active {
      color: var(--text-primary);
    }

    .trail-tab__dot {
      position: absolute;
      left: -1.44rem;
      top: 0.92rem;
      width: 9px;
      height: 9px;
      border-radius: 50%;
      background: var(--bg-void);
      border: 1.5px solid var(--text-muted);
      transition: background-color 0.22s var(--ease-out), border-color 0.22s var(--ease-out), transform 0.22s var(--ease-out);
    }

    .trail-tab--active .trail-tab__dot {
      background: var(--amber);
      border-color: var(--amber);
      transform: scale(1.25);
    }

    .trail-tab__years {
      font-family: var(--font-mono);
      font-size: 0.76rem;
      min-width: 6.4rem;
    }

    .trail-tab--active .trail-tab__years {
      color: var(--amber);
    }

    .trail-tab__company {
      font-family: var(--font-display);
      font-size: clamp(1.06rem, 1.5vw, 1.24rem);
      font-weight: 500;
    }

    .chapter-detail {
      padding-top: 1.6rem;
      border-top: 1px solid var(--line-subtle);
      text-shadow: 0 2px 18px rgba(7, 11, 20, 0.78);
    }

    .chapter-detail__meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      font-family: var(--font-mono);
      font-size: 0.76rem;
      color: var(--amber);
      margin-bottom: 0.55rem;
    }

    .chapter-detail__company {
      font-size: clamp(1.85rem, 3.2vw, 2.5rem);
      font-weight: 500;
      color: var(--text-primary);
    }

    .chapter-detail__phase {
      margin-top: 0.35rem;
      font-family: var(--font-display);
      font-size: 1.06rem;
      color: var(--blue-soft);
    }

    .chapter-detail__scope {
      margin-top: 1.25rem;
      padding-left: 1rem;
      border-left: 2px solid var(--amber);
      max-width: 54ch;
      font-family: var(--font-display);
      font-size: 1.04rem;
      line-height: 1.58;
      color: var(--text-primary);
    }

    .chapter-detail__summary {
      margin-top: 1rem;
      max-width: 56ch;
      font-size: 0.98rem;
      line-height: 1.72;
      color: var(--text-secondary);
    }

    .chapter-detail__list {
      margin: 1.15rem 0 0;
      padding-left: 1.15rem;
      display: grid;
      gap: 0.5rem;
      max-width: 56ch;
      font-size: 0.94rem;
      color: var(--text-secondary);
    }

    .chapter-detail__list li::marker {
      color: var(--amber);
    }

    .chapter-detail__tech {
      display: flex;
      flex-wrap: wrap;
      gap: 0.42rem;
      margin-top: 1.45rem;
    }

    .chapter-detail__links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem 1.5rem;
      margin-top: 1.5rem;
    }

    .inline-link {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding-bottom: 0.2rem;
      font-size: 0.92rem;
      font-weight: 500;
      color: var(--cyan);
      border-bottom: 1px solid rgba(103, 213, 240, 0.36);
      transition: color 0.22s var(--ease-out), border-color 0.22s var(--ease-out);
    }

    .inline-link:hover {
      color: var(--amber);
      border-bottom-color: var(--amber);
    }

    .journey__sky {
      min-height: 460px;
      pointer-events: none;
    }

    @media (max-width: 959px) {
      .journey {
      background: radial-gradient(
        ellipse 62% 52% at 24% 48%,
        rgba(201, 98, 64, 0.065),
        transparent 72%
      );
      border-top: 1px solid var(--line-subtle);
    }

    .journey__layout {
        grid-template-columns: 1fr;
      }

      .journey__sky {
        display: none;
      }
    }
  `,
})
export class JourneyComponent {
  private readonly scene = inject(SceneService);
  private readonly motion = inject(MotionService);

  protected readonly copy = SECTION_COPY.journey;
  protected readonly chapters = JOURNEY_CHAPTERS;
  protected readonly activeIndex = signal(0);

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
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      next = (index + 1) % this.chapters.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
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
