import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { ProjectVisualPattern } from '../../models/portfolio.models';

/**
 * Image-free procedural SVG visual preview for Selected Work cards.
 * Each pattern is an abstract metaphor — never a claim about proprietary UI.
 */
@Component({
  selector: 'app-project-visual',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="visual" aria-hidden="true">
      <div class="visual__grid-bg"></div>

      @switch (pattern) {
        @case ('routes') {
          <svg viewBox="0 0 360 190" fill="none" class="visual__svg">
            <!-- Subtle latitude/longitude arcs -->
            <ellipse cx="180" cy="95" rx="146" ry="64" stroke="rgba(120,180,255,0.12)" stroke-dasharray="3 5" />
            <ellipse cx="180" cy="95" rx="92" ry="42" stroke="rgba(120,180,255,0.14)" />
            <!-- Route paths -->
            <path d="M52 132 Q120 34 196 86 T312 62" stroke="#5ce1ff" stroke-width="1.5" stroke-opacity="0.82" class="dash-path" />
            <path d="M74 68 Q175 156 268 126 T322 108" stroke="#3b82f6" stroke-width="1.2" stroke-opacity="0.7" />
            <path d="M52 132 Q165 142 268 126" stroke="#f4a261" stroke-width="1.2" stroke-opacity="0.65" stroke-dasharray="4 4" />
            <!-- Destination nodes -->
            <circle cx="52" cy="132" r="5" fill="#071022" stroke="#5ce1ff" stroke-width="1.8" />
            <circle cx="196" cy="86" r="6" fill="#071022" stroke="#f4a261" stroke-width="2" />
            <circle cx="196" cy="86" r="14" stroke="rgba(244,162,97,0.28)" />
            <circle cx="312" cy="62" r="5" fill="#5ce1ff" />
            <circle cx="74" cy="68" r="3.5" fill="#78b4ff" />
            <circle cx="268" cy="126" r="4" fill="#071022" stroke="#5ce1ff" stroke-width="1.5" />
            <circle cx="322" cy="108" r="3" fill="#78b4ff" />
            <!-- Minimal coordinates -->
            <text x="20" y="172" class="svg-label">ROUTE.NET // B2B2B</text>
            <text x="256" y="30" class="svg-label">DEST · 06</text>
          </svg>
        }

        @case ('orbits') {
          <svg viewBox="0 0 360 190" fill="none" class="visual__svg">
            <circle cx="180" cy="95" r="24" fill="rgba(92,225,255,0.08)" stroke="#5ce1ff" stroke-width="1.4" />
            <circle cx="180" cy="95" r="6" fill="#5ce1ff" />
            <!-- Elliptical service orbits -->
            <ellipse cx="180" cy="95" rx="74" ry="38" transform="rotate(-14 180 95)" stroke="rgba(92,225,255,0.42)" />
            <ellipse cx="180" cy="95" rx="118" ry="58" transform="rotate(10 180 95)" stroke="rgba(59,130,246,0.34)" stroke-dasharray="4 4" />
            <!-- Connector rays -->
            <line x1="180" y1="95" x2="114" y2="70" stroke="rgba(92,225,255,0.28)" />
            <line x1="180" y1="95" x2="254" y2="76" stroke="rgba(244,162,97,0.38)" />
            <line x1="180" y1="95" x2="262" y2="132" stroke="rgba(92,225,255,0.24)" />
            <line x1="180" y1="95" x2="96" y2="128" stroke="rgba(92,225,255,0.24)" />
            <!-- Service nodes: seat, baggage, meal, lounge -->
            <circle cx="114" cy="70" r="6" fill="#071022" stroke="#5ce1ff" stroke-width="1.6" />
            <circle cx="254" cy="76" r="7" fill="#071022" stroke="#f4a261" stroke-width="1.8" />
            <circle cx="262" cy="132" r="5" fill="#78b4ff" />
            <circle cx="96" cy="128" r="5.5" fill="#071022" stroke="#5ce1ff" stroke-width="1.5" />
            <circle cx="288" cy="112" r="3.5" fill="#f4a261" />
            <text x="20" y="172" class="svg-label">ANCILLARY.ORBIT // 04</text>
            <text x="254" y="30" class="svg-label">PORTAL · B2B</text>
          </svg>
        }

        @case ('grid') {
          <svg viewBox="0 0 360 190" fill="none" class="visual__svg">
            <!-- Linked ticket/panel blocks -->
            <rect x="34" y="38" width="90" height="52" rx="3" fill="rgba(11,22,44,0.8)" stroke="rgba(92,225,255,0.45)" />
            <line x1="48" y1="56" x2="108" y2="56" stroke="rgba(92,225,255,0.65)" stroke-width="1.5" />
            <line x1="48" y1="70" x2="88" y2="70" stroke="rgba(120,180,255,0.35)" />

            <rect x="148" y="64" width="96" height="56" rx="3" fill="rgba(14,24,48,0.88)" stroke="rgba(244,162,97,0.58)" />
            <line x1="162" y1="84" x2="226" y2="84" stroke="rgba(244,162,97,0.82)" stroke-width="1.5" />
            <line x1="162" y1="98" x2="206" y2="98" stroke="rgba(120,180,255,0.38)" />

            <rect x="266" y="42" width="64" height="46" rx="3" fill="rgba(11,22,44,0.72)" stroke="rgba(120,180,255,0.35)" />
            <line x1="278" y1="60" x2="318" y2="60" stroke="rgba(92,225,255,0.5)" />

            <rect x="86" y="114" width="76" height="40" rx="3" fill="rgba(11,22,44,0.65)" stroke="rgba(120,180,255,0.28)" />
            <rect x="256" y="112" width="74" height="44" rx="3" fill="rgba(11,22,44,0.72)" stroke="rgba(92,225,255,0.4)" />

            <!-- Connectors -->
            <path d="M124 64 L148 86" stroke="#5ce1ff" stroke-width="1.2" />
            <path d="M244 84 L266 65" stroke="#f4a261" stroke-width="1.2" stroke-dasharray="3 3" />
            <path d="M162 134 L196 134 L196 120" stroke="#78b4ff" stroke-width="1.1" />
            <path d="M244 106 L256 128" stroke="#5ce1ff" stroke-width="1.1" />

            <circle cx="148" cy="86" r="3" fill="#f4a261" />
            <circle cx="124" cy="64" r="3" fill="#5ce1ff" />
            <text x="20" y="176" class="svg-label">TICKET.FLOW // SAP.LINK</text>
          </svg>
        }

        @case ('signals') {
          <svg viewBox="0 0 360 190" fill="none" class="visual__svg">
            <!-- Converging channel signal paths -->
            <path d="M36 32 C110 32, 138 95, 224 95 L322 95" stroke="#5ce1ff" stroke-width="1.4" stroke-opacity="0.82" />
            <path d="M36 62 C110 62, 142 95, 224 95" stroke="#3b82f6" stroke-width="1.2" stroke-opacity="0.72" />
            <path d="M36 95 L224 95" stroke="#78b4ff" stroke-width="1.2" stroke-opacity="0.6" stroke-dasharray="4 4" />
            <path d="M36 128 C110 128, 142 95, 224 95" stroke="#f4a261" stroke-width="1.2" stroke-opacity="0.75" />
            <path d="M36 158 C110 158, 138 95, 224 95" stroke="#5ce1ff" stroke-width="1.1" stroke-opacity="0.55" />

            <!-- Source channel nodes -->
            <circle cx="36" cy="32" r="4" fill="#5ce1ff" />
            <circle cx="36" cy="62" r="3.5" fill="#78b4ff" />
            <circle cx="36" cy="95" r="3.5" fill="#5ce1ff" />
            <circle cx="36" cy="128" r="4" fill="#f4a261" />
            <circle cx="36" cy="158" r="3.5" fill="#78b4ff" />

            <!-- Aggregation hub -->
            <circle cx="224" cy="95" r="18" fill="rgba(92,225,255,0.08)" stroke="#5ce1ff" stroke-width="1.4" />
            <circle cx="224" cy="95" r="6" fill="#f4a261" />

            <!-- Output pulse bars -->
            <rect x="274" y="82" width="6" height="26" fill="rgba(92,225,255,0.55)" rx="1" />
            <rect x="288" y="70" width="6" height="38" fill="rgba(92,225,255,0.8)" rx="1" />
            <rect x="302" y="76" width="6" height="32" fill="rgba(244,162,97,0.75)" rx="1" />
            <rect x="316" y="64" width="6" height="44" fill="rgba(120,180,255,0.65)" rx="1" />

            <text x="20" y="176" class="svg-label">SIGNAL.HUB // MULTI-CHANNEL</text>
          </svg>
        }

        @default {
          <svg viewBox="0 0 360 190" fill="none" class="visual__svg">
            <line x1="78" y1="68" x2="178" y2="95" stroke="rgba(92,225,255,0.4)" />
            <line x1="178" y1="95" x2="274" y2="60" stroke="rgba(244,162,97,0.45)" />
            <line x1="178" y1="95" x2="246" y2="140" stroke="rgba(92,225,255,0.35)" />
            <line x1="78" y1="68" x2="120" y2="142" stroke="rgba(120,180,255,0.3)" />
            <circle cx="78" cy="68" r="5" fill="#5ce1ff" />
            <circle cx="178" cy="95" r="7" fill="#071022" stroke="#5ce1ff" stroke-width="2" />
            <circle cx="274" cy="60" r="5" fill="#f4a261" />
            <circle cx="246" cy="140" r="4" fill="#78b4ff" />
            <circle cx="120" cy="142" r="4" fill="#5ce1ff" />
            <text x="20" y="176" class="svg-label">CONSTELLATION // MODULE</text>
          </svg>
        }
      }
    </div>
  `,
  styles: `
    .visual {
      position: relative;
      width: 100%;
      aspect-ratio: 360 / 190;
      border-bottom: 1px solid var(--line-subtle);
      background:
        radial-gradient(circle at 70% 35%, rgba(44, 108, 200, 0.16), transparent 62%),
        linear-gradient(180deg, rgba(6, 12, 26, 0.92), rgba(9, 17, 36, 0.78));
      overflow: hidden;
    }

    .visual__grid-bg {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, rgba(120, 180, 255, 0.05) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(120, 180, 255, 0.05) 1px, transparent 1px);
      background-size: 28px 28px;
      pointer-events: none;
    }

    .visual__svg {
      position: relative;
      width: 100%;
      height: 100%;
      transform: scale(var(--visual-scale, 1));
      transition: transform 0.55s var(--ease-out);
    }

    .svg-label {
      font-family: var(--font-mono);
      font-size: 9px;
      letter-spacing: 0.12em;
      fill: rgba(162, 178, 204, 0.55);
    }
  `,
})
export class ProjectVisualComponent {
  @Input({ required: true }) pattern: ProjectVisualPattern = 'constellation';
}
