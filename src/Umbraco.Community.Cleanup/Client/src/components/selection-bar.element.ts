import { css, customElement, html, nothing, property, state } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { formatBytes } from "@umbraco-cms/backoffice/utils";

export interface CleanupProgress {
  term: string;
  done: number;
  total: number;
  needsOpenPage: boolean;
}

@customElement("umbraco-community-cleanup-selection-bar")
export class UmbracoCommunityCleanupSelectionBarElement extends UmbLitElement {
  @property({ type: Number })
  count = 0;

  @property({ type: Number })
  countOnOtherPages = 0;

  @property({ type: Number })
  bytes = 0;

  @property({ type: Boolean })
  disabled = false;

  @property({ attribute: false })
  progress?: CleanupProgress;

  // What the bar shows while it slides away
  @state()
  private _shown?: { count: number; countOnOtherPages: number; bytes: number; progress?: CleanupProgress };

  get #isOpen() {
    return this.count > 0 || this.progress !== undefined;
  }

  override willUpdate(changedProperties: Map<PropertyKey, unknown>) {
    super.willUpdate(changedProperties);
    if (!this.#isOpen) {
      return;
    }

    this._shown = {
      count: this.count,
      countOnOtherPages: this.countOnOtherPages,
      bytes: this.bytes,
      progress: this.progress,
    };
  }

  #clear() {
    this.dispatchEvent(new CustomEvent("clear-selection"));
  }

  #countText(key: string, count: number) {
    return this.localize.term(key, count, this.localize.number(count));
  }

  #renderProgress(progress: CleanupProgress) {
    const text = this.localize.term(
      progress.term,
      this.localize.number(progress.done),
      this.localize.number(progress.total),
    );

    return html`
      <div class="fill" style="width: ${(progress.done / Math.max(1, progress.total)) * 100}%"></div>
      <strong class="info">${text}</strong>
      ${progress.needsOpenPage
        ? html`<span class="hint">${this.localize.term("umbracoCommunityCleanup_keepPageOpen")}</span>`
        : nothing}
    `;
  }

  #renderSelection(count: number, countOnOtherPages: number, bytes: number) {
    return html`
      <span class="info">
        <strong>${this.#countText("umbracoCommunityCleanup_selected", count)}</strong>
        ${countOnOtherPages > 0
          ? html`<span>${this.#countText("umbracoCommunityCleanup_selectedOnOtherPages", countOnOtherPages)}</span>`
          : nothing}
        ${bytes > 0 ? html`<span>${formatBytes(bytes, { culture: this.localize.lang() })}</span>` : nothing}
      </span>
      <uui-button
        compact
        class="clear"
        look="secondary"
        label=${this.localize.term("umbracoCommunityCleanup_clearSelection")}
        ?disabled=${this.disabled}
        @click=${this.#clear}></uui-button>
    `;
  }

  override render() {
    const shown = this._shown;
    const hasProgress = shown?.progress !== undefined;

    return html`
      <div class="space" ?data-open=${this.#isOpen} ?inert=${!this.#isOpen}>
        <div class="clip">
          <div class="bar" ?data-progress=${hasProgress}>
            <div class="text" role="status">
              ${shown?.progress
                ? this.#renderProgress(shown.progress)
                : this.#renderSelection(shown?.count ?? 0, shown?.countOnOtherPages ?? 0, shown?.bytes ?? 0)}
            </div>
            <div class="actions" ?hidden=${hasProgress}><slot></slot></div>
          </div>
        </div>
      </div>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
        flex: none;
      }

      .space {
        display: grid;
        grid-template-rows: 0fr;
        visibility: hidden;
        transition:
          grid-template-rows 200ms cubic-bezier(0.2, 0, 1, 0.9),
          visibility 0s 200ms;
      }

      .space[data-open] {
        grid-template-rows: 1fr;
        visibility: visible;
        transition:
          grid-template-rows 240ms cubic-bezier(0, 0, 0.38, 0.9),
          visibility 0s;
      }

      .clip {
        min-height: 0;
        overflow: hidden;
      }

      .bar {
        position: relative;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--uui-size-space-3) var(--uui-size-space-5);
        box-sizing: border-box;
        min-height: 58px;
        padding: var(--uui-size-space-3) var(--uui-size-layout-1);
        background-color: var(--uui-color-selected);
        color: var(--uui-color-selected-contrast);
        --uui-focus-outline-color: var(--uui-color-selected-contrast);
      }

      .text {
        display: flex;
        flex: 1 1 auto;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--uui-size-space-3) var(--uui-size-space-5);
        font-variant-numeric: tabular-nums;
      }

      .info {
        position: relative;
        display: inline-flex;
        flex-wrap: wrap;
        gap: 0 var(--uui-size-space-5);
      }

      .hint {
        position: relative;
        margin-left: auto;
      }

      .clear {
        --uui-button-background-color: color-mix(in srgb, var(--uui-color-selected-contrast) 16%, transparent);
        --uui-button-background-color-hover: color-mix(in srgb, var(--uui-color-selected-contrast) 28%, transparent);
        --uui-button-contrast: var(--uui-color-selected-contrast);
        --uui-button-contrast-hover: var(--uui-color-selected-contrast);
        --uui-button-padding-left-factor: 2;
        --uui-button-padding-right-factor: 2;
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: var(--uui-size-space-3);
      }

      .actions[hidden] {
        display: none;
      }

      .fill {
        position: absolute;
        inset: 0 auto 0 0;
        background-color: color-mix(in srgb, var(--uui-color-selected-contrast) 20%, transparent);
        transition: width 250ms cubic-bezier(0.2, 0, 0.38, 0.9);
      }

      .bar[data-progress]::after {
        content: "";
        position: absolute;
        inset: auto 0 0 0;
        height: 3px;
        background: linear-gradient(90deg, transparent, var(--uui-color-selected-contrast), transparent) 0 0 / 30% 100% no-repeat;
        opacity: 0.7;
        animation: working 1.6s linear infinite;
      }

      @keyframes working {
        from {
          background-position: -45% 0;
        }
        to {
          background-position: 145% 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .space,
        .space[data-open],
        .fill {
          transition: none;
        }

        .bar[data-progress]::after {
          animation: none;
          content: none;
        }
      }
    `,
  ];
}

export default UmbracoCommunityCleanupSelectionBarElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-selection-bar": UmbracoCommunityCleanupSelectionBarElement;
  }
}
