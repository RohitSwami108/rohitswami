import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { DRAFT_REFLECTION, JOURNEY_CHAPTERS } from '../../data/portfolio.data';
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
            <span class="eyebrow eyebrow--amber">Chapter Constellation</span>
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
              <span class="node__code">{{ chapter.code }}</span>
              <span class="node__company">{{ chapter.company }}</span>
              <span class="node__years">{{ chapter.startYear }} — {{ chapter.endYear }}</span>
            </button>
          }
        </div>

        <!-- Active chapter editorial detail card + full vertical timeline summary -->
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
                <span class="chapter-detail__coord">{{ activeChapter().coordinates }}</span>
              </div>
            </div>

            <div class="chapter-detail__rule" data-draw-line></div>

            <p class="chapter-detail__summary">{{ activeChapter().summary }}</p>

            <div class="chapter-detail__list-wrap">
              <h4 class="mini-label">CV-backed work</h4>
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
          </article>

          <!-- Compact editable reflection area (clearly marked as draft) -->
          <aside class="reflection tick-frame" aria-labelledby="reflection-heading" data-reveal>
            <div class="reflection__badge">
              <span class="reflection__dot" aria-hidden="true"></span>
              <span>{{ reflection.label }}</span>
            </div>

            <h3 id="reflection-heading" class="reflection__title">
              {{ reflection.heading }}
            </h3>

            <p class="reflection__body">{{ reflection.placeholderBody }}</p>

            <div class="reflection__prompts">
              <span class="mini-label">Suggested prompts</span>
              <ul>
                @for (prompt of reflection.prompts; track prompt) {
                  <li>{{ prompt }}</li>
                }
              </ul>
            </div>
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
      grid-template-columns: minmax(0, 1.5fr) minmax(260px, 0.8fr);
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
    }

    .chapter-detail__period {
      font-size: 0.76rem;
      color: var(--text-primary);
    }

    .chapter-detail__coord {
      font-size: 0.66rem;
      letter-spacing: 0.1em;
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

    /* Draft Reflection Panel */
    .reflection {
      padding: clamp(1.35rem, 2.5vw, 1.9rem);
      background: rgba(14, 19, 34, 0.72);
      border: 1px dashed rgba(244, 162, 97, 0.38);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      border-radius: var(--radius-xs);
    }

    .reflection__badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.28rem 0.62rem;
      background: var(--amber-soft);
      border: 1px solid rgba(244, 162, 97, 0.32);
      border-radius: var(--radius-xs);
      font-family: var(--font-mono);
      font-size: 0.64rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--amber);
      margin-bottom: 1.1rem;
    }

    .reflection__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--amber);
    }

    .reflection__title {
      font-size: 1.25rem;
      font-weight: 500;
      margin-bottom: 0.85rem;
    }

    .reflection__body {
      color: var(--text-secondary);
      font-size: 0.92rem;
      line-height: 1.65;
    }

    .reflection__prompts {
      margin-top: 1.35rem;
      padding-top: 1.1rem;
      border-top: 1px solid var(--line-subtle);
    }

    .reflection__prompts ul {
      margin: 0;
      padding-left: 1.1rem;
      display: grid;
      gap: 0.48rem;
      font-size: 0.85rem;
      color: var(--text-muted);
    }

    @media (max-width: 960px) {
      .journey__grid {
        grid-template-columns: 1fr;
      }

      .chapter-detail__meta {
        align-items: flex-start;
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

  protected readonly chapters = JOURNEY_CHAPTERS;
  protected readonly reflection = DRAFT_REFLECTION;
  protected readonly activeIndex = signal(JOURNEY_CHAPTERS.length - 1);

  protected readonly activeChapter = computed(() => this.chapters[this.activeIndex()]);
  protected readonly progressPercent = computed(() => {
    if (this.chapters.length <= 1) return 100;
    return (this.activeIndex() / (this.chapters.length - 1)) * 100;
  });

  protected selectChapter(index: number): void {
    this.activeIndex.set(index);
    this.scene.setActiveChapter(index);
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
