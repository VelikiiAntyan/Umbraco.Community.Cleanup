import { css, customElement, html, nothing, property, repeat, svg } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { UmbChangeEvent } from "@umbraco-cms/backoffice/event";
import { DEFAULT_PAGE_SIZE, PAGE_SIZES } from "../constants.js";

const MAX_PAGES_ON_EACH_SIDE = 5;

const ARROWS = {
  first: svg`<path d="M8 3 3 8l5 5M13 3 8 8l5 5" />`,
  previous: svg`<path d="M10 3 5 8l5 5" />`,
  next: svg`<path d="m6 3 5 5-5 5" />`,
  last: svg`<path d="m3 3 5 5-5 5M8 3l5 5-5 5" />`,
};

/** The paging under a table. It draws its own buttons, so only the theme colours come from Umbraco. */
@customElement("umbraco-community-cleanup-pager")
export class UmbracoCommunityCleanupPagerElement extends UmbLitElement {
  @property({ type: Number })
  total = 0;

  @property({ type: Number })
  page = 1;

  @property({ type: Number })
  pageSize = DEFAULT_PAGE_SIZE;

  #goToPage(page: number) {
    if (page === this.page) {
      return;
    }

    this.page = page;
    this.dispatchEvent(new UmbChangeEvent());
  }

  #onPageInputChange(event: Event, totalPages: number) {
    const input = event.target as HTMLInputElement;
    const typedPage = Math.round(Number(input.value));
    const isNumber = input.value.trim() !== "" && Number.isFinite(typedPage);
    if (!isNumber) {
      input.value = String(this.page);
      return;
    }

    const page = Math.min(Math.max(typedPage, 1), totalPages);
    input.value = String(page);
    this.#goToPage(page);
  }

  #onPageSizeChange(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.pageSize = Number(select.value);
    this.page = 1;
    this.dispatchEvent(new UmbChangeEvent());
  }

  #renderDots() {
    return html`<span class="dots" aria-hidden="true">…</span>`;
  }

  #renderArrow(arrow: keyof typeof ARROWS, label: string, page: number, disabled: boolean) {
    return html`<button
      type="button"
      title=${label}
      aria-label=${label}
      ?disabled=${disabled}
      @click=${() => this.#goToPage(page)}>
      <svg viewBox="0 0 16 16" aria-hidden="true">${ARROWS[arrow]}</svg>
    </button>`;
  }

  #renderPageButton(page: number) {
    const isCurrent = page === this.page;

    return html`<button
      type="button"
      class="page"
      tabindex=${isCurrent ? "-1" : "0"}
      aria-current=${isCurrent ? "page" : nothing}
      aria-label=${this.localize.term("umbracoCommunityCleanup_pagerGoToPage", page)}
      @click=${() => this.#goToPage(page)}>
      ${page}
    </button>`;
  }

  #renderPagination(totalPages: number) {
    const firstVisiblePage = Math.max(1, this.page - MAX_PAGES_ON_EACH_SIDE);
    const lastVisiblePage = Math.min(totalPages, this.page + MAX_PAGES_ON_EACH_SIDE);

    const visiblePages: Array<number> = [];
    for (let page = firstVisiblePage; page <= lastVisiblePage; page++) {
      visiblePages.push(page);
    }

    const isFirstPage = this.page <= 1;
    const isLastPage = this.page >= totalPages;

    return html`
      <nav aria-label=${this.localize.term("umbracoCommunityCleanup_pagerPage")}>
        <span class="group">
          ${this.#renderArrow("first", this.localize.term("umbracoCommunityCleanup_pagerFirst"), 1, isFirstPage)}
          ${this.#renderArrow(
            "previous",
            this.localize.term("umbracoCommunityCleanup_pagerPrevious"),
            this.page - 1,
            isFirstPage,
          )}
          ${firstVisiblePage > 1 ? this.#renderDots() : nothing}
        </span>
        ${repeat(
          visiblePages,
          (page) => page,
          (page) => this.#renderPageButton(page),
        )}
        <span class="group">
          ${lastVisiblePage < totalPages ? this.#renderDots() : nothing}
          ${this.#renderArrow(
            "next",
            this.localize.term("umbracoCommunityCleanup_pagerNext"),
            this.page + 1,
            isLastPage,
          )}
          ${this.#renderArrow("last", this.localize.term("umbracoCommunityCleanup_pagerLast"), totalPages, isLastPage)}
        </span>
      </nav>
    `;
  }

  #renderPageInput(totalPages: number) {
    return html`
      <label>
        ${this.localize.term("umbracoCommunityCleanup_pagerPage")}
        <input
          type="number"
          min="1"
          max=${totalPages}
          aria-label=${this.localize.term("umbracoCommunityCleanup_pagerGoTo")}
          .value=${String(this.page)}
          @change=${(event: Event) => this.#onPageInputChange(event, totalPages)} />
        ${this.localize.term("umbracoCommunityCleanup_pagerOf", this.localize.number(totalPages))}
      </label>
    `;
  }

  #renderPageSize() {
    const label = this.localize.term("umbracoCommunityCleanup_pageSize");

    return html`
      <label>
        ${label}
        <select aria-label=${label} @change=${this.#onPageSizeChange}>
          ${PAGE_SIZES.map(
            (size) => html`<option value=${size} .selected=${size === this.pageSize}>${size}</option>`,
          )}
        </select>
      </label>
    `;
  }

  override render() {
    if (this.total === 0) {
      return nothing;
    }

    const totalPages = Math.ceil(this.total / this.pageSize);

    return html`
      <div class="pager">
        ${totalPages > 1 ? this.#renderPagination(totalPages) : nothing}
        <div class="controls">
          ${totalPages > 1 ? this.#renderPageInput(totalPages) : nothing} ${this.#renderPageSize()}
        </div>
      </div>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
        font-variant-numeric: tabular-nums;
      }

      .pager {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--uui-size-space-4) var(--uui-size-space-6);
        margin-top: var(--uui-size-space-5);
      }

      nav {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 2px;
      }

      .group {
        display: inline-flex;
        align-items: center;
        gap: 2px;
      }

      button,
      input,
      select {
        box-sizing: border-box;
        height: var(--uui-size-11);
        margin: 0;
        border: 1px solid var(--uui-color-border);
        border-radius: var(--uui-size-3); /* --uui-border-radius is only 3px in the backoffice, which looks square */
        background-color: var(--uui-color-surface);
        color: var(--uui-color-text);
        font: inherit;
        font-variant-numeric: inherit;
        transition: border-color 120ms;
      }

      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: var(--uui-size-11);
        padding: 0 var(--uui-size-2);
        border-color: transparent;
        background: none;
        color: var(--uui-color-interactive);
        cursor: pointer;
      }

      button:hover {
        border-color: var(--uui-color-interactive-emphasis);
        color: var(--uui-color-interactive-emphasis);
      }

      button:disabled {
        border-color: transparent;
        color: var(--uui-color-disabled-contrast);
        cursor: default;
      }

      .page[aria-current] {
        border-color: transparent;
        background-color: var(--cleanup-tint);
        color: var(--uui-color-text);
        font-weight: 700;
        cursor: default;
      }

      svg {
        width: 16px;
        height: 16px;
        fill: none;
        stroke: currentColor;
        stroke-width: 1.75;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      :host(:dir(rtl)) svg {
        transform: scaleX(-1);
      }

      .dots {
        min-width: 24px;
        color: var(--uui-color-text-alt);
        text-align: center;
      }

      .controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--uui-size-space-3) var(--uui-size-space-5);
        margin-inline-start: auto;
      }

      label {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-3);
      }

      input,
      select {
        color-scheme: var(--uui-color-scheme, normal);
      }

      input {
        width: 86px;
        padding: 0 var(--uui-size-3);
      }

      select {
        padding: 0 var(--uui-size-2);
        cursor: pointer;
      }

      input:hover,
      select:hover {
        border-color: var(--uui-color-border-emphasis);
      }

      button:focus-visible,
      input:focus-visible,
      select:focus-visible {
        outline: 2px solid var(--uui-color-focus);
      }

      @media (forced-colors: active) {
        .page[aria-current] {
          border-color: Highlight;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        button,
        input,
        select {
          transition: none;
        }
      }
    `,
  ];
}

export default UmbracoCommunityCleanupPagerElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-pager": UmbracoCommunityCleanupPagerElement;
  }
}
