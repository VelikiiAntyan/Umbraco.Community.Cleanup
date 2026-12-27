import { css, customElement, html, nothing, property, svg } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { progressStyles } from "./progress-styles.js";

export type CleanupDrawing = "clean" | "search";

/** A drawing, a headline, one line of text and, in the slot, the next step. */
@customElement("umbraco-community-cleanup-empty-state")
export class UmbracoCommunityCleanupEmptyStateElement extends UmbLitElement {
  @property()
  drawing: CleanupDrawing = "clean";

  @property()
  headline = "";

  @property()
  text = "";

  @property({ type: Boolean })
  working = false;

  #renderSparkles() {
    return svg`
      <g class="sparkles">
        <path d="M28 40l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" />
        <path d="M160 16l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" />
        <path d="M168 78l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
      </g>
    `;
  }

  #renderMagnifier() {
    return svg`
      <g class="magnifier" ?data-working=${this.working}>
        <path class="handle" d="M147 101l17 17" />
        <circle class="lens" cx="131" cy="85" r="22" />
        <path class="shine" d="M119 81a14 14 0 0 1 9-9" />
      </g>
    `;
  }

  #renderDrawing() {
    return html`
      <svg viewBox="0 0 190 150" aria-hidden="true">
        <ellipse class="ground" cx="95" cy="136" rx="66" ry="8" />
        <path class="bin" d="M58 52h74l-8 82H66z" />
        <path class="bin-shade" d="M96 52h36l-8 82H96z" />
        <path class="ribs" d="M76 66l4 54M95 66v54M114 66l-4 54" />
        <rect class="lid" x="50" y="42" width="90" height="12" rx="6" />
        <path class="lid-handle" d="M82 42c0-14 26-14 26 0" />
        ${this.drawing === "clean" ? this.#renderSparkles() : this.#renderMagnifier()}
      </svg>
    `;
  }

  override render() {
    return html`
      ${this.#renderDrawing()}
      <div role="status">
        <strong>${this.headline}</strong>
        ${this.text ? html`<p>${this.text}</p>` : nothing}
      </div>
      ${this.working ? html`<span class="progress unknown"><span></span></span>` : nothing}
      <slot></slot>
    `;
  }

  static override styles = [
    progressStyles,
    css`
      :host {
        --cleanup-drawing-accent: color-mix(
          in srgb,
          var(--uui-palette-maroon-flush, #df2a5d) 25%,
          var(--uui-palette-spanish-pink, #ffe8e6)
        );
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: var(--uui-size-space-4);
        padding: var(--uui-size-space-6) var(--uui-size-space-5) var(--uui-size-layout-2);
        text-align: center;
      }

      svg {
        width: 190px;
        height: 150px;
      }

      strong {
        font-size: 20px;
        line-height: 1.3;
      }

      p {
        max-width: 52ch;
        margin: var(--uui-size-space-2) 0 0;
      }

      .ground {
        fill: var(--uui-color-surface-emphasis);
      }

      .bin {
        fill: var(--uui-color-selected);
      }

      .bin-shade {
        fill: color-mix(in srgb, var(--uui-color-selected) 72%, black);
      }

      .ribs,
      .lid-handle {
        fill: none;
        stroke: var(--cleanup-drawing-accent);
        stroke-linecap: round;
        stroke-width: 4;
      }

      .lid-handle {
        stroke-width: 6;
      }

      .lid {
        fill: var(--cleanup-drawing-accent);
      }

      .sparkles {
        fill: var(--uui-palette-maroon-flush, #df2a5d);
      }

      .lens {
        fill: color-mix(in srgb, var(--uui-color-surface) 82%, transparent);
        stroke: var(--uui-palette-maroon-flush, #df2a5d);
        stroke-width: 6;
      }

      .handle {
        fill: none;
        stroke: var(--uui-palette-maroon-flush, #df2a5d);
        stroke-linecap: round;
        stroke-width: 9;
      }

      .shine {
        fill: none;
        stroke: var(--cleanup-drawing-accent);
        stroke-linecap: round;
        stroke-width: 3;
      }

      .magnifier[data-working] {
        animation: look 3.2s ease-in-out infinite alternate;
      }

      @keyframes look {
        from {
          transform: translate(0, 0);
        }
        50% {
          transform: translate(-46px, 14px);
        }
        to {
          transform: translate(-60px, -22px);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .magnifier[data-working] {
          animation: none;
        }
      }
    `,
  ];
}

export default UmbracoCommunityCleanupEmptyStateElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-empty-state": UmbracoCommunityCleanupEmptyStateElement;
  }
}
