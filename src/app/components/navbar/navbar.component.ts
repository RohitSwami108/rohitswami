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
      <div class="container nav__inner">
        <a
          class="nav__brand"
          href="#hero"
          (click)="navigate($event, 'hero')"
          [attr.aria-label]="profile.name + ' — back to top'"
        >
          <span class="nav__mark" aria-hidden="true"></span>
          <span class="nav__name">{{ profile.name }}</span>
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
              <span class="nav__idx" aria-hidden="true">{{ item.index }}</span>
              <span>{{ item.label }}</span>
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
              <span class="nav__idx" aria-hidden="true">{{ item.index }}</span>
              <span>{{ item.label }}</span>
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
      transition: background-color 0.3s var(--ease-out), border-color 0.3s var(--ease-out), backdrop-filter 0.3s var(--ease-out);
      border-bottom: 1px solid transparent;
    }

    .nav--scrolled {
      background: rgba(5, 10, 21, 0.8);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border-bottom-color: var(--line-subtle);
    }

    .nav__inner {
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
    }

    .nav__brand {
      display: inline-flex;
      align-items: center;
      gap: 0.72rem;
      font-family: var(--font-display);
      font-size: 0.96rem;
      font-weight: 500;
      letter-spacing: -0.01em;
      color: var(--text-primary);
      white-space: nowrap;
    }

    .nav__mark {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      border: 1.5px solid var(--cyan);
      box-shadow: 0 0 12px rgba(92, 225, 255, 0.5);
      position: relative;
    }

    .nav__mark::after {
      content: '';
      position: absolute;
      inset: 2px;
      border-radius: 50%;
      background: var(--cyan);
    }

    .nav__links {
      display: flex;
      align-items: center;
      gap: clamp(1rem, 2.2vw, 2rem);
    }

    .nav__link {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 0.38rem;
      padding: 0.35rem 0;
      font-family: var(--font-mono);
      font-size: 0.74rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
      transition: color 0.25s var(--ease-out);
    }

    .nav__link::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: -2px;
      height: 1px;
      background: var(--amber);
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 0.28s var(--ease-out);
    }

    .nav__link:hover {
      color: var(--text-primary);
    }

    .nav__link--active {
      color: var(--text-primary);
    }

    .nav__link--active::after {
      transform: scaleX(1);
    }

    .nav__idx {
      font-size: 0.62rem;
      color: var(--cyan);
      opacity: 0.65;
    }

    .nav__link--active .nav__idx {
      color: var(--amber);
      opacity: 1;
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
      background: rgba(9, 16, 33, 0.65);
    }

    .nav__toggle-line {
      width: 16px;
      height: 1.5px;
      background: var(--text-primary);
      transition: transform 0.25s var(--ease-out);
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

    @media (max-width: 820px) {
      .nav__links {
        display: none;
      }

      .nav__toggle {
        display: inline-flex;
      }

      .nav__mobile {
        display: flex;
        flex-direction: column;
        padding: 0.75rem var(--gutter) 1.5rem;
        background: rgba(5, 10, 21, 0.96);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        border-bottom: 1px solid var(--line-medium);
      }

      .nav__mobile-link {
        display: flex;
        align-items: center;
        gap: 0.85rem;
        padding: 0.95rem 0;
        border-bottom: 1px solid var(--line-subtle);
        font-family: var(--font-mono);
        font-size: 0.82rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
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
  protected readonly menuOpen = signal(false);

  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled.set(window.scrollY > 28);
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
