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
        <div class="backdrop__fallback">
          <div class="fallback-orb"></div>
          <div class="fallback-ring fallback-ring--a"></div>
          <div class="fallback-ring fallback-ring--b"></div>
          <div class="fallback-dot fallback-dot--1"></div>
          <div class="fallback-dot fallback-dot--2"></div>
          <div class="fallback-dot fallback-dot--3"></div>
        </div>
      }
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

    .backdrop__vignette {
      position: absolute;
      inset: 0;
      background:
        radial-gradient(circle at 68% 36%, rgba(92, 225, 255, 0.08), transparent 46%),
        radial-gradient(circle at 20% 72%, rgba(59, 130, 246, 0.07), transparent 48%),
        radial-gradient(circle at 50% 50%, transparent 45%, rgba(4, 8, 18, 0.72) 100%);
      pointer-events: none;
    }

    /* CSS fallback when WebGL is unavailable */
    .backdrop__fallback {
      position: relative;
      width: 100%;
      height: 100%;
      background:
        radial-gradient(circle at 68% 44%, rgba(36, 98, 186, 0.34), transparent 36%),
        radial-gradient(circle at 72% 40%, rgba(92, 225, 255, 0.16), transparent 24%),
        radial-gradient(circle at 25% 78%, rgba(244, 162, 97, 0.08), transparent 32%),
        var(--bg-void);
    }

    .fallback-orb {
      position: absolute;
      right: 14%;
      top: 28%;
      width: clamp(220px, 28vw, 390px);
      aspect-ratio: 1;
      border-radius: 50%;
      background: radial-gradient(
        circle at 36% 32%,
        rgba(92, 225, 255, 0.36),
        rgba(28, 78, 162, 0.24) 50%,
        rgba(7, 13, 28, 0.12) 82%
      );
      border: 1px solid rgba(92, 225, 255, 0.22);
      box-shadow: inset 0 0 55px rgba(92, 225, 255, 0.12);
    }

    .fallback-ring {
      position: absolute;
      right: 10%;
      top: 22%;
      border-radius: 50%;
      border: 1px solid rgba(120, 180, 255, 0.18);
      pointer-events: none;
    }

    .fallback-ring--a {
      width: clamp(320px, 38vw, 520px);
      height: clamp(210px, 24vw, 340px);
      transform: rotate(-18deg);
    }

    .fallback-ring--b {
      width: clamp(380px, 44vw, 600px);
      height: clamp(260px, 30vw, 410px);
      transform: rotate(22deg);
      border-color: rgba(244, 162, 97, 0.2);
    }

    .fallback-dot {
      position: absolute;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--cyan);
      box-shadow: 0 0 14px var(--cyan);
    }

    .fallback-dot--1 {
      right: 22%;
      top: 26%;
      background: var(--amber);
      box-shadow: 0 0 14px var(--amber);
    }

    .fallback-dot--2 {
      right: 36%;
      top: 58%;
    }

    .fallback-dot--3 {
      left: 16%;
      top: 34%;
      opacity: 0.55;
    }

    @media (max-width: 959px) {
      .fallback-orb,
      .fallback-ring {
        right: 50%;
        transform: translateX(50%) rotate(-14deg);
        opacity: 0.65;
      }
      .fallback-orb {
        top: 16%;
        transform: translateX(50%);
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
