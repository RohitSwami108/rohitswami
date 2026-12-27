import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  QueryList,
  ViewChild,
  ViewChildren,
  effect,
  inject,
  signal,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS_DATA } from '../../data/portfolio.data';
import { ProjectItem, SkillGroupId } from '../../models/portfolio.models';
import { MotionService } from '../../services/motion.service';
import { SceneService } from '../../services/scene.service';
import { ProjectVisualComponent } from '../project-visual/project-visual.component';

gsap.registerPlugin(ScrollTrigger);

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
            <span class="eyebrow">Project Artifacts</span>
            <h2 id="work-heading" class="section-title">Selected systems</h2>
            <p class="section-lead">
              Enterprise travel platforms, sales and service support tools, and multi-channel
              campaign software—represented through procedural 3D metaphors alongside verified
              engineering details.
            </p>
          </div>
          <span class="section-meta">0{{ projects.length }} PLATFORMS · INTERACTIVE</span>
        </header>

        <div class="artifact-list">
          @for (project of projects; track project.id; let idx = $index) {
            <article
              class="artifact-row"
              [class.artifact-row--reversed]="idx % 2 === 1"
              [class.artifact-row--active]="hoveredId() === project.id"
              (mouseenter)="setHover(project.id, true)"
              (mouseleave)="setHover(project.id, false)"
            >
              <!-- Copy column -->
              <div class="artifact-copy" [attr.data-artifact-copy]="project.id">
                <div class="artifact-index">
                  <span class="artifact-num">{{ formatIndex(idx) }}</span>
                  <span class="artifact-index__line" aria-hidden="true"></span>
                  <span class="artifact-meta">
                    {{ project.company }} · {{ project.date }}
                  </span>
                </div>

                <h3 class="artifact-title">{{ project.title }}</h3>
                <p class="artifact-subtitle">{{ project.subtitle }}</p>
                <p class="artifact-desc">{{ project.shortDescription }}</p>

                <div class="artifact-chips" aria-label="Core technologies">
                  @for (tech of project.technologies.slice(0, 3); track tech) {
                    <span class="chip">{{ tech }}</span>
                  }
                  @if (project.technologies.length > 3) {
                    <span class="artifact-more">
                      +{{ project.technologies.length - 3 }} in case study
                    </span>
                  }
                </div>

                <div class="artifact-actions">
                  <button
                    type="button"
                    class="artifact-cta"
                    (click)="openProject(project, $event)"
                    (focus)="setHover(project.id, true)"
                    (blur)="setHover(project.id, false)"
                    [attr.aria-label]="'Read case study for ' + project.title"
                  >
                    <span>Read case study</span>
                    <span class="artifact-cta__arrow" aria-hidden="true">↗</span>
                  </button>
                </div>
              </div>

              <!-- Open, borderless WebGL scissor-rendered 3D Artifact stage -->
              <div
                class="artifact-stage"
                [attr.data-project-id]="project.id"
                [attr.data-pattern]="project.pattern"
                (click)="openProject(project, $event)"
                role="presentation"
                #artifactStage
              >
                @if (!scene.webglSupported()) {
                  <div class="stage-fallback" [attr.data-fallback]="project.pattern" aria-hidden="true">
                    <div class="fb-ring fb-ring--outer"></div>
                    <div class="fb-ring fb-ring--inner"></div>
                    <div class="fb-core"></div>
                  </div>
                }

                <span class="stage-coord" aria-hidden="true">{{ project.coordinates }}</span>
                <span class="stage-reticle stage-reticle--tl" aria-hidden="true"></span>
                <span class="stage-reticle stage-reticle--br" aria-hidden="true"></span>
              </div>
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
    .artifact-list {
      display: flex;
      flex-direction: column;
    }

    .artifact-row {
      position: relative;
      display: grid;
      grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
      gap: clamp(2rem, 5vw, 4.5rem);
      align-items: center;
      padding-block: clamp(3.5rem, 7.5vw, 6.25rem);
      border-bottom: 1px solid var(--line-subtle);
    }

    .artifact-row:first-child {
      padding-top: clamp(1rem, 2.5vw, 2rem);
    }

    .artifact-row:last-child {
      border-bottom: none;
      padding-bottom: clamp(1rem, 3vw, 2.5rem);
    }

    .artifact-row--reversed {
      grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
    }

    .artifact-row--reversed .artifact-copy {
      order: 2;
    }

    .artifact-row--reversed .artifact-stage {
      order: 1;
    }

    /* Editorial Copy Column */
    .artifact-copy {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      position: relative;
      z-index: 2;
    }

    .artifact-index {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.35rem;
      font-family: var(--font-mono);
      font-size: 0.7rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      flex-wrap: wrap;
    }

    .artifact-num {
      color: var(--amber);
      font-weight: 500;
    }

    .artifact-index__line {
      width: 2rem;
      height: 1px;
      background: linear-gradient(90deg, var(--amber), var(--line-medium));
      opacity: 0.65;
    }

    .artifact-meta {
      color: var(--text-muted);
    }

    .artifact-title {
      font-size: clamp(2rem, 3.8vw, 3.15rem);
      font-weight: 500;
      letter-spacing: -0.032em;
      line-height: 1.06;
      color: var(--text-primary);
      transition: color 0.3s var(--ease-out);
    }

    .artifact-row--active .artifact-title {
      color: #ffffff;
    }

    .artifact-subtitle {
      margin-top: 0.65rem;
      font-family: var(--font-display);
      font-size: clamp(1rem, 1.35vw, 1.15rem);
      color: var(--blue-soft);
      font-weight: 400;
    }

    .artifact-desc {
      margin-top: 1.3rem;
      max-width: 48ch;
      font-size: 0.98rem;
      line-height: 1.68;
      color: var(--text-secondary);
    }

    .artifact-chips {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem 0.55rem;
      margin-top: 1.55rem;
    }

    .artifact-more {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      letter-spacing: 0.06em;
      color: var(--text-muted);
      padding-left: 0.2rem;
    }

    .artifact-actions {
      margin-top: 2rem;
    }

    .artifact-cta {
      display: inline-flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.72rem 0;
      font-family: var(--font-mono);
      font-size: 0.76rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--cyan);
      border-bottom: 1px solid rgba(92, 225, 255, 0.38);
      transition: color 0.28s var(--ease-out), border-color 0.28s var(--ease-out), gap 0.28s var(--ease-out);
    }

    .artifact-cta:hover,
    .artifact-cta:focus-visible {
      color: var(--amber);
      border-bottom-color: var(--amber);
      gap: 1.05rem;
    }

    .artifact-cta__arrow {
      transition: transform 0.28s var(--ease-out);
    }

    .artifact-cta:hover .artifact-cta__arrow,
    .artifact-cta:focus-visible .artifact-cta__arrow {
      transform: translate(2px, -2px);
    }

    /* Open, borderless 3D Artifact Stage (transparent so shared WebGL canvas shines through) */
    .artifact-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 11;
      min-height: 290px;
      cursor: pointer;
      background:
        radial-gradient(ellipse 68% 64% at 50% 50%, rgba(28, 86, 178, 0.14), transparent 72%);
      transition: background 0.45s var(--ease-out);
    }

    .artifact-row--active .artifact-stage {
      background:
        radial-gradient(ellipse 72% 68% at 50% 50%, rgba(56, 146, 224, 0.2), rgba(244, 162, 97, 0.04) 48%, transparent 74%);
    }

    .stage-coord {
      position: absolute;
      bottom: 0.65rem;
      right: 0.8rem;
      font-family: var(--font-mono);
      font-size: 0.62rem;
      letter-spacing: 0.14em;
      color: rgba(138, 162, 198, 0.56);
      pointer-events: none;
    }

    .artifact-row--reversed .stage-coord {
      right: auto;
      left: 0.8rem;
    }

    .stage-reticle {
      position: absolute;
      width: 14px;
      height: 14px;
      border-color: rgba(92, 225, 255, 0.28);
      border-style: solid;
      pointer-events: none;
      transition: border-color 0.35s var(--ease-out), width 0.35s var(--ease-out), height 0.35s var(--ease-out);
    }

    .stage-reticle--tl {
      top: 0.35rem;
      left: 0.35rem;
      border-width: 1px 0 0 1px;
    }

    .stage-reticle--br {
      bottom: 0.35rem;
      right: 0.35rem;
      border-width: 0 1px 1px 0;
    }

    .artifact-row--active .stage-reticle {
      border-color: rgba(244, 162, 97, 0.58);
      width: 20px;
      height: 20px;
    }

    /* CSS Fallback when WebGL is unavailable */
    .stage-fallback {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      pointer-events: none;
    }

    .fb-ring {
      position: absolute;
      border-radius: 50%;
      border: 1px solid rgba(92, 225, 255, 0.3);
    }

    .fb-ring--outer {
      width: 58%;
      aspect-ratio: 1;
      border-style: dashed;
    }

    .fb-ring--inner {
      width: 36%;
      aspect-ratio: 1;
      border-color: rgba(244, 162, 97, 0.42);
    }

    .fb-core {
      width: 20%;
      aspect-ratio: 1;
      border-radius: 50%;
      background: radial-gradient(circle at 35% 35%, rgba(92, 225, 255, 0.65), rgba(20, 62, 138, 0.25) 68%, transparent);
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
      opacity: 0.92;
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

    @media (max-width: 900px) {
      .artifact-row,
      .artifact-row--reversed {
        grid-template-columns: 1fr;
        gap: 1.75rem;
      }

      .artifact-stage,
      .artifact-row--reversed .artifact-stage {
        order: 1;
        min-height: 240px;
        aspect-ratio: 16 / 11;
      }

      .artifact-copy,
      .artifact-row--reversed .artifact-copy {
        order: 2;
      }

      .artifact-row--reversed .stage-coord {
        left: auto;
        right: 0.8rem;
      }
    }

    @media (max-width: 560px) {
      .modal__facts {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class WorkComponent implements AfterViewInit, OnDestroy {
  @ViewChild('modalPanel') private modalPanel?: ElementRef<HTMLDivElement>;
  @ViewChildren('artifactStage') private artifactStages!: QueryList<ElementRef<HTMLElement>>;

  private readonly motion = inject(MotionService);
  protected readonly scene = inject(SceneService);
  private readonly hostRef = inject(ElementRef<HTMLElement>);

  protected readonly projects = PROJECTS_DATA;
  protected readonly selectedProject = signal<ProjectItem | null>(null);
  protected readonly hoveredId = signal<string | null>(null);
  private lastTriggerEl: HTMLElement | null = null;
  private localCtx: gsap.Context | null = null;

  constructor() {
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

  ngAfterViewInit(): void {
    // Register every project art area with the single shared WebGL renderer
    this.artifactStages.forEach((ref) => {
      const el = ref.nativeElement;
      const id = el.dataset['projectId'];
      const project = this.projects.find((p) => p.id === id);
      if (id && project) {
        this.scene.registerProjectArtifact(id, el, project.pattern);
      }
    });

    // Choreograph viewport focus/reveal per project with GSAP ScrollTrigger
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.localCtx = gsap.context(() => {
      this.projects.forEach((project) => {
        const stageEl = this.hostRef.nativeElement.querySelector(
          `[data-project-id="${project.id}"]`
        ) as HTMLElement | null;
        const copyEl = this.hostRef.nativeElement.querySelector(
          `[data-artifact-copy="${project.id}"]`
        ) as HTMLElement | null;

        if (prefersReduced) {
          this.scene.setProjectArtifactReveal(project.id, 1);
          if (copyEl) gsap.set(copyEl, { opacity: 1, y: 0 });
          return;
        }

        if (stageEl) {
          ScrollTrigger.create({
            trigger: stageEl,
            start: 'top 86%',
            end: 'bottom 14%',
            onEnter: () => this.scene.setProjectArtifactReveal(project.id, 1),
            onEnterBack: () => this.scene.setProjectArtifactReveal(project.id, 1),
            onLeave: () => this.scene.setProjectArtifactReveal(project.id, 0.35),
            onLeaveBack: () => this.scene.setProjectArtifactReveal(project.id, 0.35),
          });
        }

        if (copyEl) {
          gsap.fromTo(
            copyEl,
            { y: 26, opacity: 0.001 },
            {
              y: 0,
              opacity: 1,
              duration: 0.82,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: copyEl,
                start: 'top 86%',
                once: true,
              },
            }
          );
        }
      });
    }, this.hostRef.nativeElement);
  }

  ngOnDestroy(): void {
    this.localCtx?.revert();
    this.localCtx = null;
    this.projects.forEach((p) => this.scene.unregisterProjectArtifact(p.id));
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.selectedProject()) {
      this.closeProject();
    }
  }

  protected formatIndex(idx: number): string {
    const n = String(idx + 1).padStart(2, '0');
    const total = String(this.projects.length).padStart(2, '0');
    return `${n} / ${total}`;
  }

  protected formatDomain(domain: Exclude<SkillGroupId, 'exploring'>): string {
    return domain.charAt(0).toUpperCase() + domain.slice(1);
  }

  protected setHover(id: string, hovered: boolean): void {
    this.hoveredId.set(hovered ? id : this.hoveredId() === id ? null : this.hoveredId());
    this.scene.setProjectArtifactHover(id, hovered);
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
