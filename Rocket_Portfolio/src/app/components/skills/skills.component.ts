import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
} from '@angular/core';
import { PROJECTS_DATA, SECTION_COPY, SKILL_GROUPS } from '../../data/portfolio.data';
import { SkillGroup, SkillGroupId } from '../../models/portfolio.models';
import { MotionService, SkillDomainFilter } from '../../services/motion.service';
import { SceneService } from '../../services/scene.service';

@Component({
  selector: 'app-skills',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="skills" class="section skills" aria-labelledby="skills-heading">
      <div class="container">
        <header class="section-header" data-reveal>
          <div>
            <span class="eyebrow">{{ copy.eyebrow }}</span>
            <h2 id="skills-heading" class="section-title">{{ copy.title }}</h2>
            <p class="section-lead">{{ copy.lead }}</p>
          </div>
        </header>

        <!-- Clean accessible domain controls sitting directly over the open 3D orbital constellation -->
        <div class="orbit-controls" role="group" aria-label="Highlight skill domain" data-reveal>
          @for (ctrl of filterControls; track ctrl.id) {
            <button
              type="button"
              class="orbit-btn"
              [class.orbit-btn--active]="activeFilter() === ctrl.id"
              [attr.aria-pressed]="activeFilter() === ctrl.id"
              (click)="setFilter(ctrl.id)"
            >
              {{ ctrl.label }}
            </button>
          }
        </div>

        <!-- Open breathing room so the shared Three.js orbital skills constellation shines clearly -->
        <div class="orbit-sky" aria-hidden="true"></div>

        <!-- Readable semantic HTML summary positioned cleanly below the open orbital field -->
        <div class="orbit-details" aria-live="polite" data-reveal>
          @if (selectedGroup(); as active) {
            <div class="domain-focus">
              <div class="domain-focus__head">
                <div>
                  <h3 class="domain-focus__title">{{ active.title }}</h3>
                  <p class="domain-focus__sub">{{ active.subtitle }}</p>
                </div>
                <button type="button" class="reset-link" (click)="setFilter('all')">
                  Show all domains ↺
                </button>
              </div>

              <ul class="skill-list">
                @for (skill of active.skills; track skill) {
                  <li class="skill-item" [class.skill-item--hub]="skill === 'Angular'">
                    {{ skill }}
                  </li>
                }
              </ul>

              @if (linkedProjects().length) {
                <div class="linked-projects">
                  <span class="mini-label">Related projects</span>
                  <div class="linked-row">
                    @for (proj of linkedProjects(); track proj.id) {
                      <button
                        type="button"
                        class="project-jump"
                        (click)="openProject(proj.id)"
                      >
                        <span class="project-jump__dot" aria-hidden="true"></span>
                        <span>{{ proj.title }}</span>
                        <span aria-hidden="true">↗</span>
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="domain-grid">
              @for (group of coreGroups; track group.id) {
                <div class="domain-row">
                  <button
                    type="button"
                    class="domain-row__title"
                    (click)="setFilter(asDomain(group.id))"
                  >
                    <span>{{ group.title }}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                  <p class="domain-row__skills">{{ group.skills.join(' · ') }}</p>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    .skills {
      min-height: 82vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      border-top: 1px solid var(--line-subtle);
    }

    .orbit-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1.25rem;
      margin-bottom: 1.5rem;
    }

    .orbit-btn {
      padding: 0.45rem 0;
      font-size: 0.92rem;
      font-weight: 500;
      color: var(--text-muted);
      border-bottom: 1.5px solid transparent;
      transition: color 0.22s var(--ease-out), border-color 0.22s var(--ease-out);
    }

    .orbit-btn:hover {
      color: var(--text-primary);
    }

    .orbit-btn--active {
      color: var(--amber);
      border-bottom-color: var(--amber);
    }

    .orbit-sky {
      min-height: clamp(110px, 22vh, 210px);
      pointer-events: none;
    }

    .orbit-details {
      padding-top: 1.85rem;
      border-top: 1px solid var(--line-subtle);
      text-shadow: 0 2px 18px rgba(7, 11, 20, 0.8);
    }

    .domain-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1.5rem 3.5rem;
    }

    .domain-row {
      display: grid;
      gap: 0.4rem;
      padding-bottom: 1.15rem;
      border-bottom: 1px solid var(--line-subtle);
    }

    .domain-row__title {
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-display);
      font-size: 1.2rem;
      font-weight: 500;
      color: var(--text-primary);
      text-align: left;
      transition: color 0.22s var(--ease-out);
    }

    .domain-row__title:hover {
      color: var(--amber);
    }

    .domain-row__skills {
      font-size: 0.94rem;
      line-height: 1.62;
      color: var(--text-secondary);
    }

    .domain-focus {
      display: grid;
      gap: 1.35rem;
    }

    .domain-focus__head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .domain-focus__title {
      font-size: clamp(1.5rem, 2.6vw, 2rem);
      font-weight: 500;
      color: var(--text-primary);
    }

    .domain-focus__sub {
      margin-top: 0.3rem;
      font-size: 0.96rem;
      color: var(--text-secondary);
    }

    .reset-link {
      font-size: 0.86rem;
      color: var(--cyan);
      padding-bottom: 0.2rem;
      border-bottom: 1px solid rgba(103, 213, 240, 0.35);
    }

    .skill-list {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .skill-item {
      padding: 0.38rem 0.78rem;
      font-family: var(--font-mono);
      font-size: 0.76rem;
      color: var(--text-primary);
      background: rgba(142, 182, 240, 0.06);
      border: 1px solid var(--line-medium);
      border-radius: var(--radius-xs);
    }

    .skill-item--hub {
      border-color: var(--amber-border);
      color: var(--amber);
      background: rgba(226, 141, 87, 0.12);
    }

    .linked-projects {
      display: grid;
      gap: 0.65rem;
      padding-top: 0.85rem;
      border-top: 1px solid var(--line-subtle);
    }

    .mini-label {
      font-family: var(--font-mono);
      font-size: 0.66rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--text-muted);
    }

    .linked-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.65rem 1.4rem;
    }

    .project-jump {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.92rem;
      font-weight: 500;
      color: var(--text-primary);
      padding-bottom: 0.2rem;
      border-bottom: 1px solid var(--amber-border);
      transition: color 0.22s var(--ease-out);
    }

    .project-jump:hover {
      color: var(--amber);
    }

    .project-jump__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--amber);
    }

    @media (max-width: 820px) {
      .orbit-sky {
        min-height: 72px;
      }

      .domain-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class SkillsComponent {
  private readonly motion = inject(MotionService);
  private readonly scene = inject(SceneService);

  protected readonly copy = SECTION_COPY.skills;
  protected readonly coreGroups = SKILL_GROUPS.filter((g) => !g.isLearningGoal);

  protected readonly filterControls: { id: SkillDomainFilter; label: string }[] = [
    { id: 'all', label: 'All domains' },
    { id: 'frontend', label: 'Frontend' },
    { id: 'engineering', label: 'Engineering' },
    { id: 'backend', label: 'Backend' },
    { id: 'data', label: 'Data' },
  ];

  protected readonly activeFilter = this.motion.selectedSkillDomain;

  protected readonly selectedGroup = computed<SkillGroup | null>(() => {
    const f = this.activeFilter();
    if (f === 'all') return null;
    return this.coreGroups.find((g) => g.id === f) ?? null;
  });

  protected readonly linkedProjects = computed(() => {
    const f = this.activeFilter();
    if (f === 'all') return [];
    return PROJECTS_DATA.filter((p) => p.skillDomains?.includes(f));
  });

  constructor() {
    effect(() => {
      this.scene.setSkillDomain(this.activeFilter());
    });
  }

  protected asDomain(id: SkillGroupId): SkillDomainFilter {
    return id === 'exploring' ? 'all' : id;
  }

  protected setFilter(filter: SkillDomainFilter): void {
    const current = this.activeFilter();
    this.activeFilter.set(filter === current && filter !== 'all' ? 'all' : filter);
  }

  protected openProject(projectId: string): void {
    this.motion.openProjectById(projectId);
  }
}
