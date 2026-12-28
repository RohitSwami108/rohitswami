import { Injectable, inject, signal } from '@angular/core';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { NavSectionId, SkillGroupId } from '../models/portfolio.models';
import { SceneService } from './scene.service';

gsap.registerPlugin(ScrollTrigger);

export type SkillDomainFilter = 'all' | Exclude<SkillGroupId, 'exploring'>;

/** Adjustable linear scroll-scrub smoothing (seconds) */
const SCRUB_SMOOTH = 0.25;

@Injectable({ providedIn: 'root' })
export class MotionService {
  private readonly scene = inject(SceneService);
  readonly activeSection = signal<NavSectionId>('hero');
  readonly selectedSkillDomain = signal<SkillDomainFilter>('all');
  readonly requestedProjectId = signal<string | null>(null);

  private ctx: gsap.Context | null = null;
  private mm: gsap.MatchMedia | null = null;
  private launchTween: gsap.core.Tween | null = null;

  init(root: HTMLElement): void {
    this.destroy();

    this.ctx = gsap.context(() => {
      // ONE single linear ScrollTrigger timeline feeding target progress to Three.js.
      // SceneService handles frame-rate-independent damping in the render loop.
      const progressState = { value: 0 };
      const masterTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: 'bottom bottom',
          scrub: SCRUB_SMOOTH,
          invalidateOnRefresh: true,
        },
      });
      masterTimeline.to(progressState, {
        value: 1,
        ease: 'none',
        duration: 1,
        onUpdate: () => {
          this.scene.setScrollProgress(progressState.value);
        },
      });

      // Nav active indicator only (does NOT touch Three.js transforms or uniforms)
      const sectionIds: NavSectionId[] = [
        'hero',
        'journey',
        'work',
        'skills',
        'learning',
        'contact',
      ];
      sectionIds.forEach((id) => {
        const el = root.querySelector(`#${id}`);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 44%',
          end: 'bottom 44%',
          onEnter: () => this.activeSection.set(id),
          onEnterBack: () => this.activeSection.set(id),
        });
      });

      this.mm = gsap.matchMedia();

      this.mm.add('(prefers-reduced-motion: no-preference)', () => {
        // Gentle idle launch readiness without delaying Hero text visibility
        const launchProxy = { value: 0 };
        this.launchTween = gsap.to(launchProxy, {
          value: 0.2,
          duration: 0.9,
          ease: 'power2.out',
          onUpdate: () => this.scene.setLaunchProgress(launchProxy.value),
        });

        root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
          gsap.fromTo(
            el,
            { y: 18, opacity: 0.001 },
            {
              y: 0,
              opacity: 1,
              duration: 0.65,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: el,
                start: 'top 88%',
                once: true,
              },
            }
          );
        });

        // Subtle linear HTML parallax matching the scrubbed motion curve
        root.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
          const speed = Number(el.dataset['parallax'] ?? 14);
          gsap.to(el, {
            y: -speed,
            ease: 'none',
            scrollTrigger: {
              trigger: el.closest('section') ?? el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: SCRUB_SMOOTH,
            },
          });
        });

        root.querySelectorAll<HTMLElement>('[data-draw-line]').forEach((el) => {
          gsap.fromTo(
            el,
            { scaleY: 0, transformOrigin: 'bottom center' },
            {
              scaleY: 1,
              duration: 0.8,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true,
              },
            }
          );
        });
      });

      this.mm.add('(prefers-reduced-motion: reduce)', () => {
        this.scene.setLaunchProgress(1);
        gsap.set(root.querySelectorAll('[data-reveal]'), {
          opacity: 1,
          y: 0,
          clearProps: 'transform,opacity',
        });
      });
    }, root);
  }

  launchJourney(): void {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      this.scrollToSection('journey');
      return;
    }

    this.launchTween?.kill();
    const proxy = { value: 0.2 };
    this.launchTween = gsap.to(proxy, {
      value: 1,
      duration: 0.75,
      ease: 'power2.out',
      onUpdate: () => this.scene.setLaunchProgress(proxy.value),
    });
    this.scrollToSection('journey');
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

  destroy(): void {
    this.launchTween?.kill();
    this.launchTween = null;
    this.mm?.revert();
    this.mm = null;
    this.ctx?.revert();
    this.ctx = null;
  }
}
