import { css, customElement, html, property } from "@umbraco-cms/backoffice/external/lit";
import type { TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";

/** The icon of a tab on its pink tile, in the menu, on the overview card and in the title of the tab. */
@customElement("umbraco-community-cleanup-tab-icon")
export class UmbracoCommunityCleanupTabIconElement extends UmbLitElement {
  /** What goes into an <svg> of 32 x 32 */
  @property({ attribute: false })
  icon?: TemplateResult;

  override render() {
    return html`<svg viewBox="0 0 32 32" aria-hidden="true">${this.icon}</svg>`;
  }

  static override styles = [
    css`
      /* The pink of the light theme, in every theme: --uui-color-current is blue in the dark one */
      :host {
        --tile-color: #f5c1bc;
        display: grid;
        flex: none;
        place-items: center;
        width: 52px;
        height: 52px;
        border-radius: 25%;
        background-color: var(--tile-color);
        color: #1b264f;
        /* With a dark contrast theme of Windows the lines would be white on the white paper */
        forced-color-adjust: none;
      }

      svg {
        width: var(--drawing-size, calc(100% * 32 / 52));
        height: var(--drawing-size, calc(100% * 32 / 52));
        fill: none;
        stroke: currentColor;
        stroke-width: 1.7;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      .paper {
        fill: #fff;
      }

      .tile {
        fill: var(--tile-color);
      }

      .solid {
        fill: currentColor;
        stroke: none;
      }

      .faded {
        stroke-dasharray: 2.2 2.8;
      }
    `,
  ];
}

export default UmbracoCommunityCleanupTabIconElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-tab-icon": UmbracoCommunityCleanupTabIconElement;
  }
}
