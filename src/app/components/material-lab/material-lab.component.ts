import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CoreMaterialMode } from '../../models/portfolio.models';
import { SceneService } from '../../services/scene.service';

@Component({
  selector: 'app-material-lab',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="lab" class="section lab" aria-labelledby="lab-heading">
      <div class="container">
        <div class="lab__layout">
          <div class="lab__panel tick-frame" data-reveal>
            <div class="lab__header">
              <span class="eyebrow">Interactive Study</span>
              <h2 id="lab-heading" class="lab__title">Material lab</h2>
              <p class="lab__copy">
                Switch how the live procedural core is rendered using the same shared WebGL
                scene and geometry—no extra models, textures, or render loops.
              </p>
            </div>

            <div class="lab__controls" role="group" aria-label="Core material mode">
              @for (item of modes; track item.id) {
                <button
                  type="button"
                  class="mode-btn"
                  [class.mode-btn--active]="scene.materialMode() === item.id"
                  [attr.aria-pressed]="scene.materialMode() === item.id"
                  (click)="setMode(item.id)"
                >
                  <span class="mode-btn__label">{{ item.label }}</span>
                  <span class="mode-btn__desc">{{ item.description }}</span>
                </button>
              }
            </div>

            <div class="lab__secondary">
              <button
                type="button"
                class="btn-ghost"
                [class.tint-active]="scene.warmStudioTint()"
                [attr.aria-pressed]="scene.warmStudioTint()"
                (click)="toggleTint()"
              >
                <span>{{ scene.warmStudioTint() ? 'Accent: Warm Amber' : 'Accent: Cool Cyan' }}</span>
              </button>

              <button
                type="button"
                class="reset-btn"
                (click)="reset()"
              >
                Reset view
              </button>
            </div>

            @if (!scene.webglSupported()) {
              <p class="lab__fallback-note">
                WebGL is unavailable in this browser; the CSS studio backdrop stays active so all
                portfolio content remains accessible.
              </p>
            }
          </div>

          <div class="lab__stage" aria-hidden="true">
            <div class="stage-reticle">
              <span class="stage-label">
                ACTIVE MODE · {{ scene.materialMode().toUpperCase() }}
              </span>
              <span class="stage-sub">
                {{ scene.warmStudioTint() ? 'AMBER ACCENT' : 'CYAN STUDIO' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .lab {
      padding-block: clamp(3.5rem, 8vw, 6rem);
    }

    .lab__layout {
      display: grid;
      grid-template-columns: minmax(0, 1.05fr) minmax(240px, 0.95fr);
      gap: 2.5rem;
      align-items: center;
    }

    .lab__panel {
      padding: clamp(1.5rem, 3vw, 2.35rem);
      background: rgba(8, 15, 30, 0.78);
      border: 1px solid var(--line-medium);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-radius: var(--radius-xs);
      display: grid;
      gap: 1.5rem;
    }

    .lab__header .eyebrow {
      margin-bottom: 0.65rem;
    }

    .lab__title {
      font-size: clamp(1.55rem, 2.8vw, 2.15rem);
      font-weight: 500;
    }

    .lab__copy {
      margin-top: 0.65rem;
      font-size: 0.94rem;
      color: var(--text-secondary);
      line-height: 1.62;
      max-width: 52ch;
    }

    .lab__controls {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.7rem;
    }

    .mode-btn {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.28rem;
      padding: 0.85rem 0.9rem;
      text-align: left;
      background: rgba(11, 20, 40, 0.72);
      border: 1px solid var(--line-subtle);
      border-radius: var(--radius-xs);
      transition: border-color 0.25s var(--ease-out), background-color 0.25s var(--ease-out);
    }

    .mode-btn:hover {
      border-color: var(--line-strong);
    }

    .mode-btn--active {
      border-color: var(--cyan);
      background: rgba(92, 225, 255, 0.1);
    }

    .mode-btn__label {
      font-family: var(--font-mono);
      font-size: 0.74rem;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-primary);
    }

    .mode-btn--active .mode-btn__label {
      color: var(--cyan);
    }

    .mode-btn__desc {
      font-size: 0.76rem;
      color: var(--text-muted);
      line-height: 1.38;
    }

    .lab__secondary {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.85rem;
      padding-top: 0.5rem;
      border-top: 1px solid var(--line-subtle);
    }

    .tint-active {
      border-color: var(--amber-border);
      color: var(--amber);
      background: rgba(244, 162, 97, 0.08);
    }

    .reset-btn {
      padding: 0.55rem 0.25rem;
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--text-muted);
      border-bottom: 1px solid transparent;
      transition: color 0.24s var(--ease-out), border-color 0.24s var(--ease-out);
    }

    .reset-btn:hover {
      color: var(--text-primary);
      border-bottom-color: var(--line-strong);
    }

    .lab__fallback-note {
      font-size: 0.84rem;
      color: var(--text-muted);
      padding: 0.7rem 0.9rem;
      border-left: 2px solid var(--cyan);
      background: rgba(92, 225, 255, 0.05);
    }

    .lab__stage {
      min-height: 220px;
      display: flex;
      align-items: flex-end;
      justify-content: flex-end;
      pointer-events: none;
    }

    .stage-reticle {
      display: grid;
      gap: 0.22rem;
      padding: 0.65rem 0.9rem;
      border-left: 1px solid var(--line-strong);
      font-family: var(--font-mono);
      text-align: left;
    }

    .stage-label {
      font-size: 0.68rem;
      letter-spacing: 0.14em;
      color: var(--cyan);
    }

    .stage-sub {
      font-size: 0.62rem;
      letter-spacing: 0.12em;
      color: var(--text-muted);
    }

    @media (max-width: 920px) {
      .lab__layout {
        grid-template-columns: 1fr;
      }

      .lab__stage {
        min-height: auto;
        justify-content: flex-start;
      }
    }

    @media (max-width: 580px) {
      .lab__controls {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class MaterialLabComponent {
  protected readonly scene = inject(SceneService);

  protected readonly modes: { id: CoreMaterialMode; label: string; description: string }[] = [
    { id: 'surface', label: 'Surface', description: 'Studio-lit GLSL shell' },
    { id: 'wireframe', label: 'Wireframe', description: 'Geodesic topology lines' },
    { id: 'points', label: 'Points', description: 'Vertex field cloud' },
  ];

  protected setMode(mode: CoreMaterialMode): void {
    this.scene.setMaterialMode(mode);
  }

  protected toggleTint(): void {
    this.scene.setWarmStudioTint(!this.scene.warmStudioTint());
  }

  protected reset(): void {
    this.scene.resetLab();
  }
}
