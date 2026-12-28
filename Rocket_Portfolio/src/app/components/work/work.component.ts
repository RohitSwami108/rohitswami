import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  effect,
  inject,
  signal,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS_DATA, SECTION_COPY } from '../../data/portfolio.data';
import { ProjectItem, SkillGroupId } from '../../models/portfolio.models';
import { MotionService } from '../../services/motion.service';
import { SceneService } from '../../services/scene.service';
import { CaseStudyComponent } from '../case-study/case-study.component';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-work',
  standalone: true,
  imports: [CaseStudyComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="work" class="section work" aria-labelledby="work-heading">
      <div class="container">
        <header class="section-header" data-reveal>
          <div>
            <span class="eyebrow">{{ copy.eyebrow }}</span>
            <h2 id="work-heading" class="section-title">{{ copy.title }}</h2>
            <p class="section-lead">{{ copy.lead }}</p>
          </div>
        </header>

        <!-- Open editorial project chapters revealed beside the shared WebGL particle trail -->
        <div class="destinations">
          @for (project of projects; track project.id; let idx = $index) {
            <article
              class="destination"
              [class.destination--alt]="idx % 2 === 1"
              [class.destination--active]="activeIdx() === idx"
              [attr.data-destination-idx]="idx"
              (mouseenter)="focusDestination(idx)"
            >
              <div class="destination__copy" data-reveal>
                <p class="destination__meta">
                  <span class="destination__dot" aria-hidden="true"></span>
                  <span>{{ project.company }}</span>
                  <span aria-hidden="true">·</span>
                  <span>{{ project.date }}</span>
                </p>

                <h3 class="destination__title">{{ project.title }}</h3>
                <p class="destination__subtitle">{{ project.subtitle }}</p>
                <p class="destination__desc">{{ project.shortDescription }}</p>

                <div class="destination__chips" aria-label="Key technologies">
                  @for (tech of project.technologies.slice(0, 4); track tech) {
                    <span class="chip">{{ tech }}</span>
                  }
                </div>

                <button
                  type="button"
                  class="destination__cta"
                  (focus)="focusDestination(idx)"
                  (click)="openProject(idx, $event)"
                  [attr.aria-label]="'Read case study for ' + project.title"
                >
                  <span>Open case study</span>
                  <span aria-hidden="true">↗</span>
                </button>
              </div>

              <div class="destination__space" aria-hidden="true"></div>
            </article>
          }
        </div>
      </div>

      @if (selectedProject(); as proj) {
        <app-case-study
          [project]="proj"
          [projectIndex]="selectedIdx()"
          (closed)="closeProject()"
          (projectSelected)="switchProject($event)"
          (domainSelected)="inspectSkillDomain($event)"
        />
      }
    </section>
  `,
  styles: `
    .work {
      border-top: 1px solid var(--line-subtle);
    }

    .destinations {
      display: flex;
      flex-direction: column;
    }

    .destination {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      gap: clamp(2rem, 5vw, 4rem);
      align-items: center;
      min-height: clamp(320px, 46vh, 460px);
      padding-block: clamp(3rem, 6vw, 4.75rem);
      border-bottom: 1px solid var(--line-subtle);
    }

    .destination:last-child {
      border-bottom: none;
    }

    .destination--alt .destination__copy {
      order: 2;
    }

    .destination--alt .destination__space {
      order: 1;
    }

    .destination__copy {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      max-width: 520px;
      text-shadow: 0 2px 20px rgba(7, 11, 20, 0.8);
    }

    .destination__meta {
      display: inline-flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.45rem;
      margin-bottom: 1rem;
      font-family: var(--font-mono);
      font-size: 0.74rem;
      color: var(--text-muted);
    }

    .destination__dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--text-muted);
      transition: background-color 0.25s var(--ease-out);
    }

    .destination--active .destination__dot {
      background: var(--amber);
    }

    .destination__title {
      font-size: clamp(1.9rem, 3.6vw, 3rem);
      font-weight: 500;
      letter-spacing: -0.032em;
      line-height: 1.08;
      color: var(--text-primary);
    }

    .destination__subtitle {
      margin-top: 0.5rem;
      font-family: var(--font-display);
      font-size: 1.06rem;
      color: var(--blue-soft);
    }

    .destination__desc {
      margin-top: 1.15rem;
      font-size: 0.98rem;
      line-height: 1.68;
      color: var(--text-secondary);
    }

    .destination__chips {
      display: flex;
      flex-wrap: wrap;
      gap: 0.42rem;
      margin-top: 1.35rem;
    }

    .destination__cta {
      margin-top: 1.75rem;
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding-bottom: 0.25rem;
      font-size: 0.92rem;
      font-weight: 500;
      color: var(--cyan);
      border-bottom: 1px solid rgba(103, 213, 240, 0.36);
      transition: color 0.22s var(--ease-out), border-color 0.22s var(--ease-out), gap 0.22s var(--ease-out);
    }

    .destination__cta:hover,
    .destination__cta:focus-visible {
      color: var(--amber);
      border-bottom-color: var(--amber);
      gap: 0.8rem;
    }

    .destination__space {
      min-height: 220px;
      pointer-events: none;
    }

    @media (max-width: 959px) {
      .destination,
      .destination--alt {
        grid-template-columns: 1fr;
        min-height: auto;
        padding-block: 2.5rem;
      }

      .destination--alt .destination__copy {
        order: 1;
      }

      .destination__space {
        display: none;
      }
    }
  `,
})
export class WorkComponent implements AfterViewInit, OnDestroy {
  private readonly motion = inject(MotionService);
  private readonly scene = inject(SceneService);
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);

  protected readonly copy = SECTION_COPY.work;
  protected readonly projects = PROJECTS_DATA;
  protected readonly selectedProject = signal<ProjectItem | null>(null);
  protected readonly selectedIdx = signal(0);
  protected readonly activeIdx = signal(0);
  private lastTriggerEl: HTMLElement | null = null;
  private localCtx: gsap.Context | null = null;

  constructor() {
    effect(() => {
      const requestedId = this.motion.requestedProjectId();
      if (!requestedId) return;
      const idx = this.projects.findIndex((p) => p.id === requestedId);
      if (idx >= 0) {
        this.activeIdx.set(idx);
        this.selectedIdx.set(idx);
        this.scene.setActiveProjectIndex(idx);
        this.selectedProject.set(this.projects[idx]);
      }
      this.motion.requestedProjectId.set(null);
    });
  }

  ngAfterViewInit(): void {
    this.localCtx = gsap.context(() => {
      this.hostRef.nativeElement
        .querySelectorAll<HTMLElement>('[data-destination-idx]')
        .forEach((el) => {
          const idx = Number(el.dataset['destinationIdx'] ?? 0);
          ScrollTrigger.create({
            trigger: el,
            start: 'top 56%',
            end: 'bottom 44%',
            onEnter: () => this.focusDestination(idx),
            onEnterBack: () => this.focusDestination(idx),
          });
        });
    }, this.hostRef.nativeElement);
  }

  ngOnDestroy(): void {
    this.localCtx?.revert();
    this.localCtx = null;
  }

  protected focusDestination(idx: number): void {
    this.activeIdx.set(idx);
    this.scene.setActiveProjectIndex(idx);
  }

  protected openProject(idx: number, event: Event): void {
    this.lastTriggerEl = event.currentTarget as HTMLElement | null;
    this.activeIdx.set(idx);
    this.selectedIdx.set(idx);
    this.scene.setActiveProjectIndex(idx);
    this.selectedProject.set(this.projects[idx]);
  }

  protected switchProject(idx: number): void {
    this.activeIdx.set(idx);
    this.selectedIdx.set(idx);
    this.scene.setActiveProjectIndex(idx);
    this.selectedProject.set(this.projects[idx]);
  }

  protected inspectSkillDomain(domain: Exclude<SkillGroupId, 'exploring'>): void {
    this.selectedProject.set(null);
    // Allow case-study overlay teardown (body overflow restore) before scrolling to Skills
    requestAnimationFrame(() => {
      this.motion.jumpToSkillDomain(domain);
    });
  }

  protected closeProject(): void {
    this.selectedProject.set(null);
    queueMicrotask(() => this.lastTriggerEl?.focus());
  }
}
