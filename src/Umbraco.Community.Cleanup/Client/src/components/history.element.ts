import { css, customElement, html, nothing, property, query, state } from "@umbraco-cms/backoffice/external/lit";
import type { UUIPopoverContainerElement } from "@umbraco-cms/backoffice/external/uui";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { tryExecute } from "@umbraco-cms/backoffice/resources";
import { formatBytes } from "@umbraco-cms/backoffice/utils";
import { changeStyles } from "./change-styles.js";
import { changeKind } from "./change.element.js";

export interface CleanupHistoryItem {
  finished: string;
  itemCount: number;
  /** Undefined for the first analysis */
  change?: number | null;
  /** How many items were deleted, moved or removed here since the analysis before this one */
  removedCount: number;
  totalFileSize?: number | null;
}

export type CleanupHistoryLoader = () => Promise<{ data?: { items: Array<CleanupHistoryItem> } }>;

/** A button that opens the list of the past analyses. */
@customElement("umbraco-community-cleanup-history")
export class UmbracoCommunityCleanupHistoryElement extends UmbLitElement {
  @property({ attribute: false })
  load!: CleanupHistoryLoader;

  /** The end of the last analysis: an open list loads again when it changes */
  @property()
  lastFinished = "";

  @state()
  private _isOpen = false;

  @state()
  private _items?: Array<CleanupHistoryItem>;

  @state()
  private _loadFailed = false;

  @query("#history")
  private _popover?: UUIPopoverContainerElement;

  #request = 0;

  override updated(changedProperties: Map<PropertyKey, unknown>) {
    super.updated(changedProperties);
    if (changedProperties.has("lastFinished") && this._isOpen) {
      this.#loadItems();
    }
  }

  async #loadItems() {
    this.#request++;
    const request = this.#request;
    this._loadFailed = false;

    const { data } = await tryExecute(this, this.load(), { disableNotifications: true });
    if (request !== this.#request) {
      return;
    }

    this._items = data?.items;
    this._loadFailed = !data;
  }

  #onBeforeToggle(event: ToggleEvent) {
    if (event.newState === "open") {
      this._items = undefined;
      this._isOpen = true;
      this.#loadItems();
    }
  }

  async #onToggle(event: ToggleEvent) {
    if (event.newState !== "open") {
      this._isOpen = false;
      return;
    }

    await this.updateComplete;
    this.shadowRoot?.querySelector<HTMLElement>(".panel")?.focus();
  }

  #onKeydown(event: KeyboardEvent) {
    if (event.key !== "Escape") {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this._popover?.hidePopover();
    this.shadowRoot?.querySelector<HTMLElement>("#main")?.focus();
  }

  // Tab out of the open list closes it. The button is left out: its own click closes the list.
  #onFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as HTMLElement | null;
    if (next && next.id !== "main" && !this._popover?.contains(next)) {
      this._popover?.hidePopover();
    }
  }

  #renderChange(change?: number | null) {
    if (change === undefined || change === null) {
      return html`<span class="none">–</span>`;
    }

    const kind = changeKind(change);
    if (kind === "same") {
      return html`<span class="change same">0</span>`;
    }

    return html`
      <span class="change ${kind}">
        <span class="arrow" aria-hidden="true">${kind === "more" ? "▲" : "▼"}</span>
        ${kind === "more" ? "+" : "\u2212"}${this.localize.number(Math.abs(change))}
      </span>
    `;
  }

  #renderItem(item: CleanupHistoryItem, hasSizes: boolean) {
    const isFirst = item.change === undefined || item.change === null;
    const size = formatBytes(item.totalFileSize ?? 0, { culture: this.localize.lang() });

    return html`
      <tr>
        <td>${this.localize.date(item.finished, { dateStyle: "medium", timeStyle: "short" })}</td>
        <td class="number">${this.localize.number(item.itemCount)}</td>
        <td class="number">${this.#renderChange(item.change)}</td>
        <td class="number">
          ${isFirst ? html`<span class="none">–</span>` : this.localize.number(item.removedCount)}
        </td>
        ${hasSizes ? html`<td class="number">${size}</td>` : nothing}
      </tr>
    `;
  }

  #renderPanel() {
    if (this._loadFailed) {
      return html`<p>${this.localize.term("umbracoCommunityCleanup_historyFailed")}</p>`;
    }

    if (!this._items) {
      return html`<p>${this.localize.term("umbracoCommunityCleanup_optionsLoading")}</p>`;
    }

    const hasSizes = this._items.some((item) => item.totalFileSize !== undefined && item.totalFileSize !== null);

    return html`
      <table>
        <thead>
          <tr>
            <th scope="col">${this.localize.term("umbracoCommunityCleanup_historyDate")}</th>
            <th scope="col" class="number">${this.localize.term("umbracoCommunityCleanup_historyItems")}</th>
            <th scope="col" class="number">${this.localize.term("umbracoCommunityCleanup_historyChange")}</th>
            <th scope="col" class="number">${this.localize.term("umbracoCommunityCleanup_historyRemoved")}</th>
            ${hasSizes
              ? html`<th scope="col" class="number">${this.localize.term("umbracoCommunityCleanup_historySize")}</th>`
              : nothing}
          </tr>
        </thead>
        <tbody>
          ${this._items.map((item) => this.#renderItem(item, hasSizes))}
        </tbody>
      </table>
    `;
  }

  override render() {
    const label = this.localize.term("umbracoCommunityCleanup_history");

    return html`
      <uui-button id="main" compact look="default" label=${label} popovertarget="history"></uui-button>
      <uui-popover-container
        id="history"
        placement="bottom-end"
        margin="6"
        @beforetoggle=${this.#onBeforeToggle}
        @toggle=${this.#onToggle}
        @keydown=${this.#onKeydown}
        @focusout=${this.#onFocusOut}>
        ${this._isOpen
          ? html`
              <div class="popup">
                <div class="panel" role="dialog" aria-label=${label} tabindex="0">${this.#renderPanel()}</div>
                <p class="note">${this.localize.term("umbracoCommunityCleanup_historyNote")}</p>
              </div>
            `
          : nothing}
      </uui-popover-container>
    `;
  }

  static override styles = [
    changeStyles,
    css`
      uui-button {
        --uui-button-font-weight: 700;
        --uui-button-padding-left-factor: 2;
        --uui-button-padding-right-factor: 2;
      }

      .popup {
        max-width: min(560px, calc(100vw - 24px));
        border: 1px solid var(--uui-color-border);
        border-radius: var(--uui-border-radius);
        background-color: var(--uui-color-surface);
        color: var(--uui-color-text);
        box-shadow: var(--uui-shadow-depth-3);
      }

      .panel {
        max-height: 340px;
        overflow: auto;
      }

      .panel:focus-visible {
        outline: 2px solid var(--uui-color-focus);
        outline-offset: -2px;
      }

      p {
        margin: 0;
        padding: 12px 17px;
      }

      .note {
        padding: 8px 17px 10px;
        border-top: 1px solid var(--uui-color-divider);
        color: var(--uui-color-text-alt);
        font-size: var(--uui-type-small-size);
      }

      table {
        width: 100%;
        border-collapse: collapse;
        font-variant-numeric: tabular-nums;
      }

      th,
      td {
        padding: 7px 17px;
        text-align: start;
        white-space: nowrap;
      }

      th {
        position: sticky;
        top: 0;
        background-color: var(--uui-color-surface);
        box-shadow: inset 0 -1px 0 var(--uui-color-divider);
      }

      tbody tr + tr td {
        border-top: 1px solid var(--uui-color-divider);
      }

      .number {
        text-align: end;
      }

      .arrow {
        font-size: 0.75em;
      }
    `,
  ];
}

export default UmbracoCommunityCleanupHistoryElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-history": UmbracoCommunityCleanupHistoryElement;
  }
}
