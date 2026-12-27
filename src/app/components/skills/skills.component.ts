import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SKILL_GROUPS, SKILL_MAP_EDGES, SKILL_MAP_NODES } from '../../data/portfolio.data';
import { SkillGroupId, SkillMapNode } from '../../models/portfolio.models';
import { MotionService, SkillDomainFilter } from '../../services/motion.service';

@Component({
  selector: 'app-skills',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="skills" class="section skills" aria-labelledby="skills-heading">
      <div class="container">
        <header class="section-header" data-reveal>
          <div>
            <span class="eyebrow">Connected Architecture</span>
            <h2 id="skills-heading" class="section-title">Skills & learning</h2>
            <p class="section-lead">
              A connected map of technologies applied in production across frontend, API, and
              data layers—paired with a separate list of topics actively being explored next.
            </p>
          </div>
          <span class="section-meta">4 CORE DOMAINS · 1 LEARNING TRACK</span>
        </header>

        <!-- Learn -> Build -> Improve connector thread -->
        <div class="thread-strip" aria-label="Skill progression thread" data-reveal>
          <div class="thread-step">
            <span class="thread-dot thread-dot--cyan" aria-hidden="true"></span>
            <span class="thread-word">Learn</span>
            <span class="thread-desc">Frontend foundations &amp; APIs</span>
          </div>
          <span class="thread-line" aria-hidden="true"></span>
          <div class="thread-step">
            <span class="thread-dot thread-dot--blue" aria-hidden="true"></span>
            <span class="thread-word">Build</span>
            <span class="thread-desc">Reusable Angular &amp; backend services</span>
          </div>
          <span class="thread-line" aria-hidden="true"></span>
          <div class="thread-step">
            <span class="thread-dot thread-dot--amber" aria-hidden="true"></span>
            <span class="thread-word">Improve</span>
            <span class="thread-desc">Testing, architecture, cloud &amp; scale</span>
          </div>
        </div>

        <!-- Keyboard-accessible group selector -->
        <div
          class="map-controls"
          role="group"
          aria-label="Highlight skill domain on the map"
          data-reveal
        >
          @for (ctrl of filterControls; track ctrl.id) {
            <button
              type="button"
              class="map-btn"
              [class.map-btn--active]="activeFilter() === ctrl.id"
              [attr.aria-pressed]="activeFilter() === ctrl.id"
              (click)="setFilter(ctrl.id)"
            >
              {{ ctrl.label }}
            </button>
          }
        </div>

        <!-- Desktop / Tablet: Responsive SVG skill map (zero scrollbars) -->
        <div class="skill-map tick-frame" data-reveal>
          <svg
            viewBox="0 0 960 440"
            preserveAspectRatio="xMidYMid meet"
            class="skill-map__svg"
            role="img"
            aria-label="Connected diagram linking Angular frontend skills through REST APIs to ASP.NET Core, EF Core, and SQL Server"
          >
            <!-- Faint domain headers -->
            <text x="160" y="34" text-anchor="middle" class="domain-label">FRONTEND</text>
            <text x="398" y="34" text-anchor="middle" class="domain-label">BRIDGE</text>
            <text x="606" y="34" text-anchor="middle" class="domain-label">BACKEND</text>
            <text x="836" y="34" text-anchor="middle" class="domain-label">DATA</text>

            <!-- Subtle vertical domain dividers -->
            <line x1="308" y1="48" x2="308" y2="414" class="guide-line" />
            <line x1="458" y1="48" x2="458" y2="414" class="guide-line" />
            <line x1="738" y1="48" x2="738" y2="414" class="guide-line" />

            <!-- Connection edges -->
            @for (edge of resolvedEdges(); track edge.key) {
              <line
                [attr.x1]="edge.x1"
                [attr.y1]="edge.y1"
                [attr.x2]="edge.x2"
                [attr.y2]="edge.y2"
                class="map-edge"
                [class.map-edge--active]="edge.highlighted"
                [class.map-edge--dim]="!edge.highlighted && activeFilter() !== 'all'"
              />
            }

            <!-- Interactive labeled nodes -->
            @for (node of nodes; track node.id) {
              <g
                class="map-node"
                [class.map-node--active]="isNodeActive(node)"
                [class.map-node--dim]="!isNodeActive(node) && activeFilter() !== 'all'"
                tabindex="0"
                role="button"
                [attr.aria-label]="node.label + ' — ' + node.group + ' domain'"
                (click)="setFilter(node.group)"
                (keydown.enter)="setFilter(node.group)"
                (keydown.space)="$event.preventDefault(); setFilter(node.group)"
              >
                <circle
                  [attr.cx]="node.x"
                  [attr.cy]="node.y"
                  [attr.r]="node.primary ? 14 : 9"
                  class="node-halo"
                />
                <circle
                  [attr.cx]="node.x"
                  [attr.cy]="node.y"
                  [attr.r]="node.primary ? 6.5 : 4.5"
                  class="node-core"
                  [class.node-core--amber]="node.primary && isNodeActive(node)"
                />
                <text
                  [attr.x]="node.x"
                  [attr.y]="node.y + (node.primary ? 29 : 23)"
                  text-anchor="middle"
                  class="node-label"
                  [class.node-label--primary]="node.primary"
                >
                  {{ node.label }}
                </text>
              </g>
            }
          </svg>
        </div>

        <!-- Narrow screens: Clean grouped vertical flow replacing wide SVG -->
        <div class="mobile-flow" aria-label="Grouped skill connections" data-reveal>
          @for (group of orderedFlowGroups(); track group.id; let last = $last) {
            <button
              type="button"
              class="flow-stage"
              [class.flow-stage--active]="activeFilter() === group.id"
              [class.flow-stage--dim]="activeFilter() !== 'all' && activeFilter() !== group.id"
              [attr.aria-pressed]="activeFilter() === group.id"
              (click)="setFilter(group.id)"
            >
              <span class="flow-stage__node" aria-hidden="true"></span>
              <div class="flow-stage__content">
                <div class="flow-stage__top">
                  <span class="flow-stage__code">{{ group.code }}</span>
                  <span class="flow-stage__title">{{ group.title }}</span>
                </div>
                <div class="flow-stage__items">
                  @for (skill of group.skills; track skill) {
                    <span class="chip">{{ skill }}</span>
                  }
                </div>
              </div>
            </button>
            @if (!last) {
              <div class="flow-connector" aria-hidden="true"></div>
            }
          }
        </div>

        <!-- Clear structured text cards for full readability & screen readers -->
        <div class="groups-grid">
          @for (group of coreGroups; track group.id) {
            <article
              class="skill-card"
              [class.skill-card--active]="activeFilter() === group.id"
              data-reveal
            >
              <div class="skill-card__head">
                <span class="skill-card__code">{{ group.code }}</span>
                <h3 class="skill-card__title">{{ group.title }}</h3>
              </div>
              <p class="skill-card__subtitle">{{ group.subtitle }}</p>
              <ul class="skill-card__list">
                @for (skill of group.skills; track skill) {
                  <li class="chip">{{ skill }}</li>
                }
              </ul>
            </article>
          }
        </div>

        <!-- Separate Exploring Next section (clearly learning goals) -->
        @if (exploringGroup(); as next) {
          <article class="exploring tick-frame" aria-labelledby="exploring-heading" data-reveal>
            <div class="exploring__head">
              <div>
                <span class="eyebrow eyebrow--amber">{{ next.code }} · Learning Trajectory</span>
                <h3 id="exploring-heading" class="exploring__title">{{ next.title }}</h3>
                <p class="exploring__subtitle">{{ next.subtitle }}</p>
              </div>
              <span class="chip chip--amber">In Progress</span>
            </div>
            <ul class="exploring__list">
              @for (item of next.skills; track item) {
                <li class="chip chip--amber">{{ item }}</li>
              }
            </ul>
          </article>
        }
      </div>
    </section>
  `,
  styles: `
    .thread-strip {
      display: flex;
      align-items: center;
      gap: 0.9rem;
      margin-bottom: 1.5rem;
      padding: 0.85rem 1.15rem;
      background: rgba(7, 13, 28, 0.56);
      border: 1px solid var(--line-subtle);
      border-radius: var(--radius-xs);
      flex-wrap: wrap;
    }

    .thread-step {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .thread-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .thread-dot--cyan {
      background: var(--cyan);
      box-shadow: 0 0 10px rgba(92, 225, 255, 0.6);
    }

    .thread-dot--blue {
      background: var(--blue-soft);
      box-shadow: 0 0 10px rgba(120, 180, 255, 0.55);
    }

    .thread-dot--amber {
      background: var(--amber);
      box-shadow: 0 0 10px rgba(244, 162, 97, 0.65);
    }

    .thread-word {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--text-primary);
    }

    .thread-desc {
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .thread-line {
      flex: 1;
      min-width: 1.5rem;
      height: 1px;
      background: linear-gradient(90deg, rgba(92, 225, 255, 0.45), rgba(244, 162, 97, 0.35));
    }

    .map-controls {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem;
      margin-bottom: 1.35rem;
    }

    .map-btn {
      padding: 0.5rem 1rem;
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
      border: 1px solid var(--line-subtle);
      background: rgba(9, 16, 33, 0.58);
      border-radius: var(--radius-xs);
      transition: color 0.22s var(--ease-out), border-color 0.22s var(--ease-out), background 0.22s var(--ease-out);
    }

    .map-btn:hover {
      color: var(--text-primary);
      border-color: var(--line-strong);
    }

    .map-btn--active {
      color: #030a16;
      background: var(--cyan);
      border-color: var(--cyan);
      font-weight: 600;
    }

    /* Desktop/tablet SVG skill map — fits container cleanly with NO scrollbars */
    .skill-map {
      background: rgba(7, 13, 28, 0.76);
      border: 1px solid var(--line-medium);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-radius: var(--radius-xs);
      padding: clamp(0.75rem, 1.8vw, 1.35rem);
      margin-bottom: 2rem;
      overflow: hidden;
    }

    .skill-map__svg {
      display: block;
      width: 100%;
      height: auto;
      max-width: 100%;
    }

    .domain-label {
      font-family: var(--font-mono);
      font-size: 11px;
      letter-spacing: 0.16em;
      fill: rgba(140, 162, 198, 0.72);
    }

    .guide-line {
      stroke: rgba(120, 180, 255, 0.1);
      stroke-dasharray: 4 6;
    }

    .map-edge {
      stroke: rgba(92, 225, 255, 0.26);
      stroke-width: 1.35;
      transition: stroke 0.3s var(--ease-out), stroke-opacity 0.3s var(--ease-out);
    }

    .map-edge--active {
      stroke: rgba(92, 225, 255, 0.78);
      stroke-width: 1.7;
    }

    .map-edge--dim {
      stroke-opacity: 0.08;
    }

    .map-node {
      cursor: pointer;
      outline: none;
      transition: opacity 0.3s var(--ease-out);
    }

    .map-node:focus-visible .node-halo {
      stroke: var(--cyan);
      stroke-width: 2.2;
    }

    .map-node--dim {
      opacity: 0.26;
    }

    .node-halo {
      fill: rgba(92, 225, 255, 0.08);
      stroke: rgba(92, 225, 255, 0.26);
      stroke-width: 1;
      transition: fill 0.25s var(--ease-out), stroke 0.25s var(--ease-out);
    }

    .node-core {
      fill: var(--cyan);
      transition: fill 0.25s var(--ease-out);
    }

    .node-core--amber {
      fill: var(--amber);
    }

    .node-label {
      font-family: var(--font-mono);
      font-size: 11.5px;
      fill: var(--text-secondary);
      pointer-events: none;
    }

    .node-label--primary {
      font-size: 12.5px;
      font-weight: 500;
      fill: var(--text-primary);
    }

    /* Mobile vertical flow (hidden on desktop) */
    .mobile-flow {
      display: none;
      margin-bottom: 1.75rem;
    }

    .flow-stage {
      width: 100%;
      display: flex;
      align-items: flex-start;
      gap: 0.9rem;
      text-align: left;
      padding: 1rem 1.05rem;
      background: rgba(7, 13, 28, 0.78);
      border: 1px solid var(--line-subtle);
      border-radius: var(--radius-xs);
      transition: border-color 0.25s var(--ease-out), opacity 0.25s var(--ease-out);
    }

    .flow-stage--active {
      border-color: var(--cyan);
    }

    .flow-stage--dim {
      opacity: 0.45;
    }

    .flow-stage__node {
      margin-top: 0.25rem;
      width: 10px;
      height: 10px;
      flex-shrink: 0;
      border-radius: 50%;
      background: var(--cyan);
      box-shadow: 0 0 10px rgba(92, 225, 255, 0.5);
    }

    .flow-stage--active .flow-stage__node {
      background: var(--amber);
      box-shadow: 0 0 12px rgba(244, 162, 97, 0.65);
    }

    .flow-stage__content {
      display: grid;
      gap: 0.6rem;
      width: 100%;
    }

    .flow-stage__top {
      display: flex;
      align-items: baseline;
      gap: 0.6rem;
    }

    .flow-stage__code {
      font-family: var(--font-mono);
      font-size: 0.64rem;
      letter-spacing: 0.14em;
      color: var(--cyan);
    }

    .flow-stage__title {
      font-family: var(--font-display);
      font-size: 1.05rem;
      color: var(--text-primary);
    }

    .flow-stage__items {
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem;
    }

    .flow-connector {
      width: 1px;
      height: 14px;
      margin-left: 1.32rem;
      background: linear-gradient(180deg, var(--cyan), rgba(120, 180, 255, 0.22));
    }

    .groups-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 1.25rem;
    }

    .skill-card {
      padding: 1.45rem;
      background: var(--bg-panel);
      border: 1px solid var(--line-subtle);
      border-radius: var(--radius-xs);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      transition: border-color 0.28s var(--ease-out);
    }

    .skill-card--active {
      border-color: var(--cyan);
    }

    .skill-card__head {
      display: flex;
      flex-direction: column;
      gap: 0.32rem;
      margin-bottom: 0.55rem;
    }

    .skill-card__code {
      font-family: var(--font-mono);
      font-size: 0.65rem;
      letter-spacing: 0.14em;
      color: var(--cyan);
    }

    .skill-card__title {
      font-size: 1.22rem;
      font-weight: 500;
    }

    .skill-card__subtitle {
      font-size: 0.85rem;
      color: var(--text-muted);
      line-height: 1.5;
      margin-bottom: 1.15rem;
    }

    .skill-card__list {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
    }

    .exploring {
      margin-top: 2rem;
      padding: clamp(1.4rem, 2.8vw, 2rem);
      background: rgba(15, 19, 34, 0.72);
      border: 1px solid rgba(244, 162, 97, 0.32);
      border-radius: var(--radius-xs);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
    }

    .exploring__head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 1.25rem;
    }

    .exploring__head .eyebrow {
      margin-bottom: 0.45rem;
    }

    .exploring__title {
      font-size: 1.38rem;
      font-weight: 500;
    }

    .exploring__subtitle {
      margin-top: 0.25rem;
      font-size: 0.9rem;
      color: var(--text-secondary);
    }

    .exploring__list {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    @media (max-width: 1024px) {
      .groups-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 720px) {
      .skill-map {
        display: none;
      }

      .mobile-flow {
        display: flex;
        flex-direction: column;
      }

      .thread-line {
        display: none;
      }
    }

    @media (max-width: 600px) {
      .groups-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class SkillsComponent {
  private readonly motion = inject(MotionService);

  protected readonly nodes = SKILL_MAP_NODES;
  protected readonly coreGroups = SKILL_GROUPS.filter((g) => !g.isLearningGoal);
  protected readonly exploringGroup = computed(() =>
    SKILL_GROUPS.find((g) => g.isLearningGoal)
  );

  protected readonly orderedFlowGroups = computed(() => {
    const order: Exclude<SkillGroupId, 'exploring'>[] = ['frontend', 'engineering', 'backend', 'data'];
    return order
      .map((id) => this.coreGroups.find((g) => g.id === id))
      .filter((g): g is (typeof this.coreGroups)[number] & { id: Exclude<SkillGroupId, 'exploring'> } => !!g);
  });

  protected readonly filterControls: { id: SkillDomainFilter; label: string }[] = [
    { id: 'all', label: 'All systems' },
    { id: 'frontend', label: 'Frontend' },
    { id: 'engineering', label: 'Engineering' },
    { id: 'backend', label: 'Backend' },
    { id: 'data', label: 'Data' },
  ];

  protected readonly activeFilter = this.motion.selectedSkillDomain;

  private readonly nodeById = new Map(SKILL_MAP_NODES.map((n) => [n.id, n]));

  protected readonly resolvedEdges = computed(() => {
    const filter = this.activeFilter();
    return SKILL_MAP_EDGES.map((edge) => {
      const a = this.nodeById.get(edge.from)!;
      const b = this.nodeById.get(edge.to)!;
      const highlighted = filter === 'all' || a.group === filter || b.group === filter;
      return {
        key: `${edge.from}-${edge.to}`,
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        highlighted,
      };
    });
  });

  protected isNodeActive(node: SkillMapNode): boolean {
    const f = this.activeFilter();
    return f === 'all' || node.group === f;
  }

  protected setFilter(filter: SkillDomainFilter): void {
    const current = this.activeFilter();
    this.activeFilter.set(filter === current && filter !== 'all' ? 'all' : filter);
  }
}
