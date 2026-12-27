import { css, customElement, html, nothing, property, state } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { tryExecute } from "@umbraco-cms/backoffice/resources";
import { formatBytes } from "@umbraco-cms/backoffice/utils";
import type { CleanupAnalysisChangeDetail, CleanupAnalysisStatus } from "../components/analysis-status.element.js";
import type { CleanupOverviewTab, CleanupOverviewTotal } from "./overview-tabs.js";
import "../components/analysis-status.element.js";
import "../components/change.element.js";
import "./tab-icon.element.js";

/** One tab on the overview: how much it lists and when that was checked. */
@customElement("umbraco-community-cleanup-overview-card")
export class UmbracoCommunityCleanupOverviewCardElement extends UmbLitElement {
  @property({ attribute: false })
  tab!: CleanupOverviewTab;

  @property()
  label = "";

  @property()
  href = "";

  @state()
  private _total?: CleanupOverviewTotal;

  @state()
  private _loadFailed = false;

  @state()
  private _status?: CleanupAnalysisStatus;

  #request = 0;

  override connectedCallback() {
    super.connectedCallback();
    this.#loadTotal();
  }

  async #loadTotal() {
    this.#request++;
    const request = this.#request;
    this._total = undefined;
    this._loadFailed = false;

    const { data } = await tryExecute(this, this.tab.loadTotal(), { disableNotifications: true });
    if (request !== this.#request) {
      return;
    }

    this._total = data;
    this._loadFailed = !data;
  }

  #onAnalysisChange(event: CustomEvent<CleanupAnalysisChangeDetail>) {
    this._status = event.detail.status;
    if (event.detail.hasFinished) {
      this.#loadTotal();
    }
  }

  #renderNumber() {
    const isFirstRun = this._status !== undefined && !this._status.lastAnalysisFinished;
    if (isFirstRun || this._loadFailed) {
      return html`<span class="number none" aria-hidden="true">–</span>`;
    }

    // Before the first analysis has finished the total is 0, so it has to wait for the state
    const isWaiting = this.tab.loadAnalysis !== undefined && !this._status;
    if (!this._total || isWaiting) {
      return html`<span class="number" aria-hidden="true"><span class="placeholder"></span></span>`;
    }

    return html`<span class="number">${this.localize.number(this._total.total)}</span>`;
  }

  #renderDetail() {
    if (this._loadFailed) {
      return html`<span>${this.localize.term("umbracoCommunityCleanup_overviewNumberFailed")}</span>`;
    }

    if (!this._total?.totalFileSize) {
      return nothing;
    }

    const size = formatBytes(this._total.totalFileSize, { culture: this.localize.lang() });

    return html`<span>${this.localize.term("umbracoCommunityCleanup_overviewCanBeFreed", size)}</span>`;
  }

  #renderChange() {
    return html`
      <umbraco-community-cleanup-change
        short
        .count=${this._total?.total}
        .previous=${this._status?.history?.previous}
        .unitTerm=${this.tab.changeUnitTerm ?? ""}></umbraco-community-cleanup-change>
    `;
  }

  #renderStatus() {
    const isLiveTabFailed = this._loadFailed && this.tab.loadAnalysis === undefined;
    if (isLiveTabFailed) {
      return nothing;
    }

    return html`
      <umbraco-community-cleanup-analysis-status
        display="line"
        .load=${this.tab.loadAnalysis}
        @analysis-change=${this.#onAnalysisChange}></umbraco-community-cleanup-analysis-status>
    `;
  }

  override render() {
    return html`
      <a href=${this.href}>
        <umbraco-community-cleanup-tab-icon .icon=${this.tab.icon}></umbraco-community-cleanup-tab-icon>
        ${this.#renderNumber()}
        <strong>${this.label}</strong>
        ${this.#renderDetail()}
        ${this.#renderChange()}
        ${this.#renderStatus()}
      </a>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
      }

      a {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-space-1);
        box-sizing: border-box;
        height: 100%;
        min-height: 212px;
        padding: var(--uui-size-space-5);
        border: 1px solid var(--uui-color-divider-standalone);
        border-radius: calc(var(--uui-border-radius) * 2);
        background-color: var(--uui-color-surface);
        color: var(--uui-color-text);
        text-decoration: none;
        transition:
          transform 150ms cubic-bezier(0.2, 0, 0.38, 0.9),
          box-shadow 150ms;
      }

      a:hover {
        box-shadow: var(--uui-shadow-depth-3);
        transform: translateY(-2px);
      }

      a:hover strong {
        text-decoration: underline;
      }

      a:focus-visible {
        outline: 2px solid var(--uui-color-focus);
        outline-offset: 2px;
      }

      umbraco-community-cleanup-tab-icon {
        margin-bottom: var(--uui-size-space-3);
        transition: transform 150ms cubic-bezier(0.2, 0, 0.38, 0.9);
      }

      a:hover umbraco-community-cleanup-tab-icon {
        transform: rotate(-4deg) scale(1.06);
      }

      .number {
        display: block;
        min-height: 40px;
        font-size: 34px;
        font-weight: 900;
        line-height: 40px;
        letter-spacing: -0.02em;
        font-variant-numeric: tabular-nums;
      }

      .number.none {
        opacity: 0.5;
      }

      .placeholder {
        display: inline-block;
        width: 96px;
        height: 26px;
        border-radius: 13px;
        background: linear-gradient(
            90deg,
            var(--uui-color-surface-emphasis) 25%,
            var(--uui-color-border) 50%,
            var(--uui-color-surface-emphasis) 75%
          )
          0 0 / 300% 100%;
        animation: shimmer 1.3s linear infinite;
      }

      umbraco-community-cleanup-analysis-status {
        margin-top: auto;
        padding-top: var(--uui-size-space-3);
      }

      @keyframes shimmer {
        from {
          background-position: 100% 0;
        }
        to {
          background-position: 0 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        a,
        umbraco-community-cleanup-tab-icon {
          transition: none;
        }

        a:hover,
        a:hover umbraco-community-cleanup-tab-icon {
          transform: none;
        }

        .placeholder {
          animation: none;
        }
      }
    `,
  ];
}

export default UmbracoCommunityCleanupOverviewCardElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-overview-card": UmbracoCommunityCleanupOverviewCardElement;
  }
}
