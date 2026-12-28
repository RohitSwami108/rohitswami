import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  inject,
  signal,
} from '@angular/core';
import { NAV_ITEMS, PROFILE_DATA } from '../../data/portfolio.data';
import { MotionService } from '../../services/motion.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#main-content">Skip to main content</a>

    <header class="nav" [class.nav--scrolled]="isScrolled()">
      <div
        class="nav__progress"
        [style.transform]="'scaleX(' + scrollRatio() + ')'"
        aria-hidden="true"
      ></div>

      <div class="container nav__inner">
        <a
          class="nav__brand"
          href="#hero"
          (click)="navigate($event, 'hero')"
          [attr.aria-label]="profile.name + ' — back to top'"
        >
          {{ profile.name }}
        </a>

        <nav class="nav__links" aria-label="Primary navigation">
          @for (item of navItems; track item.id) {
            <a
              class="nav__link"
              [class.nav__link--active]="motion.activeSection() === item.id"
              [attr.href]="'#' + item.id"
              [attr.aria-current]="motion.activeSection() === item.id ? 'location' : null"
              (click)="navigate($event, item.id)"
            >
              {{ item.label }}
            </a>
          }
        </nav>

        <button
          type="button"
          class="nav__toggle"
          [attr.aria-expanded]="menuOpen()"
          aria-controls="mobile-nav-panel"
          [attr.aria-label]="menuOpen() ? 'Close navigation menu' : 'Open navigation menu'"
          (click)="toggleMenu()"
        >
          <span class="nav__toggle-line" [class.is-open]="menuOpen()"></span>
          <span class="nav__toggle-line" [class.is-open]="menuOpen()"></span>
        </button>
      </div>

      @if (menuOpen()) {
        <nav
          id="mobile-nav-panel"
          class="nav__mobile"
          aria-label="Mobile navigation"
        >
          @for (item of navItems; track item.id) {
            <a
              class="nav__mobile-link"
              [class.nav__mobile-link--active]="motion.activeSection() === item.id"
              [attr.href]="'#' + item.id"
              [attr.aria-current]="motion.activeSection() === item.id ? 'location' : null"
              (click)="navigate($event, item.id, true)"
            >
              {{ item.label }}
            </a>
          }
        </nav>
      }
    </header>
  `,
  styles: `
    .nav {
      position: fixed;
      inset: 0 0 auto 0;
      z-index: var(--z-nav);
      height: var(--nav-height);
      transition: background-color 0.3s var(--ease-out), border-color 0.3s var(--ease-out);
      border-bottom: 1px solid transparent;
    }

    .nav--scrolled {
      background: rgba(7, 11, 20, 0.88);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom-color: var(--line-subtle);
    }

    .nav__progress {
      position: absolute;
      inset: 0 0 auto 0;
      height: 2px;
      background: linear-gradient(90deg, var(--coral), var(--amber), var(--cyan));
      transform-origin: left center;
      transform: scaleX(0);
      pointer-events: none;
    }

    .nav__inner {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
    }

    .nav__brand {
      font-family: var(--font-display);
      font-size: 1rem;
      font-weight: 500;
      letter-spacing: -0.015em;
      color: var(--text-primary);
      white-space: nowrap;
    }

    .nav__links {
      display: flex;
      align-items: center;
      gap: clamp(1.15rem, 2.5vw, 2.1rem);
    }

    .nav__link {
      position: relative;
      padding: 0.35rem 0;
      font-size: 0.88rem;
      font-weight: 500;
      color: var(--text-muted);
      transition: color 0.22s var(--ease-out);
    }

    .nav__link::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 1px;
      background: var(--amber);
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.26s var(--ease-out);
    }

    .nav__link:hover,
    .nav__link--active {
      color: var(--text-primary);
    }

    .nav__link--active::after {
      transform: scaleX(1);
    }

    .nav__toggle {
      display: none;
      width: 2.5rem;
      height: 2.5rem;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 6px;
      border: 1px solid var(--line-medium);
      border-radius: var(--radius-xs);
    }

    .nav__toggle-line {
      width: 16px;
      height: 1.5px;
      background: var(--text-primary);
      transition: transform 0.24s var(--ease-out);
    }

    .nav__toggle-line.is-open:first-child {
      transform: translateY(3.75px) rotate(45deg);
    }

    .nav__toggle-line.is-open:last-child {
      transform: translateY(-3.75px) rotate(-45deg);
    }

    .nav__mobile {
      display: none;
    }

    @media (max-width: 760px) {
      .nav__links {
        display: none;
      }

      .nav__toggle {
        display: inline-flex;
      }

      .nav__mobile {
        display: flex;
        flex-direction: column;
        padding: 0.5rem var(--gutter) 1.5rem;
        background: rgba(7, 11, 20, 0.96);
        border-bottom: 1px solid var(--line-medium);
      }

      .nav__mobile-link {
        padding: 0.95rem 0;
        border-bottom: 1px solid var(--line-subtle);
        font-size: 0.96rem;
        font-weight: 500;
        color: var(--text-secondary);
      }

      .nav__mobile-link--active {
        color: var(--amber);
      }

      .nav__mobile-link:last-child {
        border-bottom: none;
      }
    }
  `,
})
export class NavbarComponent {
  protected readonly profile = PROFILE_DATA;
  protected readonly navItems = NAV_ITEMS;
  protected readonly motion = inject(MotionService);

  protected readonly isScrolled = signal(false);
  protected readonly scrollRatio = signal(0);
  protected readonly menuOpen = signal(false);

  @HostListener('window:scroll')
  onScroll(): void {
    const y = window.scrollY;
    this.isScrolled.set(y > 24);
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    this.scrollRatio.set(Math.min(1, Math.max(0, y / maxScroll)));
  }

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.menuOpen()) {
      this.menuOpen.set(false);
    }
  }

  protected toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  protected navigate(event: Event, id: string, closeMobile = false): void {
    event.preventDefault();
    this.motion.scrollToSection(id);
    if (closeMobile) {
      this.menuOpen.set(false);
    }
  }
}
