import { css, customElement, html, nothing, property } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { changeStyles } from "./change-styles.js";

export interface CleanupPreviousAnalysis {
  finished: string;
  itemCount: number;
  /** How many items were deleted, moved or removed here since then */
  removedCount: number;
}

export type CleanupChangeKind = "more" | "less" | "same";

export function changeKind(change: number): CleanupChangeKind {
  if (change === 0) {
    return "same";
  }

  return change > 0 ? "more" : "less";
}

/** "▲ +120 files since 1 Dec 2026": how much the number of a tab has changed since the analysis before the last one. */
@customElement("umbraco-community-cleanup-change")
export class UmbracoCommunityCleanupChangeElement extends UmbLitElement {
  /** The number on the page. Undefined when it can't be compared, for example with other filters. */
  @property({ type: Number })
  count?: number;

  @property({ attribute: false })
  previous?: CleanupPreviousAnalysis | null;

  /** The dictionary key of the word for what is counted: file or files, page or pages */
  @property()
  unitTerm = "";

  @property({ type: Boolean })
  short = false;

  // Without the unit it is not clear what has changed: next to the size of the files "−6" looks like a size
  #changeText(change: number) {
    if (change === 0) {
      return this.localize.term("umbracoCommunityCleanup_noChange");
    }

    const sign = change > 0 ? "+" : "\u2212";
    const count = Math.abs(change);

    return `${sign}${this.localize.number(count)} ${this.localize.term(this.unitTerm, count)}`;
  }

  // Two analyses on one day would both say the same date, so today shows the time
  #sinceText(finished: string) {
    const isToday = new Date(finished).toDateString() === new Date().toDateString();
    const since = this.localize.date(finished, isToday ? { timeStyle: "short" } : { dateStyle: "medium" });

    return this.localize.term("umbracoCommunityCleanup_changeSince", since);
  }

  #renderRemoved(removedCount: number) {
    if (this.short || removedCount === 0) {
      return nothing;
    }

    const text = this.localize.term(
      "umbracoCommunityCleanup_changeRemoved",
      removedCount,
      this.localize.number(removedCount),
    );

    return html`<span class="removed">· ${text}</span>`;
  }

  override render() {
    if (this.count === undefined || !this.previous) {
      return nothing;
    }

    const change = this.count - this.previous.itemCount;
    const kind = changeKind(change);
    const title = this.localize.term(
      "umbracoCommunityCleanup_changeHint",
      this.localize.number(this.previous.itemCount),
      this.localize.date(this.previous.finished, { dateStyle: "medium", timeStyle: "short" }),
    );

    return html`
      <span title=${title}>
        <span class="change ${kind}">
          ${kind === "same" ? nothing : html`<span class="arrow" aria-hidden="true">${kind === "more" ? "▲" : "▼"}</span>`}
          ${this.#changeText(change)}
        </span>
        <span class="since">${this.#sinceText(this.previous.finished)}</span>
        ${this.#renderRemoved(this.previous.removedCount)}
      </span>
    `;
  }

  static override styles = [
    changeStyles,
    css`
      :host {
        display: block;
      }

      .arrow {
        font-size: 0.75em;
        line-height: 1;
      }

      .since,
      .removed {
        color: var(--uui-color-text-alt);
        white-space: nowrap;
      }
    `,
  ];
}

export default UmbracoCommunityCleanupChangeElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-change": UmbracoCommunityCleanupChangeElement;
  }
}
