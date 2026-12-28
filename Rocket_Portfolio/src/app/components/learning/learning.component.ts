import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { SECTION_COPY, SKILL_GROUPS } from '../../data/portfolio.data';

@Component({
  selector: 'app-learning',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="learning" class="section learning" aria-labelledby="learning-heading">
      <div class="container">
        <header class="section-header" data-reveal>
          <div>
            <span class="eyebrow">{{ copy.eyebrow }}</span>
            <h2 id="learning-heading" class="section-title">{{ copy.title }}</h2>
            <p class="section-lead">{{ copy.lead }}</p>
          </div>
        </header>

        @if (exploringGroup(); as next) {
          <ol class="waypoints" data-reveal>
            @for (item of next.skills; track item; let idx = $index) {
              <li class="waypoint" [style.--step]="idx">
                <span class="waypoint__dot" aria-hidden="true"></span>
                <span class="waypoint__label">{{ item }}</span>
              </li>
            }
          </ol>
        }
      </div>
    </section>
  `,
  styles: `
    .learning {
      min-height: 62vh;
      display: flex;
      flex-direction: column;
      justify-content: center;
      border-top: 1px solid var(--line-subtle);
    }

    .waypoints {
      margin: 0;
      padding: 1.5rem 0 2.5rem;
      list-style: none;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 1.75rem 2.75rem;
      text-shadow: 0 2px 18px rgba(7, 11, 20, 0.85);
    }

    .waypoint {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding-top: 0.85rem;
      border-top: 1px solid rgba(226, 141, 87, 0.28);
      transform: translateY(calc((8 - var(--step)) * 3.5px));
    }

    .waypoint__dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: var(--amber);
      flex-shrink: 0;
    }

    .waypoint__label {
      font-family: var(--font-display);
      font-size: clamp(1rem, 1.4vw, 1.15rem);
      font-weight: 500;
      color: var(--text-primary);
    }

    @media (max-width: 820px) {
      .waypoints {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .waypoint {
        transform: none;
      }
    }

    @media (max-width: 560px) {
      .waypoints {
        grid-template-columns: 1fr;
        gap: 1rem;
      }
    }
  `,
})
export class LearningComponent {
  protected readonly copy = SECTION_COPY.learning;
  protected readonly exploringGroup = computed(() =>
    SKILL_GROUPS.find((g) => g.isLearningGoal)
  );
}
