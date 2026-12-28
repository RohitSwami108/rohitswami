import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  inject,
} from '@angular/core';
import { SceneService } from '../../services/scene.service';

@Component({
  selector: 'app-canvas-backdrop',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="backdrop" aria-hidden="true">
      @if (scene.webglSupported()) {
        <canvas #glCanvas class="backdrop__canvas"></canvas>
      } @else {
        <!-- Static SVG/CSS fallback when WebGL is unavailable -->
        <div class="backdrop__fallback">
          <svg
            viewBox="0 0 1200 800"
            preserveAspectRatio="xMidYMid slice"
            class="fallback-svg"
          >
            <defs>
              <linearGradient id="fbTrail" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="rgba(226,141,87,0.58)" />
                <stop offset="50%" stop-color="rgba(74,130,216,0.34)" />
                <stop offset="100%" stop-color="rgba(103,213,240,0.42)" />
              </linearGradient>
              <radialGradient id="fbPad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stop-color="rgba(226,141,87,0.32)" />
                <stop offset="100%" stop-color="rgba(226,141,87,0)" />
              </radialGradient>
            </defs>

            <!-- Curved ascent trail -->
            <path
              d="M 860 760 Q 820 500, 900 320 T 1060 40"
              fill="none"
              stroke="url(#fbTrail)"
              stroke-width="2.2"
              stroke-dasharray="6 8"
            />
            <!-- Subtle stars -->
            <circle cx="220" cy="140" r="1.6" fill="rgba(236,233,225,0.48)" />
            <circle cx="480" cy="95" r="1.2" fill="rgba(236,233,225,0.38)" />
            <circle cx="640" cy="210" r="1.8" fill="rgba(103,213,240,0.45)" />
            <circle cx="1010" cy="190" r="1.4" fill="rgba(236,233,225,0.42)" />
            <circle cx="320" cy="360" r="1.2" fill="rgba(236,233,225,0.3)" />
            <circle cx="710" cy="480" r="1.5" fill="rgba(226,141,87,0.42)" />

            <!-- Launchpad warm base glow -->
            <ellipse cx="890" cy="645" rx="180" ry="52" fill="url(#fbPad)" />

            <!-- Procedural static rocket silhouette -->
            <g transform="translate(890 365) rotate(-5)">
              <!-- Exhaust plume -->
              <polygon points="-16,135 16,135 0,255" fill="rgba(226,141,87,0.48)" />
              <polygon points="-8,135 8,135 0,210" fill="rgba(255,244,218,0.68)" />
              <!-- Fins -->
              <path d="M -26 60 L -58 118 L -58 134 L -24 114 Z" fill="#1b263a" stroke="rgba(103,213,240,0.35)" />
              <path d="M 26 60 L 58 118 L 58 134 L 24 114 Z" fill="#1b263a" stroke="rgba(103,213,240,0.35)" />
              <!-- Fuselage -->
              <path
                d="M 0 -138 C 22 -96, 28 -48, 28 10 L 28 112 L -28 112 L -28 10 C -28 -48, -22 -96, 0 -138 Z"
                fill="rgba(214,209,199,0.9)"
                stroke="rgba(103,213,240,0.42)"
                stroke-width="1.2"
              />
              <!-- Accent band -->
              <rect x="-28" y="-12" width="56" height="10" fill="#c96240" opacity="0.9" />
              <!-- Interstage band -->
              <rect x="-26" y="-66" width="52" height="10" fill="#1b263a" />
              <!-- Nozzle -->
              <path d="M -14 112 L 14 112 L 20 135 L -20 135 Z" fill="#101622" />
              <!-- Porthole -->
              <circle cx="0" cy="-36" r="6" fill="rgba(103,213,240,0.85)" />
            </g>
          </svg>
        </div>
      }
      <div class="backdrop__atmosphere"></div>
      <div class="backdrop__vignette"></div>
    </div>
  `,
  styles: `
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: var(--z-canvas);
      pointer-events: none;
      overflow: hidden;
    }

    .backdrop__canvas {
      display: block;
      width: 100%;
      height: 100%;
      pointer-events: none;
    }

    .backdrop__atmosphere {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(ellipse 56% 36% at 72% 84%, rgba(201, 98, 64, 0.11), transparent 70%),
        radial-gradient(ellipse 58% 44% at 72% 24%, rgba(74, 130, 216, 0.08), transparent 72%);
      pointer-events: none;
    }

    .backdrop__vignette {
      position: absolute;
      inset: 0;
      background:
        linear-gradient(90deg, rgba(7, 11, 20, 0.56) 0%, rgba(7, 11, 20, 0.18) 48%, rgba(7, 11, 20, 0.12) 100%),
        radial-gradient(circle at 50% 50%, transparent 56%, rgba(4, 8, 18, 0.52) 100%);
      pointer-events: none;
    }

    .backdrop__fallback {
      position: relative;
      width: 100%;
      height: 100%;
      background:
        radial-gradient(ellipse 68% 48% at 74% 76%, rgba(201, 98, 64, 0.16), transparent 64%),
        radial-gradient(ellipse 54% 48% at 74% 26%, rgba(44, 88, 152, 0.24), transparent 66%),
        var(--bg-void);
    }

    .fallback-svg {
      width: 100%;
      height: 100%;
      opacity: 0.78;
    }

    @media (max-width: 959px) {
      .backdrop__vignette {
        background:
          linear-gradient(180deg, rgba(7, 11, 20, 0.36) 0%, rgba(7, 11, 20, 0.58) 54%, rgba(7, 11, 20, 0.78) 100%);
      }

      .fallback-svg {
        opacity: 0.34;
      }
    }
  `,
})
export class CanvasBackdropComponent implements AfterViewInit, OnDestroy {
  @ViewChild('glCanvas') private canvasRef?: ElementRef<HTMLCanvasElement>;
  protected readonly scene = inject(SceneService);

  ngAfterViewInit(): void {
    const canvas = this.canvasRef?.nativeElement;
    if (canvas) {
      this.scene.init(canvas);
    }
  }

  ngOnDestroy(): void {
    this.scene.dispose();
  }
}
