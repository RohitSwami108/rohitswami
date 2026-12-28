import { Injectable, inject, signal } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NavSectionId, SkillGroupId } from '../models/portfolio.models';
import { SceneService } from './scene.service';

gsap.registerPlugin(ScrollTrigger);

export type SkillDomainFilter = 'all' | Exclude<SkillGroupId, 'exploring'>;

@Injectable({ providedIn: 'root' })
export class MotionService {
  private readonly scene = inject(SceneService);
  readonly activeSection = signal<NavSectionId>('hero');
  readonly selectedSkillDomain = signal<SkillDomainFilter>('all');
  readonly requestedProjectId = signal<string | null>(null);

  private ctx: gsap.Context | null = null;
  private mm: gsap.MatchMedia | null = null;

  init(root: HTMLElement): void {
    this.destroy();

    this.ctx = gsap.context(() => {
      // Master page scroll progress -> Three.js shader & camera evolution
      ScrollTrigger.create({
        trigger: root,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          this.scene.setScrollProgress(self.progress);
        },
      });

      // Track active navigation section cleanly with ScrollTrigger
      const sectionIds: NavSectionId[] = ['hero', 'journey', 'work', 'skills', 'lab', 'about', 'contact'];
      sectionIds.forEach((id) => {
        const el = root.querySelector(`#${id}`);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 42%',
          end: 'bottom 42%',
          onEnter: () => this.onSectionActive(id),
          onEnterBack: () => this.onSectionActive(id),
        });
      });

      this.mm = gsap.matchMedia();

      // Full motion experience
      this.mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Points gather gracefully into the procedural core on arrival
        const gatherProxy = { value: 0 };
        gsap.to(gatherProxy, {
          value: 1,
          duration: 1.5,
          ease: 'power3.out',
          onUpdate: () => this.scene.setGatherProgress(gatherProxy.value),
        });

        // Clean hero entrance — never blocks readability (starts near-visible)
        const heroEls = root.querySelectorAll('[data-hero-enter]');
        if (heroEls.length) {
          gsap.fromTo(
            heroEls,
            { y: 18, opacity: 0.001 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        }

        // Scroll-triggered editorial reveals
        root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 24, opacity: 0.001 },
            {
              y: 0,
              opacity: 1,
              duration: 0.78,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true,
              },
            }
          );
        });

        // Subtle layered parallax on architectural annotation badges
        root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
          const speed = Number(el.dataset['parallax'] ?? 22);
          gsap.to(el, {
            y: -speed,
            ease: 'none',
            scrollTrigger: {
              trigger: el.closest('section') ?? el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          });
        });

        // Animate section connector lines drawing in
        root.querySelectorAll<HTMLElement>('[data-draw-line]').forEach((el) => {
          gsap.fromTo(
            el,
            { scaleX: 0, transformOrigin: 'left center' },
            {
              scaleX: 1,
              duration: 0.9,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });
      });

      // Calm reduced-motion mode
      this.mm.add('(prefers-reduced-motion: reduce)', () => {
        this.scene.setGatherProgress(1);
        gsap.set(root.querySelectorAll('[data-hero-enter], [data-reveal]'), {
          opacity: 1,
          y: 0,
          clearProps: 'transform,opacity',
        });
      });
    }, root);
  }

  private onSectionActive(id: NavSectionId): void {
    this.activeSection.set(id);
    // Warm amber accent peaks subtly on milestone-rich Journey and Contact sections
    const warmTarget =
      id === 'journey' ? 0.95 : id === 'lab' ? 0.52 : id === 'work' ? 0.35 : id === 'contact' ? 0.55 : 0.12;
    this.scene.setWarmAccent(warmTarget);

    // Protect text contrast & keep scissor-rendered sections calm and uncrowded
    const intensity =
      id === 'hero' ? 1.0 :
      id === 'lab' ? 1.0 :
      id === 'journey' ? 0.68 :
      id === 'contact' ? 0.44 :
      id === 'about' ? 0.24 :
      id === 'work' ? 0.16 :
      0.14;
    this.scene.setBackdropIntensity(intensity);
  }

  jumpToSkillDomain(domain: Exclude<SkillGroupId, 'exploring'>): void {
    this.selectedSkillDomain.set(domain);
    this.scrollToSection('skills');
  }

  openProjectById(projectId: string): void {
    this.requestedProjectId.set(projectId);
    this.scrollToSection('work');
  }

  scrollToSection(id: string): void {
    const target = document.getElementById(id);
    if (!target) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  }

  refresh(): void {
    ScrollTrigger.refresh();
  }

  destroy(): void {
    this.mm?.revert();
    this.mm = null;
    this.ctx?.revert();
    this.ctx = null;
  }
}
