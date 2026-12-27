import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { JOURNEY_CHAPTERS, LEARNING_REFLECTION, PROJECTS_DATA } from '../../data/portfolio.data';
import { MotionService } from '../../services/motion.service';
import { SceneService } from '../../services/scene.service';

@Component({
  selector: 'app-journey',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="journey" class="section journey" aria-labelledby="journey-heading">
      <div class="container">
        <header class="section-header" data-reveal>
          <div>
            <span class="eyebrow eyebrow--amber">Learn → Build → Improve</span>
            <h2 id="journey-heading" class="section-title">Journey</h2>
            <p class="section-lead">
              A steady path from frontend campaign interfaces into structured Angular upgrades,
              enterprise integrations, and full-stack travel systems.
            </p>
          </div>
          <span class="section-meta">2020 — PRESENT · {{ chapters.length }} NODES</span>
        </header>

        <!-- Interactive constellation selector bar (keyboard & touch accessible) -->
        <div
          class="constellation"
          role="tablist"
          aria-label="Career chapters"
          data-reveal
        >
          <div class="constellation__track" aria-hidden="true">
            <div
              class="constellation__progress"
              [style.width.%]="progressPercent()"
            ></div>
          </div>

          @for (chapter of chapters; track chapter.id; let idx = $index) {
            <button
              type="button"
              role="tab"
              class="node"
              [class.node--active]="activeIndex() === idx"
              [attr.id]="'chapter-tab-' + chapter.id"
              [attr.aria-selected]="activeIndex() === idx"
              [attr.aria-controls]="'chapter-panel-' + chapter.id"
              [attr.tabindex]="activeIndex() === idx ? 0 : -1"
              (click)="selectChapter(idx)"
              (keydown)="onTabKeydown($event, idx)"
            >
              <span class="node__point" aria-hidden="true"></span>
              <span class="node__code">{{ chapter.code }} · {{ chapter.threadStage }}</span>
              <span class="node__company">{{ chapter.company }}</span>
              <span class="node__years">{{ chapter.startYear }} — {{ chapter.endYear }}</span>
            </button>
          }
        </div>

        <!-- Active chapter editorial detail card + Learning by building thread -->
        <div class="journey__grid">
          <article
            class="chapter-detail tick-frame"
            role="tabpanel"
            [attr.id]="'chapter-panel-' + activeChapter().id"
            [attr.aria-labelledby]="'chapter-tab-' + activeChapter().id"
            data-reveal
          >
            <div class="chapter-detail__top">
              <div>
                <span class="chapter-detail__phase">{{ activeChapter().phaseLabel }}</span>
                <h3 class="chapter-detail__company">{{ activeChapter().company }}</h3>
                <p class="chapter-detail__role">{{ activeChapter().role }}</p>
              </div>
              <div class="chapter-detail__meta">
                <span class="chapter-detail__period">{{ activeChapter().period }}</span>
                <span class="chapter-detail__coord">{{ activeChapter().threadNote }}</span>
              </div>
            </div>

            <div class="chapter-detail__rule" data-draw-line></div>

            <p class="chapter-detail__summary">{{ activeChapter().summary }}</p>

            <div class="chapter-detail__list-wrap">
              <h4 class="mini-label">Key work</h4>
              <ul class="chapter-detail__list">
                @for (item of activeChapter().focusAreas; track item) {
                  <li>{{ item }}</li>
                }
              </ul>
            </div>

            <div class="chapter-detail__chips" aria-label="Technologies used">
              @for (tech of activeChapter().technologies; track tech) {
                <span class="chip">{{ tech }}</span>
              }
            </div>

            @if (relatedProjects().length) {
              <div class="chapter-detail__projects">
                <span class="mini-label">Connected work</span>
                <div class="chapter-detail__project-links">
                  @for (proj of relatedProjects(); track proj.id) {
                    <button
                      type="button"
                      class="project-link-chip"
                      (click)="openRelatedProject(proj.id)"
                    >
                      <span class="project-link-chip__code">{{ proj.code }}</span>
                      <span>{{ proj.title }}</span>
                      <span aria-hidden="true">↗</span>
                    </button>
                  }
                </div>
              </div>
            }
          </article>

          <!-- Clean public "Learning by building" reflection panel -->
          <aside class="reflection tick-frame" aria-labelledby="reflection-heading" data-reveal>
            <span class="eyebrow">{{ reflection.eyebrow }}</span>

            <h3 id="reflection-heading" class="reflection__title">
              {{ reflection.heading }}
            </h3>

            <p class="reflection__body">{{ reflection.body }}</p>

            <ol class="thread-list" aria-label="Learn, build, improve cycle">
              @for (step of reflection.stages; track step.stage; let last = $last) {
                <li
                  class="thread-item"
                  [class.thread-item--active]="activeChapter().threadStage === step.stage"
                >
                  <div class="thread-item__rail" aria-hidden="true">
                    <span class="thread-item__dot"></span>
                    @if (!last) {
                      <span class="thread-item__line"></span>
                    }
                  </div>
                  <div class="thread-item__copy">
                    <span class="thread-item__label">{{ step.label }}</span>
                    <span class="thread-item__detail">{{ step.detail }}</span>
                  </div>
                </li>
              }
            </ol>
          </aside>
        </div>
      </div>
    </section>
  `,
  styles: `
    .constellation {
      position: relative;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1rem;
      margin-bottom: 2.25rem;
      padding-top: 1.5rem;
    }

    .constellation__track {
      position: absolute;
      top: 1.92rem;
      left: 6%;
      right: 6%;
      height: 1px;
      background: var(--line-medium);
      pointer-events: none;
    }

    .constellation__progress {
      height: 100%;
      background: linear-gradient(90deg, var(--cyan), var(--amber));
      transition: width 0.45s var(--ease-out);
    }

    .node {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.35rem;
      padding: 1.85rem 1.25rem 1.15rem;
      text-align: left;
      background: rgba(9, 16, 33, 0.56);
      border: 1px solid var(--line-subtle);
      border-radius: var(--radius-xs);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      transition: border-color 0.28s var(--ease-out), background-color 0.28s var(--ease-out), transform 0.28s var(--ease-out);
    }

    .node:hover {
      border-color: var(--line-strong);
      background: rgba(12, 22, 44, 0.72);
    }

    .node--active {
      border-color: var(--amber-border);
      background: rgba(17, 25, 48, 0.86);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.28);
    }

    .node__point {
      position: absolute;
      top: 0.14rem;
      left: 1.25rem;
      width: 11px;
      height: 11px;
      border-radius: 50%;
      background: var(--bg-deep);
      border: 2px solid var(--cyan);
      transition: border-color 0.28s var(--ease-out), background-color 0.28s var(--ease-out), box-shadow 0.28s var(--ease-out);
    }

    .node--active .node__point {
      border-color: var(--amber);
      background: var(--amber);
      box-shadow: 0 0 16px rgba(244, 162, 97, 0.7);
    }

    .node__code {
      font-family: var(--font-mono);
      font-size: 0.66rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--cyan);
    }

    .node--active .node__code {
      color: var(--amber);
    }

    .node__company {
      font-family: var(--font-display);
      font-size: clamp(1rem, 1.45vw, 1.22rem);
      font-weight: 500;
      color: var(--text-primary);
    }

    .node__years {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      color: var(--text-muted);
    }

    .journey__grid {
      display: grid;
      grid-template-columns: minmax(0, 1.5fr) minmax(270px, 0.82fr);
      gap: 1.75rem;
      align-items: start;
    }

    .chapter-detail {
      padding: clamp(1.5rem, 3vw, 2.5rem);
      background: var(--bg-panel);
      border: 1px solid var(--line-medium);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-radius: var(--radius-xs);
    }

    .chapter-detail__top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1.25rem;
      flex-wrap: wrap;
    }

    .chapter-detail__phase {
      display: block;
      font-family: var(--font-mono);
      font-size: 0.7rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--amber);
      margin-bottom: 0.45rem;
    }

    .chapter-detail__company {
      font-size: clamp(1.55rem, 2.8vw, 2.2rem);
      font-weight: 500;
    }

    .chapter-detail__role {
      margin-top: 0.25rem;
      color: var(--blue-soft);
      font-size: 1rem;
    }

    .chapter-detail__meta {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.3rem;
      font-family: var(--font-mono);
      text-align: right;
    }

    .chapter-detail__period {
      font-size: 0.76rem;
      color: var(--text-primary);
    }

    .chapter-detail__coord {
      font-size: 0.66rem;
      letter-spacing: 0.08em;
      color: var(--text-muted);
    }

    .chapter-detail__rule {
      height: 1px;
      margin-block: 1.5rem;
      background: linear-gradient(90deg, var(--amber-border), var(--line-subtle) 60%, transparent);
    }

    .chapter-detail__summary {
      color: var(--text-secondary);
      font-size: 1.02rem;
      line-height: 1.68;
      max-width: 65ch;
    }

    .chapter-detail__list-wrap {
      margin-top: 1.5rem;
    }

    .mini-label {
      display: block;
      font-family: var(--font-mono);
      font-size: 0.66rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--text-muted);
      margin-bottom: 0.7rem;
    }

    .chapter-detail__list {
      margin: 0;
      padding-left: 1.15rem;
      display: grid;
      gap: 0.55rem;
      color: var(--text-secondary);
      font-size: 0.94rem;
    }

    .chapter-detail__list li::marker {
      color: var(--cyan);
    }

    .chapter-detail__chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.45rem;
      margin-top: 1.75rem;
      padding-top: 1.25rem;
      border-top: 1px solid var(--line-subtle);
    }

    .chapter-detail__projects {
      margin-top: 1.35rem;
      padding-top: 1.15rem;
      border-top: 1px solid var(--line-subtle);
    }

    .chapter-detail__project-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.55rem;
    }

    .project-link-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.46rem 0.78rem;
      background: rgba(92, 225, 255, 0.06);
      border: 1px solid rgba(92, 225, 255, 0.28);
      border-radius: var(--radius-xs);
      font-size: 0.82rem;
      color: var(--text-primary);
      transition: border-color 0.24s var(--ease-out), background-color 0.24s var(--ease-out);
    }

    .project-link-chip:hover {
      border-color: var(--amber-border);
      background: rgba(244, 162, 97, 0.1);
    }

    .project-link-chip__code {
      font-family: var(--font-mono);
      font-size: 0.64rem;
      letter-spacing: 0.1em;
      color: var(--cyan);
    }

    /* Clean "Learning by building" panel */
    .reflection {
      padding: clamp(1.5rem, 2.8vw, 2.1rem);
      background: rgba(9, 16, 33, 0.74);
      border: 1px solid var(--line-medium);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-radius: var(--radius-xs);
    }

    .reflection .eyebrow {
      margin-bottom: 0.65rem;
    }

    .reflection__title {
      font-size: 1.45rem;
      font-weight: 500;
      margin-bottom: 0.9rem;
    }

    .reflection__body {
      color: var(--text-secondary);
      font-size: 0.95rem;
      line-height: 1.68;
    }

    .thread-list {
      list-style: none;
      margin: 1.65rem 0 0;
      padding: 1.35rem 0 0;
      border-top: 1px solid var(--line-subtle);
      display: grid;
      gap: 0;
    }

    .thread-item {
      display: grid;
      grid-template-columns: 18px minmax(0, 1fr);
      gap: 0.85rem;
      padding-bottom: 1rem;
      opacity: 0.72;
      transition: opacity 0.28s var(--ease-out);
    }

    .thread-item:last-child {
      padding-bottom: 0;
    }

    .thread-item--active {
      opacity: 1;
    }

    .thread-item__rail {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .thread-item__dot {
      width: 9px;
      height: 9px;
      margin-top: 0.28rem;
      border-radius: 50%;
      border: 1.5px solid var(--cyan);
      background: var(--bg-deep);
      flex-shrink: 0;
    }

    .thread-item--active .thread-item__dot {
      border-color: var(--amber);
      background: var(--amber);
      box-shadow: 0 0 12px rgba(244, 162, 97, 0.65);
    }

    .thread-item__line {
      flex: 1;
      width: 1px;
      min-height: 1.5rem;
      margin-top: 0.35rem;
      background: linear-gradient(180deg, rgba(92, 225, 255, 0.45), rgba(120, 180, 255, 0.16));
    }

    .thread-item__copy {
      display: grid;
      gap: 0.18rem;
    }

    .thread-item__label {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--cyan);
    }

    .thread-item--active .thread-item__label {
      color: var(--amber);
    }

    .thread-item__detail {
      font-size: 0.86rem;
      color: var(--text-secondary);
      line-height: 1.5;
    }

    @media (max-width: 960px) {
      .journey__grid {
        grid-template-columns: 1fr;
      }

      .chapter-detail__meta {
        align-items: flex-start;
        text-align: left;
      }
    }

    @media (max-width: 720px) {
      .constellation {
        grid-template-columns: 1fr;
        padding-top: 0;
      }

      .constellation__track {
        display: none;
      }

      .node {
        padding: 1rem 1rem 1rem 2.4rem;
      }

      .node__point {
        top: 1.22rem;
        left: 0.95rem;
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

  protected readonly progressPercent = computed(() => {
    if (this.chapters.length <= 1) return 100;
    return (this.activeIndex() / (this.chapters.length - 1)) * 100;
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
