import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  EventEmitter,
  HostListener,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
  inject,
} from '@angular/core';
import gsap from 'gsap';
import { PROJECTS_DATA } from '../../data/portfolio.data';
import { ProjectItem, SkillGroupId } from '../../models/portfolio.models';
import { SceneService } from '../../services/scene.service';

interface TechGroup {
  label: string;
  items: string[];
}

@Component({
  selector: 'app-case-study',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      #overlayEl
      class="chapter-overlay"
      role="dialog"
      aria-modal="true"
      [attr.aria-labelledby]="'cs-title-' + project.id"
      tabindex="-1"
    >
      <!-- Subtle readability scrim keeping the open right half clear for the live 3D visual -->
      <div class="chapter-scrim" aria-hidden="true"></div>

      <!-- Fixed top bar staying accessible during native scrolling -->
      <header class="cs-topbar">
        <div class="container cs-topbar__inner">
          <div class="cs-topbar__meta">
            <span class="cs-index">{{ formatIndex(projectIndex) }}</span>
            <span class="cs-sep" aria-hidden="true">·</span>
            <span>{{ project.company }}</span>
            <span class="cs-sep cs-hide-sm" aria-hidden="true">·</span>
            <span class="cs-hide-sm">{{ project.date }}</span>
          </div>

          <button
            #closeBtn
            type="button"
            class="cs-close"
            (click)="requestClose()"
            aria-label="Close case study"
          >
            <span>Close</span>
            <span aria-hidden="true">✕</span>
          </button>
        </div>
      </header>

      <div class="container cs-body" #contentEl>
        <!-- Opening editorial hero beside open 3D project formation -->
        <section class="cs-hero" data-cs-enter>
          <div class="cs-hero__copy">
            <p class="eyebrow">{{ project.subtitle }}</p>
            <h2 [attr.id]="'cs-title-' + project.id" class="cs-title">
              {{ project.title }}
            </h2>
            <p class="cs-lead">{{ project.shortDescription }}</p>

            <dl class="cs-meta-row">
              <div>
                <dt>Role</dt>
                <dd>{{ project.role }}</dd>
              </div>
              <div>
                <dt>Organization</dt>
                <dd>{{ project.company }}</dd>
              </div>
              <div>
                <dt>Timeline</dt>
                <dd>{{ project.date }}</dd>
              </div>
            </dl>
          </div>

          <!-- Open negative space for the shared live Three.js project sculpture -->
          <div class="cs-hero__stage" aria-hidden="true">
            @if (!scene.webglSupported()) {
              <svg viewBox="0 0 420 300" fill="none" class="cs-fallback-svg">
                @switch (project.pattern) {
                  @case ('routes') {
                    <ellipse cx="210" cy="150" rx="150" ry="90" stroke="rgba(103,213,240,0.2)" stroke-dasharray="4 6" />
                    <path d="M40 205 Q150 40 265 135 T385 95" stroke="#67d5f0" stroke-width="1.8" />
                    <path d="M68 95 Q210 250 350 175" stroke="#e28d57" stroke-width="1.5" stroke-dasharray="5 5" />
                    <circle cx="40" cy="205" r="5" fill="#67d5f0" />
                    <circle cx="265" cy="135" r="8" fill="#070b14" stroke="#e28d57" stroke-width="2" />
                    <circle cx="385" cy="95" r="5" fill="#e28d57" />
                  }
                  @case ('orbits') {
                    <circle cx="210" cy="150" r="10" fill="#e28d57" />
                    <ellipse cx="210" cy="150" rx="88" ry="44" transform="rotate(-14 210 150)" stroke="#67d5f0" stroke-width="1.4" />
                    <ellipse cx="210" cy="150" rx="142" ry="70" transform="rotate(12 210 150)" stroke="rgba(74,130,216,0.7)" stroke-dasharray="4 5" />
                    <circle cx="132" cy="126" r="6" fill="#67d5f0" />
                    <circle cx="304" cy="118" r="6" fill="#e28d57" />
                  }
                  @case ('grid') {
                    <path d="M90 85 L210 65 L325 110 L210 155 L110 195 L255 225 L325 110" stroke="rgba(103,213,240,0.45)" stroke-width="1.4" />
                    <line x1="90" y1="85" x2="210" y2="155" stroke="rgba(226,141,87,0.6)" stroke-width="1.4" />
                    <circle cx="90" cy="85" r="5" fill="#67d5f0" />
                    <circle cx="210" cy="155" r="8" fill="#070b14" stroke="#e28d57" stroke-width="2" />
                    <circle cx="325" cy="110" r="5" fill="#67d5f0" />
                    <circle cx="110" cy="195" r="5" fill="#8eb6f0" />
                    <circle cx="255" cy="225" r="5" fill="#67d5f0" />
                  }
                  @default {
                    <path d="M55 55 C140 55 180 150 285 150 L370 150" stroke="#67d5f0" stroke-width="1.6" />
                    <path d="M55 105 C145 105 185 150 285 150" stroke="#4a82d8" stroke-width="1.4" />
                    <path d="M55 195 C145 195 185 150 285 150" stroke="#e28d57" stroke-width="1.4" />
                    <path d="M55 245 C140 245 180 150 285 150" stroke="#67d5f0" stroke-width="1.2" />
                    <circle cx="285" cy="150" r="14" fill="rgba(226,141,87,0.12)" stroke="#e28d57" stroke-width="1.8" />
                  }
                }
              </svg>
            }
          </div>
        </section>

        <!-- Band 1: Context and purpose -->
        @if (project.caseStudy?.context) {
          <section class="cs-band cs-band--split" data-cs-enter>
            <h3 class="cs-band__label">Context &amp; purpose</h3>
            <p class="cs-statement">{{ project.caseStudy?.context }}</p>
          </section>
        }

        <!-- Band 2: Contribution -->
        <section class="cs-band cs-band--split" data-cs-enter>
          <h3 class="cs-band__label">My contribution</h3>
          <ol class="cs-contributions">
            @for (item of project.contributions; track item; let i = $index) {
              <li>
                <span class="cs-num">{{ formatStep(i) }}</span>
                <p>{{ item }}</p>
              </li>
            }
          </ol>
        </section>

        <!-- Band 3: Systems and technologies (calm grouped typographic list, no boxed chip wall) -->
        <section class="cs-band cs-band--split" data-cs-enter>
          <h3 class="cs-band__label">Systems &amp; technologies</h3>
          <div class="cs-tech-wrap">
            @if (project.caseStudy?.architectureNote) {
              <p class="cs-arch-note">{{ project.caseStudy?.architectureNote }}</p>
            }
            <div class="cs-tech-groups">
              @for (group of groupedTechnologies(); track group.label) {
                <div class="cs-tech-group">
                  <span class="cs-tech-group__label">{{ group.label }}</span>
                  <p class="cs-tech-group__items">{{ group.items.join(' · ') }}</p>
                </div>
              }
            </div>
          </div>
        </section>

        <!-- Band 4: Engineering focus -->
        @if (project.caseStudy?.engineeringFocus) {
          <section class="cs-band cs-band--split" data-cs-enter>
            <h3 class="cs-band__label">Engineering focus</h3>
            <blockquote class="cs-focus">
              {{ project.caseStudy?.engineeringFocus }}
            </blockquote>
          </section>
        }

        <!-- Optional Band 5: Personal challenge, engineering decision, or lesson (rendered only when populated) -->
        @if (hasNotes()) {
          <section class="cs-band cs-band--split" data-cs-enter>
            <h3 class="cs-band__label">Notes</h3>
            <dl class="cs-notes">
              @if (project.caseStudy?.challenge) {
                <div>
                  <dt>Challenge</dt>
                  <dd>{{ project.caseStudy?.challenge }}</dd>
                </div>
              }
              @if (project.caseStudy?.decision) {
                <div>
                  <dt>Engineering decision</dt>
                  <dd>{{ project.caseStudy?.decision }}</dd>
                </div>
              }
              @if (project.caseStudy?.lesson) {
                <div>
                  <dt>Lesson</dt>
                  <dd>{{ project.caseStudy?.lesson }}</dd>
                </div>
              }
            </dl>
          </section>
        }

        <!-- Connected skills + Previous / Next chapter navigation -->
        <footer class="cs-footer" data-cs-enter>
          @if (project.skillDomains?.length) {
            <div class="cs-domains">
              <span class="cs-tech-group__label">Related skill areas</span>
              <div class="cs-domain-row">
                @for (domain of project.skillDomains; track domain) {
                  <button
                    type="button"
                    class="cs-domain-link"
                    (click)="domainSelected.emit(domain)"
                  >
                    <span>{{ formatDomain(domain) }}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                }
              </div>
            </div>
          }

          <nav class="cs-pager" aria-label="Case study navigation">
            <button type="button" class="cs-pager__btn" (click)="goRelative(-1)">
              <span class="cs-pager__dir">← Previous</span>
              <span class="cs-pager__title">{{ prevProject.title }}</span>
            </button>

            <button type="button" class="btn-ghost" (click)="requestClose()">
              Back to projects
            </button>

            <button type="button" class="cs-pager__btn cs-pager__btn--next" (click)="goRelative(1)">
              <span class="cs-pager__dir">Next →</span>
              <span class="cs-pager__title">{{ nextProject.title }}</span>
            </button>
          </nav>
        </footer>
      </div>
    </div>
  `,
  styles: `
    .chapter-overlay {
      position: fixed;
      inset: 0;
      z-index: var(--z-modal);
      overflow-y: auto;
      overscroll-behavior: contain;
      color: var(--text-primary);
    }

    .chapter-scrim {
      position: fixed;
      inset: 0;
      pointer-events: none;
      background:
        linear-gradient(90deg, rgba(6, 10, 18, 0.92) 0%, rgba(6, 10, 18, 0.78) 48%, rgba(6, 10, 18, 0.28) 100%),
        linear-gradient(180deg, rgba(6, 10, 18, 0.45) 0%, rgba(6, 10, 18, 0.14) 36%, rgba(6, 10, 18, 0.88) 78%, rgba(6, 10, 18, 0.96) 100%);
    }

    .cs-topbar {
      position: sticky;
      top: 0;
      z-index: 5;
      background: rgba(6, 10, 18, 0.72);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--line-subtle);
    }

    .cs-topbar__inner {
      min-height: 4rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }

    .cs-topbar__meta {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      font-family: var(--font-mono);
      font-size: 0.76rem;
      color: var(--text-secondary);
    }

    .cs-index {
      color: var(--amber);
    }

    .cs-sep {
      opacity: 0.4;
    }

    .cs-close {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding: 0.46rem 0.95rem;
      font-size: 0.86rem;
      font-weight: 500;
      color: var(--text-primary);
      border: 1px solid var(--line-medium);
      border-radius: var(--radius-xs);
      transition: border-color 0.22s var(--ease-out), color 0.22s var(--ease-out);
    }

    .cs-close:hover {
      border-color: var(--amber);
      color: var(--amber);
    }

    .cs-body {
      position: relative;
      z-index: 2;
      padding-bottom: clamp(3.5rem, 8vw, 6rem);
    }

    .cs-hero {
      display: grid;
      grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
      gap: 2.5rem;
      align-items: center;
      min-height: min(74svh, 660px);
      padding-block: clamp(3rem, 7vw, 5.5rem);
    }

    .cs-title {
      font-size: clamp(2.5rem, 5.5vw, 4.6rem);
      font-weight: 500;
      letter-spacing: -0.038em;
      line-height: 1.04;
      color: var(--text-primary);
    }

    .cs-lead {
      margin-top: 1.4rem;
      max-width: 48ch;
      font-size: clamp(1.04rem, 1.45vw, 1.2rem);
      line-height: 1.66;
      color: var(--text-secondary);
    }

    .cs-meta-row {
      margin: 2.4rem 0 0;
      padding-top: 1.4rem;
      border-top: 1px solid var(--line-subtle);
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1.25rem;
    }

    .cs-meta-row dt {
      font-family: var(--font-mono);
      font-size: 0.66rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--amber);
      margin-bottom: 0.3rem;
    }

    .cs-meta-row dd {
      margin: 0;
      font-size: 0.92rem;
      color: var(--text-primary);
    }

    .cs-hero__stage {
      min-height: 240px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .cs-fallback-svg {
      width: min(100%, 420px);
      height: auto;
      opacity: 0.85;
    }

    .cs-band {
      padding-block: clamp(2.75rem, 5.5vw, 4.25rem);
      border-top: 1px solid var(--line-subtle);
    }

    .cs-band--split {
      display: grid;
      grid-template-columns: minmax(160px, 0.32fr) minmax(0, 0.68fr);
      gap: 1.25rem 3rem;
      align-items: start;
    }

    .cs-band__label {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      font-weight: 500;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--amber);
      padding-top: 0.3rem;
    }

    .cs-statement {
      max-width: 48ch;
      font-family: var(--font-display);
      font-size: clamp(1.3rem, 2.2vw, 1.72rem);
      line-height: 1.48;
      letter-spacing: -0.015em;
      color: var(--text-primary);
    }

    .cs-contributions {
      margin: 0;
      padding: 0;
      list-style: none;
      display: grid;
    }

    .cs-contributions li {
      display: grid;
      grid-template-columns: 2.2rem minmax(0, 1fr);
      gap: 1rem;
      padding-block: 1.05rem;
      border-bottom: 1px solid var(--line-subtle);
    }

    .cs-contributions li:first-child {
      padding-top: 0;
    }

    .cs-contributions li:last-child {
      border-bottom: none;
    }

    .cs-num {
      font-family: var(--font-mono);
      font-size: 0.76rem;
      color: var(--cyan);
      padding-top: 0.22rem;
    }

    .cs-contributions p {
      font-size: 1rem;
      line-height: 1.68;
      color: var(--text-primary);
      max-width: 58ch;
    }

    .cs-tech-wrap {
      display: grid;
      gap: 1.75rem;
    }

    .cs-arch-note {
      font-size: 0.98rem;
      line-height: 1.68;
      color: var(--text-secondary);
      max-width: 60ch;
    }

    .cs-tech-groups {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1.5rem 2.5rem;
    }

    .cs-tech-group {
      padding-top: 0.8rem;
      border-top: 1px solid var(--line-subtle);
    }

    .cs-tech-group__label {
      display: block;
      font-family: var(--font-mono);
      font-size: 0.68rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
      margin-bottom: 0.45rem;
    }

    .cs-tech-group__items {
      font-family: var(--font-display);
      font-size: 1rem;
      line-height: 1.6;
      color: var(--text-primary);
    }

    .cs-focus {
      margin: 0;
      padding: 0.4rem 0 0.4rem 1.35rem;
      border-left: 2px solid var(--amber);
      max-width: 56ch;
      font-size: 1.08rem;
      line-height: 1.68;
      color: var(--text-primary);
    }

    .cs-notes {
      margin: 0;
      display: grid;
      gap: 1.5rem;
    }

    .cs-notes dt {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--amber);
      margin-bottom: 0.35rem;
    }

    .cs-notes dd {
      margin: 0;
      max-width: 58ch;
      font-size: 1rem;
      line-height: 1.68;
      color: var(--text-primary);
    }

    .cs-footer {
      padding-top: clamp(2.5rem, 5vw, 3.75rem);
      border-top: 1px solid var(--line-subtle);
      display: grid;
      gap: 2.5rem;
    }

    .cs-domain-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.6rem 1.5rem;
      margin-top: 0.5rem;
    }

    .cs-domain-link {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding-bottom: 0.2rem;
      font-size: 0.94rem;
      color: var(--cyan);
      border-bottom: 1px solid rgba(103, 213, 240, 0.36);
      transition: color 0.22s var(--ease-out), border-color 0.22s var(--ease-out);
    }

    .cs-domain-link:hover {
      color: var(--amber);
      border-bottom-color: var(--amber);
    }

    .cs-pager {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      gap: 1.5rem;
      align-items: center;
      padding-top: 2rem;
      border-top: 1px solid var(--line-subtle);
    }

    .cs-pager__btn {
      display: grid;
      gap: 0.25rem;
      text-align: left;
      transition: color 0.22s var(--ease-out);
    }

    .cs-pager__btn--next {
      text-align: right;
    }

    .cs-pager__dir {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      color: var(--text-muted);
    }

    .cs-pager__title {
      font-family: var(--font-display);
      font-size: 1.08rem;
      font-weight: 500;
      color: var(--text-primary);
    }

    .cs-pager__btn:hover .cs-pager__title {
      color: var(--amber);
    }

    @media (max-width: 900px) {
      .chapter-scrim {
        background: linear-gradient(180deg, rgba(6, 10, 18, 0.65) 0%, rgba(6, 10, 18, 0.88) 45%, rgba(6, 10, 18, 0.96) 100%);
      }

      .cs-hero {
        grid-template-columns: 1fr;
        min-height: auto;
        padding-top: 2.5rem;
      }

      .cs-hero__stage {
        min-height: 150px;
      }

      .cs-band--split,
      .cs-tech-groups,
      .cs-meta-row,
      .cs-pager {
        grid-template-columns: 1fr;
      }

      .cs-pager__btn--next {
        text-align: left;
      }
    }

    @media (max-width: 560px) {
      .cs-hide-sm {
        display: none;
      }
    }
  `,
})
export class CaseStudyComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) project!: ProjectItem;
  @Input({ required: true }) projectIndex = 0;

  @Output() readonly closed = new EventEmitter<void>();
  @Output() readonly projectSelected = new EventEmitter<number>();
  @Output() readonly domainSelected = new EventEmitter<Exclude<SkillGroupId, 'exploring'>>();

  @ViewChild('overlayEl', { static: true }) private overlayEl!: ElementRef<HTMLElement>;
  @ViewChild('closeBtn', { static: true }) private closeBtn!: ElementRef<HTMLButtonElement>;

  protected readonly scene = inject(SceneService);
  private readonly projects = PROJECTS_DATA;
  private blendTween: gsap.core.Tween | null = null;
  private enterTween: gsap.core.Tween | null = null;
  private overlayTween: gsap.core.Tween | null = null;
  private closing = false;

  protected hasNotes(): boolean {
    const cs = this.project.caseStudy;
    return !!(cs?.challenge || cs?.decision || cs?.lesson);
  }

  protected get prevProject(): ProjectItem {
    return this.projects[(this.projectIndex - 1 + this.projects.length) % this.projects.length];
  }

  protected get nextProject(): ProjectItem {
    return this.projects[(this.projectIndex + 1) % this.projects.length];
  }

  protected groupedTechnologies(): TechGroup[] {
    const frontendKeys = /angular|typescript|javascript|html|css|sass|signals|ngrx|rxjs|material/i;
    const backendKeys = /asp\.net|c#|rest|jwt|signalr|dependency/i;
    const dataKeys = /sql|ef core|entity framework|linq/i;

    const groups: TechGroup[] = [
      { label: 'Frontend', items: [] },
      { label: 'Backend & APIs', items: [] },
      { label: 'Data', items: [] },
      { label: 'Integrations & platforms', items: [] },
    ];

    this.project.technologies.forEach((tech) => {
      if (frontendKeys.test(tech)) groups[0].items.push(tech);
      else if (backendKeys.test(tech)) groups[1].items.push(tech);
      else if (dataKeys.test(tech)) groups[2].items.push(tech);
      else groups[3].items.push(tech);
    });

    return groups.filter((g) => g.items.length > 0);
  }

  ngAfterViewInit(): void {
    document.body.classList.add('case-study-open');
    document.body.style.overflow = 'hidden';
    queueMicrotask(() => this.closeBtn.nativeElement.focus());
    this.animateOpen(this.projectIndex);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['projectIndex'] && !changes['projectIndex'].firstChange) {
      this.scene.setCaseStudyBlend(1, this.projectIndex);
      this.overlayEl.nativeElement.scrollTo({ top: 0, behavior: 'auto' });
      this.animateContentReveal();
    }
  }

  ngOnDestroy(): void {
    this.blendTween?.kill();
    this.enterTween?.kill();
    this.overlayTween?.kill();
    document.body.classList.remove('case-study-open');
    document.body.style.overflow = '';
    this.scene.setCaseStudyBlend(0);
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    this.requestClose();
  }

  protected formatIndex(idx: number): string {
    return `${String(idx + 1).padStart(2, '0')} / ${String(this.projects.length).padStart(2, '0')}`;
  }

  protected formatStep(idx: number): string {
    return String(idx + 1).padStart(2, '0');
  }

  protected formatDomain(domain: Exclude<SkillGroupId, 'exploring'>): string {
    return domain.charAt(0).toUpperCase() + domain.slice(1);
  }

  protected goRelative(delta: number): void {
    const nextIdx = (this.projectIndex + delta + this.projects.length) % this.projects.length;
    this.projectSelected.emit(nextIdx);
  }

  protected requestClose(): void {
    if (this.closing) return;
    this.closing = true;
    this.blendTween?.kill();
    this.enterTween?.kill();
    this.overlayTween?.kill();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      this.scene.setCaseStudyBlend(0);
      this.closed.emit();
      return;
    }

    const proxy = { value: 1 };
    this.blendTween = gsap.to(proxy, {
      value: 0,
      duration: 0.42,
      ease: 'power2.inOut',
      onUpdate: () => this.scene.setCaseStudyBlend(proxy.value),
    });
    this.overlayTween = gsap.to(this.overlayEl.nativeElement, {
      opacity: 0,
      duration: 0.34,
      ease: 'power2.in',
      onComplete: () => this.closed.emit(),
    });
  }

  private animateOpen(index: number): void {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.scene.setCaseStudyBlend(prefersReduced ? 1 : 0, index);
    if (prefersReduced) return;

    const proxy = { value: 0 };
    this.blendTween = gsap.to(proxy, {
      value: 1,
      duration: 0.68,
      ease: 'power3.out',
      onUpdate: () => this.scene.setCaseStudyBlend(proxy.value, index),
    });
    this.animateContentReveal();
  }

  private animateContentReveal(): void {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const els = this.overlayEl.nativeElement.querySelectorAll('[data-cs-enter]');
    this.enterTween?.kill();
    this.enterTween = gsap.fromTo(
      els,
      { y: 18, opacity: 0.001 },
      {
        y: 0,
        opacity: 1,
        duration: 0.48,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    );
  }
}
