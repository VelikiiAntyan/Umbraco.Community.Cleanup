import { css, customElement, html, property, state } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { UmbChangeEvent } from "@umbraco-cms/backoffice/event";
import { fromIsoDate, toIsoDate } from "./dates.js";

type WeekInfo = { firstDay: number };
type LocaleWithWeekInfo = Intl.Locale & { getWeekInfo?: () => WeekInfo; weekInfo?: WeekInfo };

const KNOWN_SUNDAY = new Date(2024, 0, 7);

@customElement("umbraco-community-cleanup-calendar")
export class UmbracoCommunityCleanupCalendarElement extends UmbLitElement {
  @property()
  value = "";

  @property()
  min?: string;

  @property()
  max?: string;

  @state()
  private _viewYear = new Date().getFullYear();

  @state()
  private _viewMonth = new Date().getMonth();

  override connectedCallback() {
    super.connectedCallback();
    const shownDate = this.value ? fromIsoDate(this.value) : this.#nearestDateToToday();
    this._viewYear = shownDate.getFullYear();
    this._viewMonth = shownDate.getMonth();
  }

  #nearestDateToToday() {
    const today = toIsoDate(new Date());
    if (this.max && today > this.max) {
      return fromIsoDate(this.max);
    }

    if (this.min && today < this.min) {
      return fromIsoDate(this.min);
    }

    return new Date();
  }

  /** Puts the focus on the selected day, else on today, else on the first day that can be picked */
  async focusDay() {
    await this.updateComplete;
    const day =
      this.shadowRoot?.querySelector<HTMLButtonElement>('.day[aria-pressed="true"]') ??
      this.shadowRoot?.querySelector<HTMLButtonElement>(".day[data-today]:not(:disabled)") ??
      this.shadowRoot?.querySelector<HTMLButtonElement>(".day:not(:disabled)");
    day?.focus();
  }

  #firstDayOfWeek() {
    const locale = new Intl.Locale(this.localize.lang()) as LocaleWithWeekInfo;
    const weekInfo = locale.getWeekInfo?.() ?? locale.weekInfo;
    const firstDay = weekInfo?.firstDay ?? 7;

    return firstDay % 7;
  }

  #moveMonth(step: number) {
    const shownMonth = new Date(this._viewYear, this._viewMonth + step, 1);
    this._viewYear = shownMonth.getFullYear();
    this._viewMonth = shownMonth.getMonth();
  }

  #select(isoDate: string) {
    this.value = isoDate;
    this.dispatchEvent(new UmbChangeEvent());
  }

  #isOutOfRange(isoDate: string) {
    if (this.min && isoDate < this.min) {
      return true;
    }

    if (this.max && isoDate > this.max) {
      return true;
    }

    return false;
  }

  #renderWeekdays() {
    const firstDay = this.#firstDayOfWeek();
    const names = [];
    for (let index = 0; index < 7; index++) {
      const weekday = (firstDay + index) % 7;
      const date = new Date(KNOWN_SUNDAY.getFullYear(), KNOWN_SUNDAY.getMonth(), KNOWN_SUNDAY.getDate() + weekday);
      names.push(html`<div class="weekday">${this.localize.date(date, { weekday: "short" })}</div>`);
    }

    return names;
  }

  #renderDays() {
    const firstOfMonth = new Date(this._viewYear, this._viewMonth, 1);
    const daysInMonth = new Date(this._viewYear, this._viewMonth + 1, 0).getDate();
    const blankDays = (firstOfMonth.getDay() - this.#firstDayOfWeek() + 7) % 7;
    const today = toIsoDate(new Date());

    const cells = [];
    for (let index = 0; index < blankDays; index++) {
      cells.push(html`<div></div>`);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(this._viewYear, this._viewMonth, day);
      const isoDate = toIsoDate(date);
      const label = this.localize.date(date, { dateStyle: "full" });
      cells.push(html`
        <button
          type="button"
          class="day"
          aria-label=${label}
          aria-pressed=${isoDate === this.value ? "true" : "false"}
          ?data-today=${isoDate === today}
          ?disabled=${this.#isOutOfRange(isoDate)}
          @click=${() => this.#select(isoDate)}>
          ${day}
        </button>
      `);
    }

    return cells;
  }

  override render() {
    const firstOfMonth = new Date(this._viewYear, this._viewMonth, 1);

    return html`
      <div class="month">
        <uui-button
          compact
          label=${this.localize.term("umbracoCommunityCleanup_previousMonth")}
          @click=${() => this.#moveMonth(-1)}>
          <uui-icon name="icon-arrow-left"></uui-icon>
        </uui-button>
        <strong>${this.localize.date(firstOfMonth, { month: "long", year: "numeric" })}</strong>
        <uui-button
          compact
          label=${this.localize.term("umbracoCommunityCleanup_nextMonth")}
          @click=${() => this.#moveMonth(1)}>
          <uui-icon name="icon-arrow-right"></uui-icon>
        </uui-button>
      </div>
      <div class="grid">${this.#renderWeekdays()} ${this.#renderDays()}</div>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
        padding: var(--uui-size-space-3);
      }

      .month {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: var(--uui-size-space-3);
        margin-bottom: var(--uui-size-space-3);
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(7, 2.25rem);
        gap: 2px;
        text-align: center;
      }

      .weekday {
        color: var(--uui-color-text-alt);
        font-size: var(--uui-type-small-size);
        padding-bottom: var(--uui-size-space-1);
      }

      .day {
        height: 2.25rem;
        border: 1px solid transparent;
        border-radius: var(--uui-border-radius);
        background: none;
        color: var(--uui-color-text);
        font: inherit;
        cursor: pointer;
      }

      .day:hover:not(:disabled) {
        background: var(--uui-color-surface-emphasis);
      }

      .day[data-today] {
        border-color: var(--uui-color-border-emphasis);
      }

      .day[aria-pressed="true"] {
        background: var(--uui-color-selected);
        color: var(--uui-color-selected-contrast);
      }

      .day:disabled {
        color: var(--uui-color-disabled-contrast);
        cursor: default;
      }
    `,
  ];
}

export default UmbracoCommunityCleanupCalendarElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-calendar": UmbracoCommunityCleanupCalendarElement;
  }
}
