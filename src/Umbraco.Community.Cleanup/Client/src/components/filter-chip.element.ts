import { css, customElement, html, nothing, property, query, state } from "@umbraco-cms/backoffice/external/lit";
import type { TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UUIPopoverContainerElement } from "@umbraco-cms/backoffice/external/uui";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { UmbracoCommunityCleanupCalendarElement } from "./calendar.element.js";
import { fromIsoDate } from "./dates.js";
import { pathText, renderPath, splitPath } from "./names.js";
import "./calendar.element.js";

export type CleanupOption = {
  name: string;
  value: string;
  /** How many items the option has, shown next to it */
  count?: number;
};

interface CleanupFilterBase<TValue> {
  key: string;
  label: string;
  value: TValue;
  onChange: (value: TValue) => void;
}

export interface CleanupSelectFilter extends CleanupFilterBase<string> {
  type: "select";
  /** Undefined until they are loaded */
  options?: Array<CleanupOption>;
  /** Shown below the options */
  note?: string;
  /** The names of the options are paths of folders */
  hasPaths?: boolean;
}

export interface CleanupDateFilter extends CleanupFilterBase<string> {
  type: "date";
  min?: string;
  max?: string;
}

export interface CleanupTextFilter extends CleanupFilterBase<string> {
  type: "text";
}

export interface CleanupToggleFilter extends CleanupFilterBase<boolean> {
  type: "toggle";
}

export type CleanupFilter = CleanupSelectFilter | CleanupDateFilter | CleanupTextFilter | CleanupToggleFilter;

const MIN_OPTIONS_FOR_SEARCH = 9;

const MAX_CHIP_NAMES = 3;

/** One filter: a filled chip with a remove button when it is on, a dashed chip when it is off. */
@customElement("umbraco-community-cleanup-filter-chip")
export class UmbracoCommunityCleanupFilterChipElement extends UmbLitElement {
  @property({ attribute: false })
  filter!: CleanupFilter;

  @property({ type: Boolean })
  optionsFailed = false;

  @state()
  private _isOpen = false;

  @state()
  private _search = "";

  @query("#editor")
  private _editor?: UUIPopoverContainerElement;

  #setValue(value: string) {
    if (this.filter.type !== "toggle") {
      this.filter.onChange(value);
    }
  }

  #focusMain() {
    this.shadowRoot?.querySelector<HTMLElement>("#main")?.focus();
  }

  #remove() {
    this.#setValue("");
    this.#focusMain();
  }

  #close() {
    this._editor?.hidePopover();
    this.#focusMain();
  }

  #choose(value: string) {
    this.#close();
    if (value !== this.filter.value) {
      this.#setValue(value);
    }
  }

  #onBeforeToggle(event: ToggleEvent) {
    if (event.newState === "open") {
      this._search = "";
      this._isOpen = true;
    }
  }

  async #onToggle(event: ToggleEvent) {
    if (event.newState !== "open") {
      this._isOpen = false;
      return;
    }

    await this.updateComplete;
    this.#focusEditor();
  }

  // The options can arrive after the editor was opened
  override updated(changedProperties: Map<PropertyKey, unknown>) {
    super.updated(changedProperties);
    const previous = changedProperties.get("filter") as CleanupFilter | undefined;
    const hadNoOptions = previous?.type === "select" && !previous.options;
    if (this._isOpen && hadNoOptions && this.shadowRoot?.activeElement?.id === "main") {
      this.#focusEditor();
    }
  }

  #focusEditor() {
    const calendar = this.shadowRoot?.querySelector<UmbracoCommunityCleanupCalendarElement>(
      "umbraco-community-cleanup-calendar",
    );
    if (calendar) {
      calendar.focusDay();
      return;
    }

    const field =
      this.shadowRoot?.querySelector<HTMLElement>("#search") ??
      this.shadowRoot?.querySelector<HTMLElement>('.option[aria-selected="true"]') ??
      this.shadowRoot?.querySelector<HTMLElement>(".option");
    field?.focus();
  }

  #onEditorKeydown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      this.#close();
      return;
    }

    if (this.filter.type !== "select") {
      return;
    }

    const stops = [...(this.shadowRoot?.querySelectorAll<HTMLElement>("#search, .option") ?? [])];
    const current = stops.indexOf(this.shadowRoot?.activeElement as HTMLElement);
    const isInSearch = stops[current]?.id === "search";
    let next: number | undefined;
    if (event.key === "ArrowDown") {
      next = Math.min(stops.length - 1, current + 1);
    } else if (event.key === "ArrowUp") {
      next = Math.max(0, current - 1);
    } else if (event.key === "Home" && !isInSearch) {
      next = 0;
    } else if (event.key === "End" && !isInSearch) {
      next = stops.length - 1;
    } else if (event.key === "Enter" && isInSearch && stops.length > 1) {
      event.preventDefault();
      stops[1].click();
      return;
    }

    if (next !== undefined) {
      event.preventDefault();
      stops[next]?.focus();
    }
  }

  // Tab out of the open editor closes it. The chip itself is left out: its own click closes the editor.
  #onEditorFocusOut(event: FocusEvent) {
    const next = event.relatedTarget as HTMLElement | null;
    if (next && next.id !== "main" && !this._editor?.contains(next)) {
      this._editor?.hidePopover();
    }
  }

  #renderRemove(label: string) {
    return html`
      <button
        type="button"
        class="remove"
        aria-label=${this.localize.term("umbracoCommunityCleanup_removeFilter", label)}
        @click=${this.#remove}>
        <span aria-hidden="true">×</span>
      </button>
    `;
  }

  #optionNames(option: CleanupOption, filter: CleanupSelectFilter) {
    return filter.hasPaths ? splitPath(option.name) : [option.name];
  }

  #renderOption(option: CleanupOption, filter: CleanupSelectFilter) {
    const names = this.#optionNames(option, filter);
    const hasCount = option.count !== undefined;

    return html`
      <button
        type="button"
        class="option ${hasCount ? "counted" : ""}"
        role="option"
        tabindex="-1"
        aria-selected=${option.value === filter.value ? "true" : "false"}
        title=${pathText(names)}
        @click=${() => this.#choose(option.value)}>
        <span class="name">${renderPath(names)}</span>
        ${hasCount ? html`<span class="count">${this.localize.number(option.count ?? 0)}</span>` : nothing}
      </button>
    `;
  }

  #renderOptions(filter: CleanupSelectFilter) {
    if (!filter.options) {
      const key = this.optionsFailed ? "umbracoCommunityCleanup_optionsFailed" : "umbracoCommunityCleanup_optionsLoading";

      return html`<p class="no-options">${this.localize.term(key)}</p>`;
    }

    const search = this._search.trim().toLocaleLowerCase();
    const options = search
      ? filter.options.filter((option) => option.name.toLocaleLowerCase().includes(search))
      : filter.options;

    return html`
      ${filter.options.length >= MIN_OPTIONS_FOR_SEARCH
        ? html`<input
            id="search"
            type="text"
            autocomplete="off"
            dir="auto"
            aria-label=${this.localize.term("umbracoCommunityCleanup_searchOptions")}
            placeholder=${this.localize.term("umbracoCommunityCleanup_searchOptions")}
            .value=${this._search}
            @input=${(event: Event) => (this._search = (event.target as HTMLInputElement).value)} />`
        : nothing}
      <div class="options" role="listbox" tabindex="-1" aria-label=${filter.label}>
        ${options.map((option) => this.#renderOption(option, filter))}
      </div>
      ${options.length === 0
        ? html`<p class="no-options">${this.localize.term("umbracoCommunityCleanup_noOptions")}</p>`
        : nothing}
      ${filter.note ? html`<p class="note">${filter.note}</p>` : nothing}
    `;
  }

  #renderEditor(filter: CleanupSelectFilter | CleanupDateFilter) {
    if (filter.type === "select") {
      return this.#renderOptions(filter);
    }

    return html`
      <umbraco-community-cleanup-calendar
        .value=${filter.value}
        .min=${filter.min || undefined}
        .max=${filter.max || undefined}
        @change=${(event: Event) => {
          event.stopPropagation();
          this.#choose((event.target as UmbracoCommunityCleanupCalendarElement).value);
        }}></umbraco-community-cleanup-calendar>
    `;
  }

  #valueText(filter: CleanupSelectFilter | CleanupDateFilter): TemplateResult {
    if (filter.type === "date") {
      return html`${filter.label} ${this.localize.date(fromIsoDate(filter.value), { dateStyle: "medium" })}`;
    }

    const option = filter.options?.find((x) => x.value === filter.value);

    if (!option) {
      return html`${filter.label}: …`;
    }

    const names = this.#optionNames(option, filter);

    const start = names.length > MAX_CHIP_NAMES ? "… / " : nothing;
    const path = renderPath(names.slice(-MAX_CHIP_NAMES));

    return html`${filter.label}: <span class="value" title=${pathText(names)}>${start}${path}</span>`;
  }

  #renderPicker(filter: CleanupSelectFilter | CleanupDateFilter) {
    const isOn = filter.value !== "";

    return html`
      <span class="chip ${isOn ? "on" : ""}">
        <button type="button" id="main" popovertarget="editor" aria-haspopup="dialog">
          ${isOn ? this.#valueText(filter) : html`<span aria-hidden="true">+</span> ${filter.label}`}
        </button>
        ${isOn ? this.#renderRemove(filter.label) : nothing}
      </span>
      <uui-popover-container
        id="editor"
        placement="bottom-start"
        margin="6"
        @beforetoggle=${this.#onBeforeToggle}
        @toggle=${this.#onToggle}
        @keydown=${this.#onEditorKeydown}
        @focusout=${this.#onEditorFocusOut}>
        ${this._isOpen ? html`<div class="editor">${this.#renderEditor(filter)}</div>` : nothing}
      </uui-popover-container>
    `;
  }

  #renderToggle(filter: CleanupToggleFilter) {
    return html`
      <span class="chip ${filter.value ? "on" : ""}">
        <button
          type="button"
          id="main"
          aria-pressed=${filter.value ? "true" : "false"}
          @click=${() => filter.onChange(!filter.value)}>
          ${filter.value ? nothing : html`<span aria-hidden="true">+</span>`} ${filter.label}
          ${filter.value ? html`<span class="cross" aria-hidden="true">×</span>` : nothing}
        </button>
      </span>
    `;
  }

  #renderText(filter: CleanupTextFilter) {
    return html`
      <span class="chip text ${filter.value ? "on" : ""}">
        <uui-icon name="icon-search" aria-hidden="true"></uui-icon>
        <input
          id="main"
          type="text"
          autocomplete="off"
          dir="auto"
          aria-label=${filter.label}
          placeholder=${filter.label}
          .value=${filter.value}
          @input=${(event: Event) => filter.onChange((event.target as HTMLInputElement).value)} />
        ${filter.value ? this.#renderRemove(filter.label) : nothing}
      </span>
    `;
  }

  override render() {
    switch (this.filter.type) {
      case "toggle":
        return this.#renderToggle(this.filter);
      case "text":
        return this.#renderText(this.filter);
      default:
        return this.#renderPicker(this.filter);
    }
  }

  static override styles = [
    css`
      :host {
        display: inline-flex;
        max-width: 100%;
      }

      button,
      input {
        font: inherit;
        color: inherit;
      }

      .chip {
        display: inline-flex;
        align-items: stretch;
        box-sizing: border-box;
        max-width: 100%;
        height: 34px;
        border: 1px dashed var(--uui-color-border-standalone);
        border-radius: 17px;
        color: var(--uui-color-text);
        transition: border-color 120ms;
      }

      .chip.on {
        border: 1px solid transparent;
        background-color: var(--cleanup-tint);
        animation: pop 150ms cubic-bezier(0.2, 0, 0.38, 0.9);
      }

      .chip:hover {
        border-color: var(--uui-color-selected);
      }

      .chip button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 0 14px;
        border: 0;
        border-radius: 17px;
        background: none;
        white-space: nowrap;
        cursor: pointer;
      }

      #main {
        min-width: 0;
      }

      .value {
        display: flex;
        max-width: 280px;
        white-space: pre;
      }

      /* Each name is cut at its own end. The chosen folder is the last name, so the folders above it are cut first. */
      .value bdi {
        flex-shrink: 100000;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .value bdi:last-of-type {
        flex-shrink: 1;
      }

      .chip.on:not(:has([aria-pressed])) #main {
        padding-right: 4px;
      }

      .chip .remove {
        flex: none;
        padding: 0 12px 0 6px;
      }

      .remove span,
      .cross {
        font-size: 18px;
        line-height: 1;
        opacity: 0.7;
      }

      .remove:hover span,
      #main:hover .cross {
        opacity: 1;
      }

      button:focus-visible,
      .chip.text:focus-within {
        outline: 2px solid var(--uui-color-focus);
        outline-offset: 1px;
      }

      .chip.text {
        align-items: center;
        border-style: solid;
        border-color: var(--uui-color-border);
        cursor: text;
      }

      .chip.text uui-icon {
        flex: none;
        margin-left: 12px;
      }

      .chip.text input {
        width: 200px;
        height: 100%;
        padding: 0 8px;
        border: 0;
        outline: none;
        background: none;
      }

      ::placeholder {
        color: var(--uui-color-text-alt);
        opacity: 0.8;
      }

      .editor {
        border: 1px solid var(--uui-color-border);
        border-radius: var(--uui-border-radius);
        background-color: var(--uui-color-surface);
        color: var(--uui-color-text);
        box-shadow: var(--uui-shadow-depth-3);
      }

      #search {
        display: block;
        box-sizing: border-box;
        width: calc(100% - 12px);
        height: var(--uui-size-11);
        margin: 6px 6px 0;
        padding: 0 10px;
        border: 1px solid var(--uui-color-border);
        border-radius: var(--uui-border-radius);
        background-color: var(--uui-color-surface);
      }

      #search:focus-visible {
        outline: 2px solid var(--uui-color-focus);
      }

      .options {
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        min-width: 180px;
        max-width: 420px;
        max-height: min(320px, 40vh);
        padding: 5px;
        overflow: auto;
      }

      .option {
        flex: none;
        overflow: hidden;
        padding: 7px 12px;
        border: 0;
        border-radius: var(--uui-border-radius);
        background: none;
        text-align: start;
        text-overflow: ellipsis;
        white-space: nowrap;
        cursor: pointer;
      }

      .option:hover {
        background-color: var(--uui-color-surface-emphasis);
      }

      .option:focus-visible {
        outline-offset: -2px;
      }

      .option[aria-selected="true"] {
        background-color: var(--cleanup-tint);
        font-weight: 700;
      }

      .option.counted {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--uui-size-space-5);
        min-width: 260px;
      }

      /* The end of a folder path is its most important part, so a long name is not cut */
      .option .name {
        overflow-wrap: anywhere;
        white-space: normal;
      }

      .count {
        flex: none;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }

      .no-options {
        margin: 0;
        padding: 12px 17px;
      }

      .note {
        box-sizing: border-box;
        max-width: 420px;
        margin: 0;
        padding: 8px 17px 10px;
        border-top: 1px solid var(--uui-color-divider);
        color: var(--uui-color-text-alt);
        font-size: var(--uui-type-small-size);
      }

      @keyframes pop {
        from {
          opacity: 0;
          transform: scale(0.94);
        }
      }

      @media (forced-colors: active) {
        .chip.on {
          border-color: Highlight;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .chip {
          transition: none;
        }

        .chip.on {
          animation: none;
        }
      }
    `,
  ];
}

export default UmbracoCommunityCleanupFilterChipElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-filter-chip": UmbracoCommunityCleanupFilterChipElement;
  }
}
