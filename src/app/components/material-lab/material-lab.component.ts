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
          <div class="lab__panel" data-reveal>
            <div class="lab__header">
              <span class="eyebrow">Playground</span>
              <h2 id="lab-heading" class="lab__title">Material lab</h2>
              <p class="lab__copy">
                A small shader study reusing the site’s main Three.js geometry and loop. Try
                switching how the background form is drawn.
              </p>
            </div>

            <div class="lab__controls" role="group" aria-label="Shader display mode">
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
                <span>{{ scene.warmStudioTint() ? 'Warm coral light' : 'Cool blue light' }}</span>
              </button>

              <button
                type="button"
                class="reset-btn"
                (click)="reset()"
              >
                Reset
              </button>
            </div>

            @if (!scene.webglSupported()) {
              <p class="lab__fallback-note">
                WebGL is unavailable in this browser, so the static studio backdrop stays shown.
              </p>
            }
          </div>

          <div class="lab__stage" aria-hidden="true"></div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .lab {
      padding-block: clamp(3.5rem, 7vw, 5.5rem);
      border-top: 1px solid var(--line-subtle);
    }

    .lab__layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(200px, 0.85fr);
      gap: 2.5rem;
      align-items: center;
    }

    .lab__panel {
      display: grid;
      gap: 1.65rem;
      max-width: 560px;
    }

    .lab__header .eyebrow {
      margin-bottom: 0.55rem;
    }

    .lab__title {
      font-size: clamp(1.7rem, 3vw, 2.3rem);
      font-weight: 500;
    }

    .lab__copy {
      margin-top: 0.65rem;
      font-size: 0.96rem;
      color: var(--text-secondary);
      line-height: 1.65;
    }

    .lab__controls {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.85rem;
    }

    .mode-btn {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.25rem;
      padding: 0.75rem 0.2rem 0.8rem;
      text-align: left;
      background: transparent;
      border-bottom: 1px solid var(--line-medium);
      transition: border-color 0.24s var(--ease-out);
    }

    .mode-btn:hover {
      border-bottom-color: var(--cyan);
    }

    .mode-btn--active {
      border-bottom-color: var(--amber);
      border-bottom-width: 2px;
    }

    .mode-btn__label {
      font-family: var(--font-display);
      font-size: 0.96rem;
      font-weight: 500;
      color: var(--text-primary);
    }

    .mode-btn--active .mode-btn__label {
      color: var(--amber);
    }

    .mode-btn__desc {
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .lab__secondary {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem 1.4rem;
    }

    .tint-active {
      border-color: var(--amber-border);
      color: var(--amber);
    }

    .reset-btn {
      font-size: 0.84rem;
      color: var(--text-muted);
      padding-bottom: 0.2rem;
      border-bottom: 1px solid transparent;
      transition: color 0.22s var(--ease-out), border-color 0.22s var(--ease-out);
    }

    .reset-btn:hover {
      color: var(--text-primary);
      border-bottom-color: var(--line-medium);
    }

    .lab__fallback-note {
      font-size: 0.86rem;
      color: var(--text-muted);
    }

    .lab__stage {
      min-height: 180px;
      pointer-events: none;
    }

    @media (max-width: 860px) {
      .lab__layout {
        grid-template-columns: 1fr;
      }

      .lab__stage {
        display: none;
      }
    }

    @media (max-width: 520px) {
      .lab__controls {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class MaterialLabComponent {
  protected readonly scene = inject(SceneService);

  protected readonly modes: { id: CoreMaterialMode; label: string; description: string }[] = [
    { id: 'surface', label: 'Surface', description: 'Shaded shell' },
    { id: 'wireframe', label: 'Wireframe', description: 'Mesh edges' },
    { id: 'points', label: 'Points', description: 'Vertex cloud' },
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
