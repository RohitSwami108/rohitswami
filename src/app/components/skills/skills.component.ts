import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  effect,
  inject,
} from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROJECTS_DATA, SKILL_GROUPS } from '../../data/portfolio.data';
import { SkillGroup, SkillGroupId } from '../../models/portfolio.models';
import { MotionService, SkillDomainFilter } from '../../services/motion.service';
import { SceneService } from '../../services/scene.service';

gsap.registerPlugin(ScrollTrigger);

@Component({
  selector: 'app-skills',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="skills" class="section skills" aria-labelledby="skills-heading">
      <div class="container">
        <header class="section-header" data-reveal>
          <div>
            <span class="eyebrow">Capability Field</span>
            <h2 id="skills-heading" class="section-title">Skills &amp; learning</h2>
            <p class="section-lead">
              A spatial view of how frontend craft connects through APIs and engineering habits
              into backend services and data—anchored around Angular and continuing into what I
              am studying next.
            </p>
          </div>
          <span class="section-meta">04 CORE DOMAINS · INTERACTIVE 3D FIELD</span>
        </header>

        <!-- Domain selection controls + reset -->
        <div
          class="field-toolbar"
          role="group"
          aria-label="Select capability domain"
          data-reveal
        >
          <div class="field-controls">
            @for (ctrl of filterControls; track ctrl.id) {
              <button
                type="button"
                class="field-btn"
                [class.field-btn--active]="activeFilter() === ctrl.id"
                [attr.aria-pressed]="activeFilter() === ctrl.id"
                (click)="setFilter(ctrl.id)"
              >
                {{ ctrl.label }}
              </button>
            }
          </div>

          <div class="field-legend" aria-hidden="true">
            <span class="legend-item">
              <span class="legend-dot legend-dot--amber"></span>
              Angular / Project markers
            </span>
            <span class="legend-item">
              <span class="legend-dot legend-dot--cyan"></span>
              Connected nodes
            </span>
          </div>
        </div>

        <!-- Integrated 3D Capability Field Viewport (shared single renderer) -->
        <div class="capability-wrap">
          <div
            #fieldStage
            class="capability-stage"
            [attr.data-domain]="activeFilter()"
          >
            @if (!scene.webglSupported()) {
              <!-- Crisp accessible SVG fallback when WebGL is unavailable -->
              <svg
                viewBox="0 0 960 320"
                preserveAspectRatio="xMidYMid meet"
                class="capability-fallback"
                aria-hidden="true"
              >
                <line x1="160" y1="160" x2="390" y2="120" class="fb-edge" />
                <line x1="160" y1="160" x2="390" y2="210" class="fb-edge" />
                <line x1="390" y1="120" x2="600" y2="160" class="fb-edge" />
                <line x1="390" y1="210" x2="600" y2="160" class="fb-edge" />
                <line x1="600" y1="160" x2="820" y2="160" class="fb-edge" />
                <circle cx="160" cy="160" r="24" class="fb-hub" />
                <circle cx="390" cy="120" r="10" class="fb-node" />
                <circle cx="390" cy="210" r="10" class="fb-node" />
                <circle cx="600" cy="160" r="16" class="fb-node" />
                <circle cx="820" cy="160" r="14" class="fb-node" />
              </svg>
            }

            <!-- Interactive HTML cluster anchors floating cleanly ABOVE the WebGL canvas -->
            <div class="stage-anchors">
              <button
                type="button"
                class="anchor anchor--frontend"
                [class.anchor--active]="activeFilter() === 'frontend'"
                (click)="setFilter('frontend')"
                (focus)="setFilter('frontend')"
              >
                <span class="anchor__code">01</span>
                <span class="anchor__label">Frontend</span>
                <span class="anchor__sub">Angular hub</span>
              </button>

              <button
                type="button"
                class="anchor anchor--engineering"
                [class.anchor--active]="activeFilter() === 'engineering'"
                (click)="setFilter('engineering')"
                (focus)="setFilter('engineering')"
              >
                <span class="anchor__code">02</span>
                <span class="anchor__label">Engineering</span>
                <span class="anchor__sub">UI &amp; perf bridge</span>
              </button>

              <button
                type="button"
                class="anchor anchor--backend"
                [class.anchor--active]="activeFilter() === 'backend'"
                (click)="setFilter('backend')"
                (focus)="setFilter('backend')"
              >
                <span class="anchor__code">03</span>
                <span class="anchor__label">Backend</span>
                <span class="anchor__sub">APIs &amp; auth</span>
              </button>

              <button
                type="button"
                class="anchor anchor--data"
                [class.anchor--active]="activeFilter() === 'data'"
                (click)="setFilter('data')"
                (focus)="setFilter('data')"
              >
                <span class="anchor__code">04</span>
                <span class="anchor__label">Data</span>
                <span class="anchor__sub">SQL &amp; EF Core</span>
              </button>
            </div>
          </div>

          <!-- Single unified accessible HTML detail area (replaces 4 generic cards) -->
          <div class="capability-detail" aria-live="polite" data-reveal>
            @if (selectedGroup(); as active) {
              <div class="detail-single">
                <div class="detail-single__head">
                  <div>
                    <span class="detail-code">{{ active.code }} · Active Focus</span>
                    <h3 class="detail-title">{{ active.title }}</h3>
                    <p class="detail-subtitle">{{ active.subtitle }}</p>
                  </div>
                  <button
                    type="button"
                    class="detail-reset"
                    (click)="setFilter('all')"
                  >
                    All systems ↺
                  </button>
                </div>

                <ul class="detail-skills">
                  @for (skill of active.skills; track skill) {
                    <li
                      class="detail-skill"
                      [class.detail-skill--angular]="skill === 'Angular'"
                    >
                      {{ skill }}
                    </li>
                  }
                </ul>

                @if (linkedProjects().length) {
                  <div class="detail-projects">
                    <span class="mini-label">Projects using {{ active.title }}</span>
                    <div class="detail-project-row">
                      @for (proj of linkedProjects(); track proj.id) {
                        <button
                          type="button"
                          class="proj-marker"
                          (click)="openProject(proj.id)"
                        >
                          <span class="proj-marker__dot" aria-hidden="true"></span>
                          <span>{{ proj.title }}</span>
                          <span aria-hidden="true">↗</span>
                        </button>
                      }
                    </div>
                  </div>
                }
              </div>
            } @else {
              <div class="detail-overview">
                @for (group of coreGroups; track group.id) {
                  <div class="overview-row">
                    <button
                      type="button"
                      class="overview-row__head"
                      (click)="setFilter(asDomain(group.id))"
                    >
                      <span class="overview-row__code">{{ group.code }}</span>
                      <span class="overview-row__title">{{ group.title }}</span>
                      <span class="overview-row__arrow" aria-hidden="true">→</span>
                    </button>
                    <p class="overview-row__skills">
                      {{ group.skills.join(' · ') }}
                    </p>
                  </div>
                }
              </div>
            }
          </div>
        </div>

        <!-- Seamless vertical thread connecting current Capabilities -> Next Horizon -->
        <div class="horizon-bridge" aria-hidden="true">
          <span class="horizon-bridge__line"></span>
          <span class="horizon-bridge__dot"></span>
        </div>

        <!-- NEXT HORIZON: Rising continuation of the capability network -->
        @if (exploringGroup(); as next) {
          <div id="next-horizon" class="horizon" aria-labelledby="horizon-heading">
            <div class="horizon__head" data-reveal>
              <div>
                <span class="eyebrow eyebrow--amber">Next Horizon · Active Learning</span>
                <h3 id="horizon-heading" class="horizon__title">
                  Where the system grows next
                </h3>
                <p class="horizon__copy">
                  Topics I am actively studying to broaden my engineering range—framed as
                  deliberate learning goals rather than completed expertise.
                </p>
              </div>
              <span class="horizon__meta">0{{ next.skills.length }} WAYPOINTS · IN PROGRESS</span>
            </div>

            <div class="horizon__field">
              <!-- Decorative rising horizon arc behind HTML waypoint text -->
              <svg
                viewBox="0 0 1000 180"
                preserveAspectRatio="none"
                class="horizon__arc"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="horizonStroke" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stop-color="rgba(92,225,255,0.22)" />
                    <stop offset="55%" stop-color="rgba(244,162,97,0.48)" />
                    <stop offset="100%" stop-color="rgba(244,162,97,0.82)" />
                  </linearGradient>
                </defs>
                <path
                  d="M 0 165 Q 340 120, 620 72 T 1000 16"
                  fill="none"
                  stroke="url(#horizonStroke)"
                  stroke-width="1.5"
                />
                <path
                  d="M 0 176 Q 360 144, 650 108 T 1000 66"
                  fill="none"
                  stroke="rgba(120,180,255,0.12)"
                  stroke-dasharray="4 6"
                />
              </svg>

              <ol class="waypoints">
                @for (item of next.skills; track item; let idx = $index) {
                  <li
                    class="waypoint"
                    [style.--step]="idx"
                    data-waypoint
                  >
                    <span class="waypoint__dot" aria-hidden="true"></span>
                    <div class="waypoint__text">
                      <span class="waypoint__code">H.{{ formatStep(idx) }}</span>
                      <span class="waypoint__name">{{ item }}</span>
                    </div>
                  </li>
                }
              </ol>
            </div>
          </div>
        }
      </div>
    </section>
  `,
  styles: `
    .skills {
      position: relative;
    }

    .field-toolbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem 1.5rem;
      margin-bottom: 1.5rem;
    }

    .field-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .field-btn {
      padding: 0.48rem 0.98rem;
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
      border-bottom: 1px solid var(--line-subtle);
      background: transparent;
      transition: color 0.22s var(--ease-out), border-color 0.22s var(--ease-out);
    }

    .field-btn:hover {
      color: var(--text-primary);
      border-bottom-color: var(--line-strong);
    }

    .field-btn--active {
      color: var(--cyan);
      border-bottom-color: var(--cyan);
    }

    .field-legend {
      display: flex;
      flex-wrap: wrap;
      gap: 1.15rem;
      font-family: var(--font-mono);
      font-size: 0.66rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .legend-item {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
    }

    .legend-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
    }

    .legend-dot--amber {
      background: var(--amber);
      box-shadow: 0 0 8px rgba(244, 162, 97, 0.7);
    }

    .legend-dot--cyan {
      background: var(--cyan);
      box-shadow: 0 0 8px rgba(92, 225, 255, 0.6);
    }

    /* Integrated open 3D Capability Field container */
    .capability-wrap {
      display: grid;
      gap: 0;
    }

    .capability-stage {
      position: relative;
      width: 100%;
      aspect-ratio: 16 / 7;
      min-height: 280px;
      max-height: 460px;
      background:
        radial-gradient(ellipse 68% 72% at 32% 50%, rgba(28, 86, 178, 0.14), transparent 68%),
        radial-gradient(ellipse 52% 60% at 72% 50%, rgba(56, 146, 224, 0.1), transparent 72%);
      border-top: 1px solid var(--line-subtle);
      border-bottom: 1px solid var(--line-subtle);
      overflow: hidden;
    }

    .capability-fallback {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .fb-edge {
      stroke: rgba(92, 225, 255, 0.28);
      stroke-width: 1.4;
    }

    .fb-hub {
      fill: rgba(244, 162, 97, 0.14);
      stroke: var(--amber);
      stroke-width: 1.8;
    }

    .fb-node {
      fill: rgba(92, 225, 255, 0.16);
      stroke: var(--cyan);
      stroke-width: 1.4;
    }

    /* Interactive HTML anchors layered strictly above the WebGL canvas */
    .stage-anchors {
      position: absolute;
      inset: 0;
      z-index: 2;
      pointer-events: none;
    }

    .anchor {
      position: absolute;
      pointer-events: auto;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.1rem;
      padding: 0.4rem 0.65rem;
      text-align: left;
      background: rgba(5, 10, 21, 0.64);
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
      border: 1px solid var(--line-subtle);
      border-radius: var(--radius-xs);
      transition: border-color 0.25s var(--ease-out), background-color 0.25s var(--ease-out);
    }

    .anchor:hover,
    .anchor:focus-visible,
    .anchor--active {
      border-color: var(--amber-border);
      background: rgba(11, 19, 38, 0.88);
    }

    .anchor__code {
      font-family: var(--font-mono);
      font-size: 0.58rem;
      letter-spacing: 0.14em;
      color: var(--cyan);
    }

    .anchor--active .anchor__code {
      color: var(--amber);
    }

    .anchor__label {
      font-family: var(--font-display);
      font-size: 0.88rem;
      font-weight: 500;
      color: var(--text-primary);
    }

    .anchor__sub {
      font-family: var(--font-mono);
      font-size: 0.6rem;
      color: var(--text-muted);
    }

    .anchor--frontend { left: 4%; top: 14%; }
    .anchor--engineering { left: 31%; bottom: 10%; }
    .anchor--backend { left: 56%; top: 12%; }
    .anchor--data { right: 4%; bottom: 12%; }

    /* Single unified readable HTML detail area */
    .capability-detail {
      position: relative;
      z-index: 2;
      padding: clamp(1.4rem, 2.8vw, 2.1rem) 0;
      border-bottom: 1px solid var(--line-subtle);
      background: linear-gradient(180deg, rgba(6, 12, 26, 0.52), rgba(4, 8, 18, 0.24));
    }

    .detail-overview {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1.35rem 3rem;
    }

    .overview-row {
      display: grid;
      gap: 0.4rem;
      padding-bottom: 1.1rem;
      border-bottom: 1px solid var(--line-subtle);
    }

    .overview-row__head {
      display: inline-flex;
      align-items: baseline;
      gap: 0.65rem;
      text-align: left;
      transition: color 0.22s var(--ease-out);
    }

    .overview-row__head:hover {
      color: var(--cyan);
    }

    .overview-row__code {
      font-family: var(--font-mono);
      font-size: 0.66rem;
      letter-spacing: 0.14em;
      color: var(--cyan);
    }

    .overview-row__title {
      font-family: var(--font-display);
      font-size: 1.18rem;
      font-weight: 500;
      color: var(--text-primary);
    }

    .overview-row__arrow {
      margin-left: auto;
      font-family: var(--font-mono);
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .overview-row__skills {
      font-size: 0.9rem;
      line-height: 1.58;
      color: var(--text-secondary);
    }

    /* Filtered single domain detail */
    .detail-single {
      display: grid;
      gap: 1.3rem;
    }

    .detail-single__head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .detail-code {
      display: block;
      font-family: var(--font-mono);
      font-size: 0.66rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--amber);
      margin-bottom: 0.35rem;
    }

    .detail-title {
      font-size: clamp(1.5rem, 2.6vw, 2rem);
      font-weight: 500;
    }

    .detail-subtitle {
      margin-top: 0.25rem;
      font-size: 0.94rem;
      color: var(--text-secondary);
    }

    .detail-reset {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--cyan);
      padding-bottom: 0.25rem;
      border-bottom: 1px solid rgba(92, 225, 255, 0.36);
    }

    .detail-reset:hover {
      color: var(--amber);
      border-bottom-color: var(--amber);
    }

    .detail-skills {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 0.65rem;
    }

    .detail-skill {
      padding: 0.38rem 0.78rem;
      font-family: var(--font-mono);
      font-size: 0.76rem;
      color: var(--text-primary);
      background: rgba(92, 225, 255, 0.06);
      border: 1px solid var(--line-medium);
      border-radius: var(--radius-xs);
    }

    .detail-skill--angular {
      border-color: var(--amber-border);
      color: var(--amber);
      background: rgba(244, 162, 97, 0.1);
    }

    .detail-projects {
      display: grid;
      gap: 0.65rem;
      padding-top: 0.75rem;
      border-top: 1px solid var(--line-subtle);
    }

    .mini-label {
      font-family: var(--font-mono);
      font-size: 0.64rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .detail-project-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.65rem;
    }

    .proj-marker {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.45rem 0.85rem;
      font-size: 0.84rem;
      color: var(--text-primary);
      border: 1px solid rgba(244, 162, 97, 0.36);
      background: rgba(244, 162, 97, 0.06);
      border-radius: var(--radius-xs);
      transition: border-color 0.24s var(--ease-out), background-color 0.24s var(--ease-out);
    }

    .proj-marker:hover {
      border-color: var(--amber);
      background: rgba(244, 162, 97, 0.14);
    }

    .proj-marker__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--amber);
    }

    /* Vertical connector transitioning Skills -> Next Horizon */
    .horizon-bridge {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      padding-left: 1.5rem;
      padding-block: 0.5rem;
    }

    .horizon-bridge__line {
      width: 1px;
      height: clamp(2.25rem, 5vw, 3.75rem);
      background: linear-gradient(180deg, var(--cyan), var(--amber));
      opacity: 0.65;
    }

    .horizon-bridge__dot {
      width: 8px;
      height: 8px;
      margin-left: -3.5px;
      border-radius: 50%;
      background: var(--amber);
      box-shadow: 0 0 12px rgba(244, 162, 97, 0.7);
    }

    /* NEXT HORIZON */
    .horizon {
      position: relative;
      padding-top: 1rem;
    }

    .horizon__head {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 1rem 2rem;
      align-items: end;
      margin-bottom: clamp(1.75rem, 3.5vw, 2.75rem);
    }

    .horizon__head .eyebrow {
      margin-bottom: 0.6rem;
    }

    .horizon__title {
      font-size: clamp(1.6rem, 3vw, 2.3rem);
      font-weight: 500;
    }

    .horizon__copy {
      margin-top: 0.6rem;
      max-width: 58ch;
      font-size: 0.96rem;
      color: var(--text-secondary);
      line-height: 1.62;
    }

    .horizon__meta {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      letter-spacing: 0.12em;
      color: var(--amber);
      white-space: nowrap;
    }

    .horizon__field {
      position: relative;
      padding-top: 0.75rem;
      padding-bottom: 1.5rem;
    }

    .horizon__arc {
      position: absolute;
      inset: 0 0 auto 0;
      width: 100%;
      height: 100%;
      min-height: 180px;
      pointer-events: none;
      opacity: 0.85;
    }

    .waypoints {
      position: relative;
      z-index: 2;
      margin: 0;
      padding: 0;
      list-style: none;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1.2rem 2rem;
    }

    .waypoint {
      display: flex;
      align-items: flex-start;
      gap: 0.7rem;
      padding-top: 0.75rem;
      border-top: 1px solid rgba(244, 162, 97, 0.22);
      transform: translateY(calc((8 - var(--step)) * 4px));
    }

    .waypoint__dot {
      width: 7px;
      height: 7px;
      margin-top: 0.35rem;
      border-radius: 50%;
      background: var(--amber);
      box-shadow: 0 0 10px rgba(244, 162, 97, 0.55);
      flex-shrink: 0;
    }

    .waypoint__text {
      display: grid;
      gap: 0.12rem;
    }

    .waypoint__code {
      font-family: var(--font-mono);
      font-size: 0.62rem;
      letter-spacing: 0.12em;
      color: var(--text-muted);
    }

    .waypoint__name {
      font-family: var(--font-display);
      font-size: 1rem;
      font-weight: 500;
      color: var(--text-primary);
    }

    @media (max-width: 900px) {
      .detail-overview {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .horizon__head {
        grid-template-columns: 1fr;
      }

      .waypoints {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .waypoint {
        transform: none;
      }
    }

    @media (max-width: 680px) {
      .capability-stage {
        aspect-ratio: 4 / 3;
        min-height: 220px;
      }

      .stage-anchors {
        display: none;
      }

      .waypoints {
        grid-template-columns: 1fr;
        gap: 0.85rem;
      }

      .horizon__arc {
        opacity: 0.32;
      }
    }
  `,
})
export class SkillsComponent implements AfterViewInit, OnDestroy {
  @ViewChild('fieldStage') private fieldStage?: ElementRef<HTMLElement>;

  private readonly motion = inject(MotionService);
  protected readonly scene = inject(SceneService);
  private readonly hostRef = inject(ElementRef<HTMLElement>);

  protected readonly coreGroups = SKILL_GROUPS.filter((g) => !g.isLearningGoal);
  protected readonly exploringGroup = computed(() =>
    SKILL_GROUPS.find((g) => g.isLearningGoal)
  );

  protected readonly filterControls: { id: SkillDomainFilter; label: string }[] = [
    { id: 'all', label: 'All systems' },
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

  private localCtx: gsap.Context | null = null;

  constructor() {
    effect(() => {
      this.scene.setCapabilityDomain(this.activeFilter());
    });
  }

  ngAfterViewInit(): void {
    const stageEl = this.fieldStage?.nativeElement;
    if (stageEl) {
      this.scene.registerCapabilityField(stageEl);
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.localCtx = gsap.context(() => {
      if (prefersReduced) {
        this.scene.setCapabilityReveal(1);
        return;
      }

      if (stageEl) {
        ScrollTrigger.create({
          trigger: stageEl,
          start: 'top 88%',
          end: 'bottom 12%',
          onEnter: () => this.scene.setCapabilityReveal(1),
          onEnterBack: () => this.scene.setCapabilityReveal(1),
          onLeave: () => this.scene.setCapabilityReveal(0.35),
          onLeaveBack: () => this.scene.setCapabilityReveal(0.35),
        });
      }

      const waypoints = this.hostRef.nativeElement.querySelectorAll('[data-waypoint]');
      if (waypoints.length) {
        gsap.fromTo(
          waypoints,
          { opacity: 0.001 },
          {
            opacity: 1,
            duration: 0.65,
            stagger: 0.055,
            ease: 'power2.out',
            clearProps: 'opacity',
            scrollTrigger: {
              trigger: this.hostRef.nativeElement.querySelector('#next-horizon'),
              start: 'top 82%',
              once: true,
            },
          }
        );
      }
    }, this.hostRef.nativeElement);
  }

  ngOnDestroy(): void {
    this.localCtx?.revert();
    this.localCtx = null;
    this.scene.unregisterCapabilityField();
  }

  protected asDomain(id: SkillGroupId): SkillDomainFilter {
    return id === 'exploring' ? 'all' : id;
  }

  protected formatStep(idx: number): string {
    return String(idx + 1).padStart(2, '0');
  }

  protected setFilter(filter: SkillDomainFilter): void {
    const current = this.activeFilter();
    this.activeFilter.set(filter === current && filter !== 'all' ? 'all' : filter);
  }

  protected openProject(projectId: string): void {
    this.motion.openProjectById(projectId);
  }
}
