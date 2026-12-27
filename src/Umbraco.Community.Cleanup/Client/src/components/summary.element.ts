import { css, customElement, html, property, state } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { hasMotion } from "./motion.js";

type Numbers = { count: number; bytes: number };

const DURATION = 500;

@customElement("umbraco-community-cleanup-summary")
export class UmbracoCommunityCleanupSummaryElement extends UmbLitElement {
  @property({ type: Number })
  count?: number;

  @property({ type: Number })
  bytes = 0;

  @property({ attribute: false })
  unitText: (count: number, bytes: number) => string = () => "";

  @state()
  private _shown?: Numbers;

  #frame?: number;

  override willUpdate(changedProperties: Map<PropertyKey, unknown>) {
    super.willUpdate(changedProperties);
    if (!changedProperties.has("count") && !changedProperties.has("bytes")) {
      return;
    }

    this.#stop();
    if (this.count === undefined) {
      this._shown = undefined;
      return;
    }

    const target = { count: this.count, bytes: this.bytes };
    if (!this._shown || !hasMotion()) {
      this._shown = target;
      return;
    }

    this.#countTo(this._shown, target);
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#stop();
    if (this.count !== undefined) {
      this._shown = { count: this.count, bytes: this.bytes };
    }
  }

  #countTo(from: Numbers, to: Numbers) {
    const start = performance.now();
    const step = (now: number) => {
      const part = Math.min(1, Math.max(0, (now - start) / DURATION));
      const eased = 1 - (1 - part) ** 3;
      this._shown = {
        count: Math.round(from.count + (to.count - from.count) * eased),
        bytes: from.bytes + (to.bytes - from.bytes) * eased,
      };
      this.#frame = part < 1 ? window.requestAnimationFrame(step) : undefined;
    };

    this.#frame = window.requestAnimationFrame(step);
  }

  #stop() {
    if (this.#frame !== undefined) {
      window.cancelAnimationFrame(this.#frame);
      this.#frame = undefined;
    }
  }

  override render() {
    if (!this._shown || this.count === undefined) {
      return html`<div class="number" aria-hidden="true">&nbsp;</div>`;
    }

    return html`
      <div class="number" aria-hidden="true">
        ${this.localize.number(this._shown.count)}
        <small>${this.unitText(this._shown.count, this._shown.bytes)}</small>
      </div>
      <span class="for-screen-reader">
        ${this.localize.number(this.count)} ${this.unitText(this.count, this.bytes)}
      </span>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
        position: relative;
      }

      .number {
        font-size: 40px;
        font-weight: 900;
        line-height: 1.1;
        letter-spacing: -0.02em;
        font-variant-numeric: tabular-nums;
      }

      small {
        font-size: 18px;
        font-weight: 700;
        letter-spacing: 0;
      }

      .for-screen-reader {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
    `,
  ];
}

export default UmbracoCommunityCleanupSummaryElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-summary": UmbracoCommunityCleanupSummaryElement;
  }
}
