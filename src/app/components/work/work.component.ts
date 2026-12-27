import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  ViewChild,
  effect,
  inject,
  signal,
} from '@angular/core';
import { PROJECTS_DATA } from '../../data/portfolio.data';
import { ProjectItem, SkillGroupId } from '../../models/portfolio.models';
import { MotionService } from '../../services/motion.service';
import { ProjectVisualComponent } from '../project-visual/project-visual.component';

@Component({
  selector: 'app-work',
  standalone: true,
  imports: [ProjectVisualComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="work" class="section work" aria-labelledby="work-heading">
      <div class="container">
        <header class="section-header" data-reveal>
          <div>
            <span class="eyebrow">Organized Project Clusters</span>
            <h2 id="work-heading" class="section-title">Selected work</h2>
            <p class="section-lead">
              Commercial platforms across travel, service support, and multi-channel marketing.
              Select any project to review its context, contribution, systems, and engineering focus.
            </p>
          </div>
          <span class="section-meta">{{ projects.length }} SYSTEMS · CONNECTED TO SKILLS</span>
        </header>

        <div class="work-grid">
          @for (project of projects; track project.id; let idx = $index) {
            <article
              class="project-card tick-frame"
              [class.project-card--offset]="idx % 2 === 1"
              data-reveal
            >
              <button
                type="button"
                class="project-card__trigger"
                (click)="openProject(project, $event)"
                [attr.aria-label]="'Open case study for ' + project.title"
              >
                <div class="project-card__visual">
                  <app-project-visual [pattern]="project.pattern" />
                  <span class="project-card__code">{{ project.code }}</span>
                  @if (project.threadStage) {
                    <span class="project-card__stage">{{ project.threadStage }}</span>
                  }
                </div>

                <div class="project-card__body">
                  <div class="project-card__meta">
                    <span>{{ project.company }}</span>
                    <span class="meta-dot" aria-hidden="true">·</span>
                    <span>{{ project.date }}</span>
                  </div>

                  <h3 class="project-card__title">{{ project.title }}</h3>
                  <p class="project-card__subtitle">{{ project.subtitle }}</p>
                  <p class="project-card__desc">{{ project.shortDescription }}</p>

                  <div class="project-card__chips">
                    @for (tech of project.technologies.slice(0, 5); track tech) {
                      <span class="chip">{{ tech }}</span>
                    }
                    @if (project.technologies.length > 5) {
                      <span class="chip chip--more">+{{ project.technologies.length - 5 }}</span>
                    }
                  </div>

                  <div class="project-card__cta">
                    <span>Read case study</span>
                    <span class="arrow" aria-hidden="true">↗</span>
                  </div>
                </div>
              </button>
            </article>
          }
        </div>
      </div>

      <!-- Accessible Project Case Study Drawer -->
      @if (selectedProject(); as proj) {
        <div
          class="modal-backdrop"
          (click)="closeProject()"
          role="presentation"
        >
          <div
            #modalPanel
            class="modal tick-frame"
            role="dialog"
            aria-modal="true"
            [attr.aria-labelledby]="'modal-title-' + proj.id"
            tabindex="-1"
            (click)="$event.stopPropagation()"
          >
            <div class="modal__header">
              <div>
                <span class="eyebrow eyebrow--amber">{{ proj.code }} · {{ proj.coordinates }}</span>
                <h3 [attr.id]="'modal-title-' + proj.id" class="modal__title">
                  {{ proj.title }}
                </h3>
                <p class="modal__subtitle">{{ proj.subtitle }}</p>
              </div>
              <button
                type="button"
                class="modal__close"
                (click)="closeProject()"
                aria-label="Close project case study"
              >
                <span aria-hidden="true">✕</span>
              </button>
            </div>

            <div class="modal__visual">
              <app-project-visual [pattern]="proj.pattern" />
            </div>

            <div class="modal__facts">
              <div>
                <span class="mini-label">Organization</span>
                <span class="fact-val">{{ proj.company }}</span>
              </div>
              <div>
                <span class="mini-label">Role</span>
                <span class="fact-val">{{ proj.role }}</span>
              </div>
              <div>
                <span class="mini-label">Timeline</span>
                <span class="fact-val">{{ proj.date }}</span>
              </div>
            </div>

            @if (proj.caseStudy?.context) {
              <div class="modal__section">
                <h4 class="mini-label">Context</h4>
                <p class="modal__copy">{{ proj.caseStudy?.context }}</p>
              </div>
            }

            <div class="modal__section">
              <h4 class="mini-label">My contribution</h4>
              <ul class="modal__list">
                @for (item of proj.contributions; track item) {
                  <li>{{ item }}</li>
                }
              </ul>
            </div>

            <div class="modal__section">
              <h4 class="mini-label">Systems and technologies</h4>
              @if (proj.caseStudy?.architectureNote) {
                <p class="modal__copy modal__copy--sub">{{ proj.caseStudy?.architectureNote }}</p>
              }
              <div class="modal__chips">
                @for (tech of proj.technologies; track tech) {
                  <span class="chip">{{ tech }}</span>
                }
              </div>
            </div>

            @if (proj.caseStudy?.engineeringFocus) {
              <div class="modal__section">
                <h4 class="mini-label">Learning &amp; engineering focus</h4>
                <p class="modal__focus">{{ proj.caseStudy?.engineeringFocus }}</p>
              </div>
            }

            @if (proj.skillDomains?.length) {
              <div class="modal__section">
                <h4 class="mini-label">Connected skill domains</h4>
                <div class="domain-links">
                  @for (domain of proj.skillDomains; track domain) {
                    <button
                      type="button"
                      class="domain-chip"
                      (click)="inspectSkillDomain(domain)"
                    >
                      <span>{{ formatDomain(domain) }}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  }
                </div>
              </div>
            }

            @if (proj.links?.length) {
              <div class="modal__section">
                <h4 class="mini-label">Links</h4>
                <div class="modal__links">
                  @for (link of proj.links; track link.url) {
                    <a
                      [href]="link.url"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="btn-ghost"
                    >
                      <span>{{ link.label }}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  }
                </div>
              </div>
            }

            <div class="modal__footer">
              <button type="button" class="btn-ghost" (click)="closeProject()">
                Close view
              </button>
            </div>
          </div>
        </div>
      }
    </section>
  `,
  styles: `
    .work-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 2rem;
      align-items: start;
    }

    .project-card--offset {
      margin-top: clamp(0rem, 4vw, 3.25rem);
    }

    .project-card {
      background: var(--bg-panel);
      border: 1px solid var(--line-subtle);
      border-radius: var(--radius-xs);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      overflow: hidden;
      transition: transform 0.38s var(--ease-out), border-color 0.32s var(--ease-out), box-shadow 0.38s var(--ease-out);
    }

    .project-card:hover,
    .project-card:focus-within {
      transform: translateY(-4px);
      border-color: var(--line-strong);
      box-shadow: 0 22px 48px rgba(2, 6, 18, 0.55);
      --visual-scale: 1.035;
    }

    .project-card__trigger {
      display: flex;
      flex-direction: column;
      width: 100%;
      text-align: left;
    }

    .project-card__visual {
      position: relative;
      width: 100%;
    }

    .project-card__code,
    .project-card__stage {
      position: absolute;
      top: 0.75rem;
      padding: 0.22rem 0.52rem;
      font-family: var(--font-mono);
      font-size: 0.64rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      background: rgba(5, 10, 21, 0.8);
      border: 1px solid var(--line-medium);
      border-radius: var(--radius-xs);
    }

    .project-card__code {
      left: 0.85rem;
      color: var(--cyan);
    }

    .project-card__stage {
      right: 0.85rem;
      color: var(--amber);
      border-color: rgba(244, 162, 97, 0.34);
    }

    .project-card__body {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: clamp(1.35rem, 2.5vw, 1.85rem);
    }

    .project-card__meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.45rem;
      font-family: var(--font-mono);
      font-size: 0.68rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .meta-dot {
      color: var(--amber);
    }

    .project-card__title {
      font-size: clamp(1.35rem, 2.1vw, 1.7rem);
      font-weight: 500;
      letter-spacing: -0.02em;
      color: var(--text-primary);
    }

    .project-card__subtitle {
      font-size: 0.9rem;
      color: var(--blue-soft);
      margin-top: -0.35rem;
    }

    .project-card__desc {
      font-size: 0.94rem;
      line-height: 1.62;
      color: var(--text-secondary);
    }

    .project-card__chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin-top: 0.35rem;
    }

    .chip--more {
      color: var(--cyan);
      border-color: rgba(92, 225, 255, 0.28);
    }

    .project-card__cta {
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 0.8rem;
      padding-top: 0.95rem;
      border-top: 1px solid var(--line-subtle);
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--cyan);
    }

    .arrow {
      transition: transform 0.28s var(--ease-out);
    }

    .project-card:hover .arrow {
      transform: translate(3px, -3px);
    }

    /* Project Case Study Drawer */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: var(--z-modal);
      background: rgba(2, 6, 16, 0.84);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      display: flex;
      justify-content: flex-end;
      padding: clamp(0.75rem, 2vw, 1.5rem);
      overflow-y: auto;
    }

    .modal {
      width: min(100%, 660px);
      max-height: 100%;
      overflow-y: auto;
      padding: clamp(1.5rem, 3.2vw, 2.5rem);
      background: var(--bg-panel-solid);
      border: 1px solid var(--line-strong);
      border-radius: var(--radius-xs);
      display: flex;
      flex-direction: column;
      gap: 1.45rem;
      box-shadow: -20px 0 60px rgba(0, 0, 0, 0.6);
    }

    .modal__header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
    }

    .modal__header .eyebrow {
      margin-bottom: 0.5rem;
    }

    .modal__title {
      font-size: clamp(1.6rem, 3vw, 2.15rem);
    }

    .modal__subtitle {
      margin-top: 0.25rem;
      color: var(--blue-soft);
      font-size: 0.98rem;
    }

    .modal__close {
      flex-shrink: 0;
      width: 2.35rem;
      height: 2.35rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border: 1px solid var(--line-medium);
      border-radius: var(--radius-xs);
      color: var(--text-primary);
      transition: border-color 0.25s var(--ease-out), color 0.25s var(--ease-out);
    }

    .modal__close:hover {
      border-color: var(--amber);
      color: var(--amber);
    }

    .modal__visual {
      border: 1px solid var(--line-subtle);
      border-radius: var(--radius-xs);
      overflow: hidden;
    }

    .modal__facts {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1rem;
      padding: 1rem 1.15rem;
      background: rgba(120, 180, 255, 0.04);
      border: 1px solid var(--line-subtle);
      border-radius: var(--radius-xs);
    }

    .mini-label {
      display: block;
      font-family: var(--font-mono);
      font-size: 0.64rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--text-muted);
      margin-bottom: 0.35rem;
    }

    .fact-val {
      font-size: 0.88rem;
      color: var(--text-primary);
    }

    .modal__section {
      display: grid;
      gap: 0.5rem;
    }

    .modal__copy {
      font-size: 0.95rem;
      line-height: 1.68;
      color: var(--text-secondary);
    }

    .modal__copy--sub {
      font-size: 0.9rem;
      color: var(--text-muted);
      margin-bottom: 0.25rem;
    }

    .modal__list {
      margin: 0;
      padding-left: 1.15rem;
      display: grid;
      gap: 0.55rem;
      font-size: 0.93rem;
      color: var(--text-secondary);
    }

    .modal__list li::marker {
      color: var(--cyan);
    }

    .modal__chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.42rem;
    }

    .modal__focus {
      padding: 0.9rem 1.05rem;
      border-left: 2px solid var(--amber);
      background: rgba(244, 162, 97, 0.06);
      font-size: 0.92rem;
      color: var(--text-secondary);
      line-height: 1.6;
    }

    .domain-links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .domain-chip {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.4rem 0.78rem;
      font-family: var(--font-mono);
      font-size: 0.7rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--cyan);
      background: rgba(92, 225, 255, 0.06);
      border: 1px solid rgba(92, 225, 255, 0.28);
      border-radius: var(--radius-xs);
      transition: border-color 0.24s var(--ease-out), background-color 0.24s var(--ease-out);
    }

    .domain-chip:hover {
      border-color: var(--amber-border);
      background: rgba(244, 162, 97, 0.1);
      color: var(--amber);
    }

    .modal__links {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
    }

    .modal__footer {
      padding-top: 0.75rem;
      border-top: 1px solid var(--line-subtle);
      display: flex;
      justify-content: flex-end;
    }

    @media (max-width: 860px) {
      .work-grid {
        grid-template-columns: 1fr;
      }

      .project-card--offset {
        margin-top: 0;
      }
    }

    @media (max-width: 560px) {
      .modal__facts {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class WorkComponent {
  @ViewChild('modalPanel') private modalPanel?: ElementRef<HTMLDivElement>;
  private readonly motion = inject(MotionService);

  protected readonly projects = PROJECTS_DATA;
  protected readonly selectedProject = signal<ProjectItem | null>(null);
  private lastTriggerEl: HTMLElement | null = null;

  constructor() {
    // Allow Journey chapter chips to open the corresponding project case study
    effect(() => {
      const requestedId = this.motion.requestedProjectId();
      if (!requestedId) return;
      const match = this.projects.find((p) => p.id === requestedId);
      if (match) {
        this.selectedProject.set(match);
        document.body.style.overflow = 'hidden';
        queueMicrotask(() => this.modalPanel?.nativeElement.focus());
      }
      this.motion.requestedProjectId.set(null);
    });
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.selectedProject()) {
      this.closeProject();
    }
  }

  protected formatDomain(domain: Exclude<SkillGroupId, 'exploring'>): string {
    return domain.charAt(0).toUpperCase() + domain.slice(1);
  }

  protected inspectSkillDomain(domain: Exclude<SkillGroupId, 'exploring'>): void {
    this.selectedProject.set(null);
    document.body.style.overflow = '';
    this.motion.jumpToSkillDomain(domain);
  }

  protected openProject(project: ProjectItem, event: Event): void {
    this.lastTriggerEl = event.currentTarget as HTMLElement | null;
    this.selectedProject.set(project);
    document.body.style.overflow = 'hidden';

    queueMicrotask(() => {
      this.modalPanel?.nativeElement.focus();
    });
  }

  protected closeProject(): void {
    this.selectedProject.set(null);
    document.body.style.overflow = '';
    queueMicrotask(() => {
      this.lastTriggerEl?.focus();
    });
  }
}
