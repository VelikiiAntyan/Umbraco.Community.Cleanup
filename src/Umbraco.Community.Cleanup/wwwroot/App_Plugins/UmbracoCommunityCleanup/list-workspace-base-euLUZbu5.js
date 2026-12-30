import { css as k, property as b, customElement as M, nothing as l, html as r, svg as N, state as h, query as me, repeat as Me } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as T } from "@umbraco-cms/backoffice/lit-element";
import { umbInfoModal as $t, umbConfirmModal as Ct } from "@umbraco-cms/backoffice/modal";
import { UMB_NOTIFICATION_CONTEXT as zt } from "@umbraco-cms/backoffice/notification";
import { tryExecute as St, UmbCancelError as Ce, UmbApiError as kt } from "@umbraco-cms/backoffice/resources";
import { UmbTextStyles as Et } from "@umbraco-cms/backoffice/style";
import { D as j, P as Te, a as Ot } from "./bundle.manifests-DnypKzn1.js";
import { O as Pt, P as Z, Q as oe } from "./tab-icon.element-BpcrKapV.js";
import { UmbChangeEvent as fe } from "@umbraco-cms/backoffice/event";
import { formatBytes as Dt } from "@umbraco-cms/backoffice/utils";
import { UmbTableElement as Re } from "@umbraco-cms/backoffice/components";
const Ft = "cubic-bezier(0.2, 0, 0.38, 0.9)";
function K() {
  return !document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function Ae(t) {
  return new Promise((e) => window.setTimeout(e, t));
}
var Mt = Object.defineProperty, Tt = Object.getOwnPropertyDescriptor, Ne = (t) => {
  throw TypeError(t);
}, G = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? Tt(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (s = (a ? o(e, i, s) : o(s)) || s);
  return a && s && Mt(e, i, s), s;
}, Rt = (t, e, i) => e.has(t) || Ne("Cannot " + i), At = (t, e, i) => e.has(t) ? Ne("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), re = (t, e, i) => (Rt(t, e, "access private method"), i), Y, Ie, Be, Ue;
let D = class extends T {
  constructor() {
    super(...arguments), At(this, Y), this.drawing = "clean", this.headline = "", this.text = "", this.working = !1;
  }
  render() {
    return r`
      ${re(this, Y, Ue).call(this)}
      <div role="status">
        <strong>${this.headline}</strong>
        ${this.text ? r`<p>${this.text}</p>` : l}
      </div>
      ${this.working ? r`<span class="progress unknown"><span></span></span>` : l}
      <slot></slot>
    `;
  }
};
Y = /* @__PURE__ */ new WeakSet();
Ie = function() {
  return N`
      <g class="sparkles">
        <path d="M28 40l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" />
        <path d="M160 16l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" />
        <path d="M168 78l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
      </g>
    `;
};
Be = function() {
  return N`
      <g class="magnifier" ?data-working=${this.working}>
        <path class="handle" d="M147 101l17 17" />
        <circle class="lens" cx="131" cy="85" r="22" />
        <path class="shine" d="M119 81a14 14 0 0 1 9-9" />
      </g>
    `;
};
Ue = function() {
  return r`
      <svg viewBox="0 0 190 150" aria-hidden="true">
        <ellipse class="ground" cx="95" cy="136" rx="66" ry="8" />
        <path class="bin" d="M58 52h74l-8 82H66z" />
        <path class="bin-shade" d="M96 52h36l-8 82H96z" />
        <path class="ribs" d="M76 66l4 54M95 66v54M114 66l-4 54" />
        <rect class="lid" x="50" y="42" width="90" height="12" rx="6" />
        <path class="lid-handle" d="M82 42c0-14 26-14 26 0" />
        ${this.drawing === "clean" ? re(this, Y, Ie).call(this) : re(this, Y, Be).call(this)}
      </svg>
    `;
};
D.styles = [
  Pt,
  k`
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
    `
];
G([
  b()
], D.prototype, "drawing", 2);
G([
  b()
], D.prototype, "headline", 2);
G([
  b()
], D.prototype, "text", 2);
G([
  b({ type: Boolean })
], D.prototype, "working", 2);
D = G([
  M("umbraco-community-cleanup-empty-state")
], D);
var Nt = Object.defineProperty, It = Object.getOwnPropertyDescriptor, Le = (t) => {
  throw TypeError(t);
}, B = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? It(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (s = (a ? o(e, i, s) : o(s)) || s);
  return a && s && Nt(e, i, s), s;
}, Bt = (t, e, i) => e.has(t) || Le("Cannot " + i), Ut = (t, e, i) => e.has(t) ? Le("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), z = (t, e, i) => (Bt(t, e, "access private method"), i), _, We, be, ne, qe, He, Ye, Ge;
const te = new Date(2024, 0, 7);
let E = class extends T {
  constructor() {
    super(...arguments), Ut(this, _), this.value = "", this._viewYear = (/* @__PURE__ */ new Date()).getFullYear(), this._viewMonth = (/* @__PURE__ */ new Date()).getMonth();
  }
  connectedCallback() {
    super.connectedCallback();
    const t = this.value ? Z(this.value) : z(this, _, We).call(this);
    this._viewYear = t.getFullYear(), this._viewMonth = t.getMonth();
  }
  /** Puts the focus on the selected day, else on today, else on the first day that can be picked */
  async focusDay() {
    await this.updateComplete, (this.shadowRoot?.querySelector('.day[aria-pressed="true"]') ?? this.shadowRoot?.querySelector(".day[data-today]:not(:disabled)") ?? this.shadowRoot?.querySelector(".day:not(:disabled)"))?.focus();
  }
  render() {
    const t = new Date(this._viewYear, this._viewMonth, 1);
    return r`
      <div class="month">
        <uui-button
          compact
          label=${this.localize.term("umbracoCommunityCleanup_previousMonth")}
          @click=${() => z(this, _, ne).call(this, -1)}>
          <uui-icon name="icon-arrow-left"></uui-icon>
        </uui-button>
        <strong>${this.localize.date(t, { month: "long", year: "numeric" })}</strong>
        <uui-button
          compact
          label=${this.localize.term("umbracoCommunityCleanup_nextMonth")}
          @click=${() => z(this, _, ne).call(this, 1)}>
          <uui-icon name="icon-arrow-right"></uui-icon>
        </uui-button>
      </div>
      <div class="grid">${z(this, _, Ye).call(this)} ${z(this, _, Ge).call(this)}</div>
    `;
  }
};
_ = /* @__PURE__ */ new WeakSet();
We = function() {
  const t = oe(/* @__PURE__ */ new Date());
  return this.max && t > this.max ? Z(this.max) : this.min && t < this.min ? Z(this.min) : /* @__PURE__ */ new Date();
};
be = function() {
  const t = new Intl.Locale(this.localize.lang());
  return ((t.getWeekInfo?.() ?? t.weekInfo)?.firstDay ?? 7) % 7;
};
ne = function(t) {
  const e = new Date(this._viewYear, this._viewMonth + t, 1);
  this._viewYear = e.getFullYear(), this._viewMonth = e.getMonth();
};
qe = function(t) {
  this.value = t, this.dispatchEvent(new fe());
};
He = function(t) {
  return !!(this.min && t < this.min || this.max && t > this.max);
};
Ye = function() {
  const t = z(this, _, be).call(this), e = [];
  for (let i = 0; i < 7; i++) {
    const a = (t + i) % 7, s = new Date(te.getFullYear(), te.getMonth(), te.getDate() + a);
    e.push(r`<div class="weekday">${this.localize.date(s, { weekday: "short" })}</div>`);
  }
  return e;
};
Ge = function() {
  const t = new Date(this._viewYear, this._viewMonth, 1), e = new Date(this._viewYear, this._viewMonth + 1, 0).getDate(), i = (t.getDay() - z(this, _, be).call(this) + 7) % 7, a = oe(/* @__PURE__ */ new Date()), s = [];
  for (let n = 0; n < i; n++)
    s.push(r`<div></div>`);
  for (let n = 1; n <= e; n++) {
    const o = new Date(this._viewYear, this._viewMonth, n), g = oe(o), p = this.localize.date(o, { dateStyle: "full" });
    s.push(r`
        <button
          type="button"
          class="day"
          aria-label=${p}
          aria-pressed=${g === this.value ? "true" : "false"}
          ?data-today=${g === a}
          ?disabled=${z(this, _, He).call(this, g)}
          @click=${() => z(this, _, qe).call(this, g)}>
          ${n}
        </button>
      `);
  }
  return s;
};
E.styles = [
  k`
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
    `
];
B([
  b()
], E.prototype, "value", 2);
B([
  b()
], E.prototype, "min", 2);
B([
  b()
], E.prototype, "max", 2);
B([
  h()
], E.prototype, "_viewYear", 2);
B([
  h()
], E.prototype, "_viewMonth", 2);
E = B([
  M("umbraco-community-cleanup-calendar")
], E);
var Lt = Object.defineProperty, Wt = Object.getOwnPropertyDescriptor, Ve = (t) => {
  throw TypeError(t);
}, U = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? Wt(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (s = (a ? o(e, i, s) : o(s)) || s);
  return a && s && Lt(e, i, s), s;
}, qt = (t, e, i) => e.has(t) || Ve("Cannot " + i), Ht = (t, e, i) => e.has(t) ? Ve("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), d = (t, e, i) => (qt(t, e, "access private method"), i), c, ge, ve, Xe, ye, _e, je, Qe, we, Ze, Ke, xe, Je, et, tt, it, at, st, ot;
const Yt = 9;
let O = class extends T {
  constructor() {
    super(...arguments), Ht(this, c), this.optionsFailed = !1, this._isOpen = !1, this._search = "";
  }
  // The options can arrive after the editor was opened
  updated(t) {
    super.updated(t);
    const e = t.get("filter"), i = e?.type === "select" && !e.options;
    this._isOpen && i && this.shadowRoot?.activeElement?.id === "main" && d(this, c, we).call(this);
  }
  render() {
    switch (this.filter.type) {
      case "toggle":
        return d(this, c, st).call(this, this.filter);
      case "text":
        return d(this, c, ot).call(this, this.filter);
      default:
        return d(this, c, at).call(this, this.filter);
    }
  }
};
c = /* @__PURE__ */ new WeakSet();
ge = function(t) {
  this.filter.type !== "toggle" && this.filter.onChange(t);
};
ve = function() {
  this.shadowRoot?.querySelector("#main")?.focus();
};
Xe = function() {
  d(this, c, ge).call(this, ""), d(this, c, ve).call(this);
};
ye = function() {
  this._editor?.hidePopover(), d(this, c, ve).call(this);
};
_e = function(t) {
  d(this, c, ye).call(this), t !== this.filter.value && d(this, c, ge).call(this, t);
};
je = function(t) {
  t.newState === "open" && (this._search = "", this._isOpen = !0);
};
Qe = async function(t) {
  if (t.newState !== "open") {
    this._isOpen = !1;
    return;
  }
  await this.updateComplete, d(this, c, we).call(this);
};
we = function() {
  const t = this.shadowRoot?.querySelector(
    "umbraco-community-cleanup-calendar"
  );
  if (t) {
    t.focusDay();
    return;
  }
  (this.shadowRoot?.querySelector("#search") ?? this.shadowRoot?.querySelector('.option[aria-selected="true"]') ?? this.shadowRoot?.querySelector(".option"))?.focus();
};
Ze = function(t) {
  if (t.key === "Escape") {
    t.preventDefault(), t.stopPropagation(), d(this, c, ye).call(this);
    return;
  }
  if (this.filter.type !== "select")
    return;
  const e = [...this.shadowRoot?.querySelectorAll("#search, .option") ?? []], i = e.indexOf(this.shadowRoot?.activeElement), a = e[i]?.id === "search";
  let s;
  if (t.key === "ArrowDown")
    s = Math.min(e.length - 1, i + 1);
  else if (t.key === "ArrowUp")
    s = Math.max(0, i - 1);
  else if (t.key === "Home" && !a)
    s = 0;
  else if (t.key === "End" && !a)
    s = e.length - 1;
  else if (t.key === "Enter" && a && e.length > 1) {
    t.preventDefault(), e[1].click();
    return;
  }
  s !== void 0 && (t.preventDefault(), e[s]?.focus());
};
Ke = function(t) {
  const e = t.relatedTarget;
  e && e.id !== "main" && !this._editor?.contains(e) && this._editor?.hidePopover();
};
xe = function(t) {
  return r`
      <button
        type="button"
        class="remove"
        aria-label=${this.localize.term("umbracoCommunityCleanup_removeFilter", t)}
        @click=${d(this, c, Xe)}>
        <span aria-hidden="true">×</span>
      </button>
    `;
};
Je = function(t, e) {
  const i = t.count !== void 0;
  return r`
      <button
        type="button"
        class="option ${i ? "counted" : ""}"
        role="option"
        tabindex="-1"
        dir=${i ? "ltr" : "auto"}
        aria-selected=${t.value === e.value ? "true" : "false"}
        title=${t.name}
        @click=${() => d(this, c, _e).call(this, t.value)}>
        ${i ? r`
              <bdi>${t.name}</bdi>
              <span class="count">${this.localize.number(t.count ?? 0)}</span>
            ` : t.name}
      </button>
    `;
};
et = function(t) {
  if (!t.options) {
    const a = this.optionsFailed ? "umbracoCommunityCleanup_optionsFailed" : "umbracoCommunityCleanup_optionsLoading";
    return r`<p class="no-options">${this.localize.term(a)}</p>`;
  }
  const e = this._search.trim().toLocaleLowerCase(), i = e ? t.options.filter((a) => a.name.toLocaleLowerCase().includes(e)) : t.options;
  return r`
      ${t.options.length >= Yt ? r`<input
            id="search"
            type="text"
            autocomplete="off"
            dir="auto"
            aria-label=${this.localize.term("umbracoCommunityCleanup_searchOptions")}
            placeholder=${this.localize.term("umbracoCommunityCleanup_searchOptions")}
            .value=${this._search}
            @input=${(a) => this._search = a.target.value} />` : l}
      <div class="options" role="listbox" tabindex="-1" aria-label=${t.label}>
        ${i.map((a) => d(this, c, Je).call(this, a, t))}
      </div>
      ${i.length === 0 ? r`<p class="no-options">${this.localize.term("umbracoCommunityCleanup_noOptions")}</p>` : l}
      ${t.note ? r`<p class="note">${t.note}</p>` : l}
    `;
};
tt = function(t) {
  return t.type === "select" ? d(this, c, et).call(this, t) : r`
      <umbraco-community-cleanup-calendar
        .value=${t.value}
        .min=${t.min || void 0}
        .max=${t.max || void 0}
        @change=${(e) => {
    e.stopPropagation(), d(this, c, _e).call(this, e.target.value);
  }}></umbraco-community-cleanup-calendar>
    `;
};
it = function(t) {
  if (t.type === "date")
    return r`${t.label} ${this.localize.date(Z(t.value), { dateStyle: "medium" })}`;
  const e = t.options?.find((i) => i.value === t.value);
  return r`${t.label}: <bdi title=${e?.name ?? ""}>${e?.name ?? "…"}</bdi>`;
};
at = function(t) {
  const e = t.value !== "";
  return r`
      <span class="chip ${e ? "on" : ""}">
        <button type="button" id="main" popovertarget="editor" aria-haspopup="dialog">
          ${e ? d(this, c, it).call(this, t) : r`<span aria-hidden="true">+</span> ${t.label}`}
        </button>
        ${e ? d(this, c, xe).call(this, t.label) : l}
      </span>
      <uui-popover-container
        id="editor"
        placement="bottom-start"
        margin="6"
        @beforetoggle=${d(this, c, je)}
        @toggle=${d(this, c, Qe)}
        @keydown=${d(this, c, Ze)}
        @focusout=${d(this, c, Ke)}>
        ${this._isOpen ? r`<div class="editor">${d(this, c, tt).call(this, t)}</div>` : l}
      </uui-popover-container>
    `;
};
st = function(t) {
  return r`
      <span class="chip ${t.value ? "on" : ""}">
        <button
          type="button"
          id="main"
          aria-pressed=${t.value ? "true" : "false"}
          @click=${() => t.onChange(!t.value)}>
          ${t.value ? l : r`<span aria-hidden="true">+</span>`} ${t.label}
          ${t.value ? r`<span class="cross" aria-hidden="true">×</span>` : l}
        </button>
      </span>
    `;
};
ot = function(t) {
  return r`
      <span class="chip text ${t.value ? "on" : ""}">
        <uui-icon name="icon-search" aria-hidden="true"></uui-icon>
        <input
          id="main"
          type="text"
          autocomplete="off"
          dir="auto"
          aria-label=${t.label}
          placeholder=${t.label}
          .value=${t.value}
          @input=${(e) => t.onChange(e.target.value)} />
        ${t.value ? d(this, c, xe).call(this, t.label) : l}
      </span>
    `;
};
O.styles = [
  k`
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

      #main bdi {
        overflow: hidden;
        max-width: 280px;
        text-overflow: ellipsis;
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
      .option bdi {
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
    `
];
U([
  b({ attribute: !1 })
], O.prototype, "filter", 2);
U([
  b({ type: Boolean })
], O.prototype, "optionsFailed", 2);
U([
  h()
], O.prototype, "_isOpen", 2);
U([
  h()
], O.prototype, "_search", 2);
U([
  me("#editor")
], O.prototype, "_editor", 2);
O = U([
  M("umbraco-community-cleanup-filter-chip")
], O);
var Gt = Object.defineProperty, Vt = Object.getOwnPropertyDescriptor, rt = (t) => {
  throw TypeError(t);
}, J = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? Vt(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (s = (a ? o(e, i, s) : o(s)) || s);
  return a && s && Gt(e, i, s), s;
}, Xt = (t, e, i) => e.has(t) || rt("Cannot " + i), jt = (t, e, i) => e.has(t) ? rt("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), y = (t, e, i) => (Xt(t, e, "access private method"), i), v, ee, nt, lt, le, W, ct, ut, ht, dt;
const ze = 5, Qt = {
  first: N`<path d="M8 3 3 8l5 5M13 3 8 8l5 5" />`,
  previous: N`<path d="M10 3 5 8l5 5" />`,
  next: N`<path d="m6 3 5 5-5 5" />`,
  last: N`<path d="m3 3 5 5-5 5M8 3l5 5-5 5" />`
};
let I = class extends T {
  constructor() {
    super(...arguments), jt(this, v), this.total = 0, this.page = 1, this.pageSize = j;
  }
  render() {
    if (this.total === 0)
      return l;
    const t = Math.ceil(this.total / this.pageSize);
    return r`
      <div class="pager">
        ${t > 1 ? y(this, v, ut).call(this, t) : l}
        <div class="controls">
          ${t > 1 ? y(this, v, ht).call(this, t) : l} ${y(this, v, dt).call(this)}
        </div>
      </div>
    `;
  }
};
v = /* @__PURE__ */ new WeakSet();
ee = function(t) {
  t !== this.page && (this.page = t, this.dispatchEvent(new fe()));
};
nt = function(t, e) {
  const i = t.target, a = Math.round(Number(i.value));
  if (!(i.value.trim() !== "" && Number.isFinite(a))) {
    i.value = String(this.page);
    return;
  }
  const n = Math.min(Math.max(a, 1), e);
  i.value = String(n), y(this, v, ee).call(this, n);
};
lt = function(t) {
  const e = t.target;
  this.pageSize = Number(e.value), this.page = 1, this.dispatchEvent(new fe());
};
le = function() {
  return r`<span class="dots" aria-hidden="true">…</span>`;
};
W = function(t, e, i, a) {
  return r`<button
      type="button"
      title=${e}
      aria-label=${e}
      ?disabled=${a}
      @click=${() => y(this, v, ee).call(this, i)}>
      <svg viewBox="0 0 16 16" aria-hidden="true">${Qt[t]}</svg>
    </button>`;
};
ct = function(t) {
  const e = t === this.page;
  return r`<button
      type="button"
      class="page"
      tabindex=${e ? "-1" : "0"}
      aria-current=${e ? "page" : l}
      aria-label=${this.localize.term("umbracoCommunityCleanup_pagerGoToPage", t)}
      @click=${() => y(this, v, ee).call(this, t)}>
      ${t}
    </button>`;
};
ut = function(t) {
  const e = Math.max(1, this.page - ze), i = Math.min(t, this.page + ze), a = [];
  for (let o = e; o <= i; o++)
    a.push(o);
  const s = this.page <= 1, n = this.page >= t;
  return r`
      <nav aria-label=${this.localize.term("umbracoCommunityCleanup_pagerPage")}>
        <span class="group">
          ${y(this, v, W).call(this, "first", this.localize.term("umbracoCommunityCleanup_pagerFirst"), 1, s)}
          ${y(this, v, W).call(this, "previous", this.localize.term("umbracoCommunityCleanup_pagerPrevious"), this.page - 1, s)}
          ${e > 1 ? y(this, v, le).call(this) : l}
        </span>
        ${Me(
    a,
    (o) => o,
    (o) => y(this, v, ct).call(this, o)
  )}
        <span class="group">
          ${i < t ? y(this, v, le).call(this) : l}
          ${y(this, v, W).call(this, "next", this.localize.term("umbracoCommunityCleanup_pagerNext"), this.page + 1, n)}
          ${y(this, v, W).call(this, "last", this.localize.term("umbracoCommunityCleanup_pagerLast"), t, n)}
        </span>
      </nav>
    `;
};
ht = function(t) {
  return r`
      <label>
        ${this.localize.term("umbracoCommunityCleanup_pagerPage")}
        <input
          type="number"
          min="1"
          max=${t}
          aria-label=${this.localize.term("umbracoCommunityCleanup_pagerGoTo")}
          .value=${String(this.page)}
          @change=${(e) => y(this, v, nt).call(this, e, t)} />
        ${this.localize.term("umbracoCommunityCleanup_pagerOf", this.localize.number(t))}
      </label>
    `;
};
dt = function() {
  const t = this.localize.term("umbracoCommunityCleanup_pageSize");
  return r`
      <label>
        ${t}
        <select aria-label=${t} @change=${y(this, v, lt)}>
          ${Te.map(
    (e) => r`<option value=${e} .selected=${e === this.pageSize}>${e}</option>`
  )}
        </select>
      </label>
    `;
};
I.styles = [
  k`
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
    `
];
J([
  b({ type: Number })
], I.prototype, "total", 2);
J([
  b({ type: Number })
], I.prototype, "page", 2);
J([
  b({ type: Number })
], I.prototype, "pageSize", 2);
I = J([
  M("umbraco-community-cleanup-pager")
], I);
var Zt = Object.defineProperty, Kt = Object.getOwnPropertyDescriptor, pt = (t) => {
  throw TypeError(t);
}, R = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? Kt(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (s = (a ? o(e, i, s) : o(s)) || s);
  return a && s && Zt(e, i, s), s;
}, mt = (t, e, i) => e.has(t) || pt("Cannot " + i), ie = (t, e, i) => (mt(t, e, "read from private field"), i ? i.call(t) : e.get(t)), Jt = (t, e, i) => e.has(t) ? pt("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), H = (t, e, i) => (mt(t, e, "access private method"), i), $, Q, ft, ce, bt, gt;
let S = class extends T {
  constructor() {
    super(...arguments), Jt(this, $), this.count = 0, this.countOnOtherPages = 0, this.bytes = 0, this.disabled = !1;
  }
  willUpdate(t) {
    super.willUpdate(t), ie(this, $, Q) && (this._shown = {
      count: this.count,
      countOnOtherPages: this.countOnOtherPages,
      bytes: this.bytes,
      progress: this.progress
    });
  }
  render() {
    const t = this._shown, e = t?.progress !== void 0;
    return r`
      <div class="space" ?data-open=${ie(this, $, Q)} ?inert=${!ie(this, $, Q)}>
        <div class="clip">
          <div class="bar" ?data-progress=${e}>
            <div class="text" role="status">
              ${t?.progress ? H(this, $, bt).call(this, t.progress) : H(this, $, gt).call(this, t?.count ?? 0, t?.countOnOtherPages ?? 0, t?.bytes ?? 0)}
            </div>
            <div class="actions" ?hidden=${e}><slot></slot></div>
          </div>
        </div>
      </div>
    `;
  }
};
$ = /* @__PURE__ */ new WeakSet();
Q = function() {
  return this.count > 0 || this.progress !== void 0;
};
ft = function() {
  this.dispatchEvent(new CustomEvent("clear-selection"));
};
ce = function(t, e) {
  return this.localize.term(t, e, this.localize.number(e));
};
bt = function(t) {
  const e = this.localize.term(
    t.term,
    this.localize.number(t.done),
    this.localize.number(t.total)
  );
  return r`
      <div class="fill" style="width: ${t.done / Math.max(1, t.total) * 100}%"></div>
      <strong class="info">${e}</strong>
      ${t.needsOpenPage ? r`<span class="hint">${this.localize.term("umbracoCommunityCleanup_keepPageOpen")}</span>` : l}
    `;
};
gt = function(t, e, i) {
  return r`
      <span class="info">
        <strong>${H(this, $, ce).call(this, "umbracoCommunityCleanup_selected", t)}</strong>
        ${e > 0 ? r`<span>${H(this, $, ce).call(this, "umbracoCommunityCleanup_selectedOnOtherPages", e)}</span>` : l}
        ${i > 0 ? r`<span>${Dt(i, { culture: this.localize.lang() })}</span>` : l}
      </span>
      <uui-button
        compact
        class="clear"
        look="secondary"
        label=${this.localize.term("umbracoCommunityCleanup_clearSelection")}
        ?disabled=${this.disabled}
        @click=${H(this, $, ft)}></uui-button>
    `;
};
S.styles = [
  k`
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
    `
];
R([
  b({ type: Number })
], S.prototype, "count", 2);
R([
  b({ type: Number })
], S.prototype, "countOnOtherPages", 2);
R([
  b({ type: Number })
], S.prototype, "bytes", 2);
R([
  b({ type: Boolean })
], S.prototype, "disabled", 2);
R([
  b({ attribute: !1 })
], S.prototype, "progress", 2);
R([
  h()
], S.prototype, "_shown", 2);
S = R([
  M("umbraco-community-cleanup-selection-bar")
], S);
var ei = Object.defineProperty, ti = Object.getOwnPropertyDescriptor, vt = (t) => {
  throw TypeError(t);
}, V = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? ti(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (s = (a ? o(e, i, s) : o(s)) || s);
  return a && s && ei(e, i, s), s;
}, $e = (t, e, i) => e.has(t) || vt("Cannot " + i), Se = (t, e, i) => ($e(t, e, "read from private field"), e.get(t)), ke = (t, e, i) => e.has(t) ? vt("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), ue = (t, e, i, a) => ($e(t, e, "write to private field"), e.set(t, i), i), ae = (t, e, i) => ($e(t, e, "access private method"), i), P, q, yt, he;
const ii = 500;
let F = class extends T {
  constructor() {
    super(...arguments), ke(this, q), this.bytes = 0, this.unitText = () => "", ke(this, P);
  }
  willUpdate(t) {
    if (super.willUpdate(t), !t.has("count") && !t.has("bytes"))
      return;
    if (ae(this, q, he).call(this), this.count === void 0) {
      this._shown = void 0;
      return;
    }
    const e = { count: this.count, bytes: this.bytes };
    if (!this._shown || !K()) {
      this._shown = e;
      return;
    }
    ae(this, q, yt).call(this, this._shown, e);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), ae(this, q, he).call(this), this.count !== void 0 && (this._shown = { count: this.count, bytes: this.bytes });
  }
  render() {
    return !this._shown || this.count === void 0 ? r`<div class="number" aria-hidden="true">&nbsp;</div>` : r`
      <div class="number" aria-hidden="true">
        ${this.localize.number(this._shown.count)}
        <small>${this.unitText(this._shown.count, this._shown.bytes)}</small>
      </div>
      <span class="for-screen-reader">
        ${this.localize.number(this.count)} ${this.unitText(this.count, this.bytes)}
      </span>
    `;
  }
};
P = /* @__PURE__ */ new WeakMap();
q = /* @__PURE__ */ new WeakSet();
yt = function(t, e) {
  const i = performance.now(), a = (s) => {
    const n = Math.min(1, Math.max(0, (s - i) / ii)), o = 1 - (1 - n) ** 3;
    this._shown = {
      count: Math.round(t.count + (e.count - t.count) * o),
      bytes: t.bytes + (e.bytes - t.bytes) * o
    }, ue(this, P, n < 1 ? window.requestAnimationFrame(a) : void 0);
  };
  ue(this, P, window.requestAnimationFrame(a));
};
he = function() {
  Se(this, P) !== void 0 && (window.cancelAnimationFrame(Se(this, P)), ue(this, P, void 0));
};
F.styles = [
  k`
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
    `
];
V([
  b({ type: Number })
], F.prototype, "count", 2);
V([
  b({ type: Number })
], F.prototype, "bytes", 2);
V([
  b({ attribute: !1 })
], F.prototype, "unitText", 2);
V([
  h()
], F.prototype, "_shown", 2);
F = V([
  M("umbraco-community-cleanup-summary")
], F);
var ai = Object.getOwnPropertyDescriptor, _t = (t) => {
  throw TypeError(t);
}, si = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? ai(e, i) : e, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (s = o(s) || s);
  return s;
}, oi = (t, e, i) => e.has(t) || _t("Cannot " + i), ri = (t, e, i) => e.has(t) ? _t("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), ni = (t, e, i) => (oi(t, e, "access private method"), i), de, wt;
const Ee = 180, li = 200;
let pe = class extends Re {
  constructor() {
    super(...arguments), ri(this, de);
  }
  /** Fades the row out. The caller then takes it out of `items` and calls `closeGap`. */
  async fadeOutRow(t) {
    const e = ni(this, de, wt).call(this, t);
    if (!e || !K())
      return;
    const i = e.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translateX(28px)" }
      ],
      { duration: Ee, easing: "cubic-bezier(0.2, 0, 1, 0.9)", fill: "forwards" }
    );
    await Promise.race([i.finished.catch(() => {
    }), Ae(Ee * 2)]);
    const a = [];
    let s = e.nextElementSibling;
    for (; s; )
      a.push(s), s = s.nextElementSibling;
    return { height: e.offsetHeight, rowsBelow: a };
  }
  closeGap(t) {
    if (K())
      for (const e of t.rowsBelow)
        e.animate([{ transform: `translateY(${t.height}px)` }, { transform: "translateY(0)" }], {
          duration: li,
          easing: Ft,
          composite: "add"
        });
  }
};
de = /* @__PURE__ */ new WeakSet();
wt = function(t) {
  return this.shadowRoot?.querySelector(`uui-table-row[data-sortable-id="${CSS.escape(t)}"]`) ?? void 0;
};
pe.styles = [
  ...Re.styles,
  k`
      uui-table {
        box-shadow: none;
      }

      /* The header sticks to the page. The page has a padding at the top, without the offset the rows would show above the header */
      uui-table-head {
        top: calc(-1 * var(--uui-size-layout-1));
        background-color: var(--uui-color-surface-alt);
      }

      uui-table-head-cell:not(:first-child),
      uui-table-cell:not(:first-child) {
        padding-inline: var(--cleanup-cell-padding, 10px);
      }

      /* Names that editors write. Without the break a long one with no spaces widens its column. */
      uui-table-cell [dir="auto"] {
        overflow-wrap: anywhere;
      }

      uui-table-head-cell,
      uui-table-head-cell button {
        color: var(--uui-color-text-alt);
        font-family: inherit;
      }

      /* As text the header and its sort arrow stay together on the side that the column is aligned to */
      uui-table-head-cell button {
        display: block;
        text-align: inherit;
        white-space: var(--cleanup-header-wrap, nowrap);
        word-spacing: -0.3em;
      }

      /* Umbraco before 17.6 sets the side of the column only on the text */
      uui-table-head-cell button:has(> span[style*="text-align:right"]) {
        text-align: right;
      }

      /*
       * The text has the room for the arrow in its padding, and the space between them has no width (word-spacing above).
       * So the arrow never goes to a line of its own. With "clone" every line of a header has that padding, so the lines end
       * at the same edge.
       */
      uui-table-head-cell button > span {
        padding-inline-end: calc(1.2em + var(--uui-size-space-1));
        -webkit-box-decoration-break: clone;
        box-decoration-break: clone;
        word-spacing: normal;
      }

      uui-table-head-cell uui-symbol-sort {
        margin-inline-start: -0.9em;
        vertical-align: middle;
      }

      uui-table-head-cell button:focus-visible {
        outline: 2px solid var(--uui-color-focus);
        outline-offset: -2px;
      }

      uui-table-cell {
        padding-block: 6px;
        border-top-color: var(--uui-color-divider-standalone);
        font-variant-numeric: tabular-nums;
        transition: background-color 120ms;
      }

      uui-table-row:hover uui-table-cell {
        background-color: var(--uui-color-surface-alt);
      }

      uui-table-row[selected] {
        outline: none;
      }

      uui-table-row[selected] uui-table-cell {
        background-color: var(--cleanup-tint);
      }

      uui-table-row[selected] uui-table-cell:first-child {
        box-shadow: inset 3px 0 var(--uui-color-selected);
      }

      uui-table-row:focus-visible {
        outline: 2px solid var(--uui-color-focus);
      }

      uui-table-cell a {
        font-weight: 700;
        text-decoration: none;
      }

      uui-table-cell a:hover,
      uui-table-cell a:focus-visible {
        text-decoration: underline;
      }

      .reason {
        color: var(--cleanup-danger-text);
        font-size: var(--uui-type-small-size);
      }

      @media (forced-colors: active) {
        uui-table-row[selected] {
          outline: 2px solid Highlight;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        uui-table-cell {
          transition: none;
        }
      }
    `
];
pe = si([
  M("umbraco-community-cleanup-table")
], pe);
var ci = Object.defineProperty, m = (t, e, i, a) => {
  for (var s = void 0, n = t.length - 1, o; n >= 0; n--)
    (o = t[n]) && (s = o(e, i, s) || s);
  return s && ci(e, i, s), s;
};
const ui = 10, hi = 300, di = 20, pi = 90, mi = 1500, fi = 400, bi = 403, gi = 500, vi = [400, 401, 403, 404, 405, 409, 411, 413, 415, 429, 521, 522, 523, 525, 526, 530], yi = {
  content: "sections_content",
  media: "sections_media",
  settings: "sections_settings",
  translation: "sections_translation"
}, se = {
  delete: {
    will: "umbracoCommunityCleanup_willBeDeleted",
    willNot: "umbracoCommunityCleanup_willNotBeDeleted",
    progress: "umbracoCommunityCleanup_progressDeleting",
    notDone: "umbracoCommunityCleanup_notDeletedBecause"
  },
  move: {
    will: "umbracoCommunityCleanup_willBeMoved",
    willNot: "umbracoCommunityCleanup_willNotBeMoved",
    progress: "umbracoCommunityCleanup_progressMoving",
    notDone: "umbracoCommunityCleanup_notMovedBecause"
  },
  remove: {
    will: "umbracoCommunityCleanup_willBeRemoved",
    willNot: "umbracoCommunityCleanup_willNotBeRemoved",
    progress: "umbracoCommunityCleanup_progressRemoving",
    notDone: "umbracoCommunityCleanup_notRemovedBecause"
  }
}, Oe = "page", Pe = "pageSize", De = "orderBy", Fe = "desc";
function _i(t) {
  return `⁨${t}⁩`;
}
function Mi(t, e) {
  return t <= di ? 1 : e;
}
function Ti(t, e) {
  const i = [];
  for (let a = 0; a < t.length; a += e)
    i.push(t.slice(a, a + e));
  return i;
}
class f extends T {
  constructor() {
    super(), this._items = [], this._total = 0, this._page = 1, this._pageSize = j, this._orderBy = "", this._orderDescending = !1, this._loading = !1, this._loaded = !1, this._optionsFailed = !1, this._selection = [], this._busy = !1, this._isDeleteForbidden = !1, this._startingAnalysis = !1, this._tableItems = [], this._totalBytes = 0, this._isComparable = !1, this.selectedItems = /* @__PURE__ */ new Map(), this.#t = /* @__PURE__ */ new Map(), this.tableConfig = {
      allowSelection: !0
    }, this.#i = 0, this.#s = "", this.#o = !1, this.#l = !1, this.#r = 0, this.#e = !1, this.consumeContext(zt, (e) => {
      this.notificationContext = e ?? this.notificationContext;
    });
  }
  #t;
  #i;
  #s;
  #o;
  #l;
  #a;
  #r;
  #e;
  #n;
  connectedCallback() {
    super.connectedCallback(), this.#y(), this.firstLoad();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), window.clearTimeout(this.#n), this.#e = !0;
  }
  get hasLeft() {
    return this.#e;
  }
  firstLoad() {
    this.loadPage();
  }
  itemsLoaded(e) {
  }
  itemBytes(e) {
    return 0;
  }
  totalBytes(e) {
    return 0;
  }
  request(e) {
    return St(this, e, { disableNotifications: !0 });
  }
  async requestFilterOptions(e) {
    this.#r++;
    const i = this.#r, { data: a, error: s } = await this.request(e);
    if (i === this.#r) {
      if (a)
        return this._optionsFailed = !1, a;
      this._optionsFailed = !Ce.isUmbCancelError(s);
    }
  }
  countTerm(e, i) {
    return this.localize.term(e, i, this.localize.number(i));
  }
  nameOf(e, i) {
    const a = this.selectedItems.get(e) ?? this._items.find((o) => o.id === e), s = a ? this.itemName(a) : "";
    return i || s || this.localize.term("umbracoCommunityCleanup_unknownName");
  }
  #y() {
    if (this.#l)
      return;
    this.#l = !0, this.#s = this._orderBy, this.#o = this._orderDescending;
    const e = new URLSearchParams(window.location.search);
    this.#a = e.toString() ? "order" : void 0;
    const i = Number(e.get(Oe));
    Number.isInteger(i) && i > 1 && (this._page = i);
    const a = Number(e.get(Pe));
    Te.includes(a) && (this._pageSize = a);
    const s = e.get(De);
    s && (this._orderBy = s, this._orderDescending = e.get(Fe) === "true"), this.readFilterState(e);
  }
  #_() {
    if (!this.isConnected)
      return;
    const e = new URLSearchParams();
    this._page > 1 && e.set(Oe, String(this._page)), this._pageSize !== j && e.set(Pe, String(this._pageSize)), this._orderBy === this.#s && this._orderDescending === this.#o || (e.set(De, this._orderBy), e.set(Fe, String(this._orderDescending))), this.writeFilterState(e);
    const a = e.toString(), s = window.location.pathname + (a ? `?${a}` : "");
    s !== window.location.pathname + window.location.search && window.history.replaceState(window.history.state, "", s);
  }
  async loadPage() {
    this.#i++;
    const e = this.#i, i = this.hasFilters();
    this._loading = !0, this.#_();
    const { data: a, error: s } = await this.fetchPage((this._page - 1) * this._pageSize, this._pageSize);
    if (e !== this.#i)
      return;
    if (this._loading = !1, !a) {
      if (Ce.isUmbCancelError(s))
        return;
      const o = this.#c(s);
      if (o === fi && this.#a) {
        this.#w(), this.loadPage(), this.loadFilterOptions();
        return;
      }
      this._loadError = o === bi ? "forbidden" : "failed";
      return;
    }
    this.#a = void 0, this._loadError = void 0;
    const n = Math.max(1, Math.ceil(a.total / this._pageSize));
    if (a.items.length === 0 && this._page > n) {
      this._page = n, this.loadPage();
      return;
    }
    this.itemsLoaded(a), this._items = a.items, this._total = a.total, this._totalBytes = this.totalBytes(a), this._isComparable = !i, this._tableItems = a.items.map((o) => this.buildRow(o)), this._loaded = !0;
  }
  #w() {
    if (this.#a === "order") {
      this._page = 1, this._orderBy = this.#s, this._orderDescending = this.#o, this.#a = "filters";
      return;
    }
    this.readFilterState(new URLSearchParams()), this.#a = void 0;
  }
  #c(e) {
    return kt.isUmbApiError(e) ? e.status : e?.status;
  }
  applyFilters() {
    window.clearTimeout(this.#n), this._page = 1, this.clearSelection(), this.#t.clear(), this.loadPage(), this.loadFilterOptions();
  }
  #x(e) {
    if (window.clearTimeout(this.#n), e.type === "text") {
      this.#n = window.setTimeout(() => this.applyFilters(), hi);
      return;
    }
    this.applyFilters();
  }
  #u() {
    this.resetFilters(), this.applyFilters();
  }
  onFilterOptionsLoaded() {
    this.reconcileFilters() && this.applyFilters();
  }
  reconcileFilters() {
    return !1;
  }
  // A value that is not a number would make every request of the tab fail
  readNumberParam(e, i) {
    const a = e.get(i) ?? "";
    return /^-?\d+$/.test(a) ? a : "";
  }
  keepOption(e, i) {
    return e === "" || i.includes(e) ? e : "";
  }
  clearSelection() {
    this._selection = [], this.selectedItems.clear();
  }
  #h(e) {
    const i = e.target;
    this._selection = [...i.selection];
    for (const a of this._items)
      this._selection.includes(a.id) && this.selectedItems.set(a.id, a);
    for (const a of [...this.selectedItems.keys()])
      this._selection.includes(a) || this.selectedItems.delete(a);
  }
  #$(e) {
    const i = e.target;
    this._orderBy = i.orderingColumn, this._orderDescending = i.orderingDesc, this._page = 1, this.loadPage();
  }
  async #C(e) {
    const i = e.target;
    this._page = i.page, this._pageSize = i.pageSize, await this.loadPage(), requestAnimationFrame(() => this.#z());
  }
  // The pager is below the table, so a long page would open at its end. A short page stays in place, for quick clicks on "Next".
  #z() {
    if (!this._table || this._pageSize === j)
      return;
    this._table.getBoundingClientRect().top < 0 && this._table.scrollIntoView({ block: "start" });
  }
  async runAction(e) {
    if (!(this._busy || this._selection.length === 0)) {
      this._busy = !0, this.#e = !1;
      try {
        await e();
      } finally {
        this._busy = !1, this._progress = void 0;
      }
    }
  }
  /** Sends the items in parts. After each part the processed rows leave the list, the others show why they stay. */
  async processItems(e) {
    const i = {
      notProcessedCount: 0,
      serverErrorCount: 0,
      noAnswerCount: 0,
      hasLeft: !1
    }, a = se[e.verb].progress, s = e.parts.flat().length, n = [];
    let o = 0, g = 0, p = Promise.resolve();
    this.#S();
    for (const u of e.skipped ?? [])
      this.#d(e.verb, u.id, u.shortReason ?? String(u.reason));
    this._progress = { term: a, done: o, total: s, needsOpenPage: !0 };
    for (const u of e.parts) {
      if (this.#e) {
        i.hasLeft = !0;
        break;
      }
      const { data: w, error: X } = await this.request(e.send(u));
      if (o += u.length, !w) {
        this.#E(i, u.length, this.#c(X));
        break;
      }
      const A = w.results.map((x) => e.readResult(x)), L = A.filter((x) => !x.reason).map((x) => x.id), C = A.filter((x) => x.reason);
      g += L.length, n.push(...C), this._progress = { term: a, done: o, total: s, needsOpenPage: !0 };
      for (const x of C)
        this.#d(e.verb, x.id, x.reason ?? "");
      const xt = this.#i;
      p = p.then(() => this.#k(L, xt));
    }
    await p, i.notProcessedCount += s - o, this._progress = void 0, g > 0 && !this.#e && this._statusElement?.reload(), await this.#D(e, g, n, i);
  }
  #d(e, i, a) {
    this.#t.set(i, this.localize.term(se[e].notDone, a)), this._selection = this._selection.filter((s) => s !== i), this.#p(i);
  }
  #S() {
    const e = [...this.#t.keys()];
    this.#t.clear();
    for (const i of e)
      this.#p(i);
  }
  #p(e) {
    const i = this._items.find((a) => a.id === e);
    i && (this._tableItems = this._tableItems.map((a) => a.id === e ? this.buildRow(i) : a));
  }
  reasonOf(e) {
    return this.#t.get(e);
  }
  renderReason(e) {
    const i = this.reasonOf(e);
    return i ? r`<div class="reason">${i}</div>` : l;
  }
  async #k(e, i) {
    if (this.#e)
      return;
    const a = this._items.map((o) => o.id).filter((o) => e.includes(o)), s = e.filter((o) => !a.includes(o));
    for (const o of s)
      this.#m(o, i);
    const n = Math.min(pi, mi / Math.max(1, a.length));
    await Promise.all(
      a.map(async (o, g) => {
        K() && await Ae(g * n);
        const p = await this._table?.fadeOutRow(o);
        this.#m(o, i), await this.updateComplete, await this._table?.updateComplete, p && this._table?.closeGap(p);
      })
    );
  }
  #m(e, i) {
    const a = this.selectedItems.get(e) ?? this._items.find((s) => s.id === e);
    this._items = this._items.filter((s) => s.id !== e), this._tableItems = this._tableItems.filter((s) => s.id !== e), this._selection = this._selection.filter((s) => s !== e), i === this.#i && (this._total = Math.max(0, this._total - 1), this._totalBytes = Math.max(0, this._totalBytes - (a ? this.itemBytes(a) : 0)));
  }
  #E(e, i, a) {
    if (a !== void 0 && vi.includes(a)) {
      e.notProcessedCount += i;
      return;
    }
    if (a === gi) {
      e.serverErrorCount += i;
      return;
    }
    e.noAnswerCount += i;
  }
  notifyCheckFailed() {
    this.#e || this.notificationContext?.peek("danger", {
      data: {
        headline: this.localize.term("umbracoCommunityCleanup_checkFailedHeadline"),
        message: this.localize.term("umbracoCommunityCleanup_checkFailed")
      }
    });
  }
  async afterChange() {
    this.clearSelection(), this.isConnected && (this.loadFilterOptions(), await this.loadPage());
  }
  loadFilterOptions() {
  }
  get #f() {
    return this._analysisStatus !== void 0 && !this._analysisStatus.lastAnalysisFinished;
  }
  #O(e) {
    const { status: i, isFirst: a, hasFinished: s } = e.detail, n = this.#f;
    if (this._analysisStatus = i, !!i.lastAnalysisFinished) {
      if (s) {
        this._isComparable = !1, this._loaded = this._loaded && !n, this.afterChange();
        return;
      }
      a && this.loadFilterOptions();
    }
  }
  async #P() {
    this._startingAnalysis = !0, await this._statusElement?.runAnalysis(), this._startingAnalysis = !1;
  }
  renderNotice(e) {
    return r`<div class="notice ${e.level}">${e.text}</div>`;
  }
  renderDeleteForbidden() {
    return this._isDeleteForbidden ? this.renderNotice({ level: "warning", text: this.localize.term("umbracoCommunityCleanup_deleteForbiddenNotice") }) : l;
  }
  async confirmItems(e) {
    if (this.#e)
      return !1;
    const i = se[e.verb], a = e.willProcess.length, s = e.willNotProcess.length, n = this.localize.term(i.will, this.localize.number(a)), o = this.localize.term(i.willNot, this.localize.number(s)), g = a > 0 && s > 0, p = r`
      <style>
        /* With many warnings only the list gets smaller, so the headline and the buttons stay in a low window */
        .cleanup-dialog {
          display: flex;
          flex-direction: column;
          max-width: 640px;
          max-height: max(440px, calc(100vh - 200px));
        }

        .cleanup-dialog .texts {
          flex: none;
        }

        .cleanup-dialog .texts > p:first-child {
          margin-top: 0;
        }

        .cleanup-dialog .summary {
          font-weight: bold;
        }

        .cleanup-dialog .list {
          max-height: 40vh;
          overflow: auto;
          overflow-wrap: anywhere;
          border: 1px solid var(--uui-color-border);
          border-radius: var(--uui-border-radius);
          padding: var(--uui-size-space-4);
        }

        .cleanup-dialog .list h5 {
          margin: 0 0 var(--uui-size-space-2);
        }

        .cleanup-dialog .list ul {
          margin-block: 0;
        }

        .cleanup-dialog .list > ul + h5 {
          margin-top: var(--uui-size-space-5);
        }

        .cleanup-dialog .notice {
          margin: var(--uui-size-space-3) 0;
          padding-left: var(--uui-size-space-3);
          border-left: 4px solid var(--uui-color-border-emphasis);
        }

        .cleanup-dialog .notice.danger {
          border-left-color: var(--uui-color-danger-standalone);
        }

        .cleanup-dialog .notice.warning {
          border-left-color: var(--uui-color-warning-standalone);
        }

        .cleanup-dialog li .notice {
          margin: var(--uui-size-space-1) 0;
        }
      </style>
      <div class="cleanup-dialog">
        <div class="texts">
          <p>${e.text}</p>
          ${(e.warnings ?? []).map((u) => this.renderNotice(u))}
          <p class="summary">
            ${n}${s > 0 ? r` · ${o}` : l}
          </p>
        </div>
        <div class="list">
          ${a > 0 ? r`
                ${g ? r`<h5>${n}</h5>` : l}
                <ul>
                  ${e.willProcess.map(
      (u) => r`<li>
                      <span dir="auto">${u.name}</span>
                      ${(u.notes ?? []).map((w) => this.renderNotice(w))}
                    </li>`
    )}
                </ul>
              ` : l}
          ${s > 0 ? r`
                ${g ? r`<h5>${o}</h5>` : l}
                <ul>
                  ${e.willNotProcess.map(
      (u) => r`<li><span dir="auto">${u.name}</span>: ${u.reason}</li>`
    )}
                </ul>
              ` : l}
        </div>
      </div>
    `;
    if (a === 0) {
      try {
        await $t(this, { headline: e.headline, content: p });
      } catch {
        return !1;
      }
      return !1;
    }
    try {
      await Ct(this, {
        headline: e.headline,
        content: p,
        color: "danger",
        confirmLabel: e.confirmLabel
      });
    } catch {
      return !1;
    }
    return !0;
  }
  async #D(e, i, a, s) {
    i > 0 && this.notificationContext?.peek("positive", {
      data: {
        headline: e.doneHeadline,
        message: e.doneMessage(i)
      }
    }), await this.afterChange();
    const n = a.filter((C) => !this.#F(C.id)), o = n.slice(0, ui).map((C) => `${_i(C.name)}: ${C.reason}`), g = n.length - o.length;
    g > 0 && o.push(this.localize.term("umbracoCommunityCleanup_moreLines", this.localize.number(g)));
    const { notProcessedCount: p, serverErrorCount: u, noAnswerCount: w, hasLeft: X } = s;
    if (p > 0) {
      const C = X ? "umbracoCommunityCleanup_notSentAfterLeaving" : "umbracoCommunityCleanup_notSent";
      o.push(this.countTerm(C, p));
    }
    const A = e.failedHeadline(a.length + p), L = a.length > n.length;
    L && o.push(this.localize.term("umbracoCommunityCleanup_reasonsInList")), n.length > 0 || p > 0 ? this.notificationContext?.stay("danger", { data: { headline: A, message: o.join(`
`) } }) : L && this.notificationContext?.peek("danger", { data: { headline: A, message: o.join(`
`) } }), u > 0 && this.#b("umbracoCommunityCleanup_serverErrorHeadline", "umbracoCommunityCleanup_serverError", u), w > 0 && this.#b("umbracoCommunityCleanup_noAnswerHeadline", "umbracoCommunityCleanup_noAnswer", w);
  }
  #F(e) {
    return !this.isConnected || this._loadError ? !1 : this.#t.has(e) && this._items.some((i) => i.id === e);
  }
  #b(e, i, a) {
    this.notificationContext?.stay("warning", {
      data: {
        headline: this.localize.term(e),
        message: this.countTerm(i, a)
      }
    });
  }
  failedText(e) {
    return e ? `${this.localize.term("umbracoCommunityCleanup_statusFailed")} (${e})` : this.localize.term("umbracoCommunityCleanup_statusFailedSeeLog");
  }
  buildOptions(e, i, a, s, n) {
    if (!e)
      return;
    const o = /* @__PURE__ */ new Map();
    for (const p of e) {
      const u = a(p);
      o.set(u, (o.get(u) ?? 0) + 1);
    }
    return e.map((p) => {
      const u = a(p), w = s?.(p);
      return { name: (o.get(u) ?? 0) > 1 && w ? `${u} (${w})` : u, value: i(p), count: n?.(p) };
    });
  }
  #M() {
    return r`
      <div class="filters" ?inert=${this._busy} role="group" aria-label=${this.localize.term("umbracoCommunityCleanup_filters")}>
        ${Me(
      this.filters,
      (e) => e.key,
      (e) => r`
            <umbraco-community-cleanup-filter-chip
              .optionsFailed=${this._optionsFailed}
              .filter=${{
        ...e,
        onChange: (i) => {
          e.onChange(i), this.#x(e);
        }
      }}></umbraco-community-cleanup-filter-chip>
          `
    )}
        ${this.hasFilters() ? r`<uui-button
              compact
              class="clear-filters"
              label=${this.localize.term("umbracoCommunityCleanup_clearFilters")}
              @click=${this.#u}></uui-button>` : l}
      </div>
    `;
  }
  #T(e) {
    const i = new Set(this._items.map((n) => n.id)), a = this._selection.filter((n) => !i.has(n)).length;
    let s = 0;
    for (const n of this.selectedItems.values())
      s += this.itemBytes(n);
    return r`
      <umbraco-community-cleanup-selection-bar
        slot="footer"
        .count=${this._selection.length}
        .countOnOtherPages=${a}
        .bytes=${s}
        .progress=${this._progress}
        .disabled=${this._busy}
        @clear-selection=${() => this.clearSelection()}>
        ${e}
      </umbraco-community-cleanup-selection-bar>
    `;
  }
  #R() {
    return !this._optionsFailed || this._loadError ? l : r`
      <div class="notice warning options-notice" role="status">
        <span>${this.localize.term("umbracoCommunityCleanup_optionsFailed")}</span>
        <uui-button
          compact
          look="secondary"
          label=${this.localize.term("umbracoCommunityCleanup_retry")}
          @click=${() => this.loadFilterOptions()}></uui-button>
      </div>
    `;
  }
  /** True when a filter leaves out items that the default filters of the tab show */
  hasNarrowingFilters() {
    return this.hasFilters();
  }
  #A(e) {
    if (this.hasNarrowingFilters())
      return r`
        <umbraco-community-cleanup-empty-state
          drawing="search"
          headline=${this.localize.term("umbracoCommunityCleanup_emptyFilteredHeadline")}
          text=${e.emptyFilteredText}>
          <uui-button
            look="outline"
            label=${this.localize.term("umbracoCommunityCleanup_clearFilters")}
            @click=${this.#u}></uui-button>
        </umbraco-community-cleanup-empty-state>
      `;
    const i = this.localize.term("umbracoCommunityCleanup_emptyHeadline"), a = e.hiddenItems;
    return a && a.names.length > 0 ? r`
        <umbraco-community-cleanup-empty-state
          headline=${i}
          text=${this.localize.term("umbracoCommunityCleanup_emptyHidden", a.names.join(", "))}>
          <uui-button
            look="outline"
            label=${a.showLabel}
            @click=${() => {
      a.show(), this.applyFilters();
    }}></uui-button>
        </umbraco-community-cleanup-empty-state>
      ` : r`
      <umbraco-community-cleanup-empty-state headline=${i} text=${e.emptyText}>
        <uui-button
          look="outline"
          href=${`section/${Ot}/dashboard/overview`}
          label=${this.localize.term("umbracoCommunityCleanup_openOverview")}></uui-button>
      </umbraco-community-cleanup-empty-state>
    `;
  }
  #N(e) {
    const i = this._analysisStatus;
    return i?.isRunning ? r`
        <umbraco-community-cleanup-empty-state
          drawing="search"
          working
          headline=${this.localize.term("umbracoCommunityCleanup_firstRunHeadline")}
          text=${`${e.firstRunText} ${this.localize.term("umbracoCommunityCleanup_firstRunLeave")}`}>
        </umbraco-community-cleanup-empty-state>
      ` : i?.isQueued ? r`
        <umbraco-community-cleanup-empty-state
          drawing="search"
          headline=${this.localize.term("umbracoCommunityCleanup_firstRunQueuedHeadline")}
          text=${this.localize.term("umbracoCommunityCleanup_firstRunQueued")}>
        </umbraco-community-cleanup-empty-state>
      ` : r`
      <umbraco-community-cleanup-empty-state
        drawing="search"
        headline=${this.localize.term("umbracoCommunityCleanup_analysisNever")}
        text=${e.firstRunText}>
        <uui-button
          look="primary"
          label=${this.localize.term("umbracoCommunityCleanup_runAnalysis")}
          ?disabled=${this._startingAnalysis}
          .state=${this._startingAnalysis ? "waiting" : void 0}
          @click=${this.#P}></uui-button>
      </umbraco-community-cleanup-empty-state>
    `;
  }
  // Before the first analysis has finished the list is empty, so an empty list has to wait for the state
  #g(e) {
    return e.analysis !== void 0 && !this._analysisStatus && this._total === 0;
  }
  #I(e) {
    return this._loadError === "failed" ? r`
        <div class="state-message">
          <p>${this.localize.term("umbracoCommunityCleanup_loadFailed")}</p>
          <uui-button
            look="secondary"
            label=${this.localize.term("umbracoCommunityCleanup_retry")}
            @click=${() => {
      this.loadFilterOptions(), this.loadPage();
    }}></uui-button>
        </div>
      ` : !this._loaded || this.#g(e) ? r`<div class="state-message"><uui-loader></uui-loader></div>` : this._items.length === 0 && !this._loading && !this._busy ? this.#A(e) : r`
      ${this._loading ? r`<uui-loader-bar></uui-loader-bar>` : r`<div class="loader-space"></div>`}
      <div class="table-scroll" ?data-loading=${this._loading}>
        <umbraco-community-cleanup-table
          ?inert=${this._loading || this._busy}
          .config=${this.tableConfig}
          .columns=${e.columns}
          .items=${this._tableItems}
          .selection=${this._selection}
          .orderingColumn=${this._orderBy}
          .orderingDesc=${this._orderDescending}
          @ordered=${this.#$}
          @selected=${this.#h}
          @deselected=${this.#h}></umbraco-community-cleanup-table>
      </div>
      <umbraco-community-cleanup-pager
        ?inert=${this._busy}
        .total=${this._total}
        .page=${this._page}
        .pageSize=${this._pageSize}
        @change=${this.#C}></umbraco-community-cleanup-pager>
    `;
  }
  // The "headline" of umb-body-layout is only a text, so the title with the icon goes into its "header" slot
  #v(e) {
    return r`
      <div slot="header" class="title">
        <umbraco-community-cleanup-tab-icon .icon=${e.icon}></umbraco-community-cleanup-tab-icon>
        <h3 title=${e.headline}>${e.headline}</h3>
      </div>
    `;
  }
  // The line keeps its place while the change is hidden, so the page does not jump when a filter is set
  #B(e, i) {
    const a = this._analysisStatus?.history?.previous;
    return this._analysisStatus && !a ? l : r`
      <div class="change-line">
        <umbraco-community-cleanup-change
          .count=${i && this._isComparable ? this._total : void 0}
          .previous=${a}
          .unitTerm=${e.changeUnitTerm}></umbraco-community-cleanup-change>
      </div>
    `;
  }
  renderLayout(e) {
    if (this._loadError === "forbidden") {
      const n = this.localize.term(yi[this.section]);
      return r`
        <umb-body-layout>
          ${this.#v(e)}
          <uui-box>
            <p class="description">${e.description}</p>
            <p class="state-message">${this.localize.term("umbracoCommunityCleanup_forbidden", n)}</p>
          </uui-box>
        </umb-body-layout>
      `;
    }
    const { analysis: i } = e, a = i !== void 0 && this.#f, s = this._loaded && !this._loadError && !this.#g(e);
    return r`
      <umb-body-layout>
        ${this.#v(e)}
        <uui-box>
          <div class="summary">
            ${a ? l : r`
                  <div class="summary-text">
                    <umbraco-community-cleanup-summary
                      .count=${s ? this._total : void 0}
                      .bytes=${this._totalBytes}
                      .unitText=${e.unitText}></umbraco-community-cleanup-summary>
                    ${i ? this.#B(i, s) : l}
                    <p class="description">${e.description}</p>
                  </div>
                `}
            <umbraco-community-cleanup-analysis-status
              display=${a ? "problems" : "full"}
              .load=${i?.load}
              .start=${i?.start}
              .loadHistory=${i?.loadHistory}
              @analysis-change=${this.#O}></umbraco-community-cleanup-analysis-status>
          </div>
          ${e.notices ?? l}
          ${a ? this.#N(i) : r`${this.#M()} ${this.#R()} ${this.#I(e)}`}
        </uui-box>
        ${a ? l : this.#T(e.actions)}
      </umb-body-layout>
    `;
  }
  renderName(e, i) {
    return i ? r`<a href=${i} dir="auto">${e}</a>` : r`<span dir="auto">${e}</span>`;
  }
  renderDateAndUser(e, i) {
    return e ? r`
      <div>${this.localize.date(e, { dateStyle: "medium", timeStyle: "short" })}</div>
      ${i ? r`<div
            style="color: var(--uui-color-text-alt); font-size: var(--uui-type-small-size);"
            dir="auto">${this.localize.term("umbracoCommunityCleanup_by", i)}</div>` : l}
    ` : l;
  }
}
m([
  h()
], f.prototype, "_items");
m([
  h()
], f.prototype, "_total");
m([
  h()
], f.prototype, "_page");
m([
  h()
], f.prototype, "_pageSize");
m([
  h()
], f.prototype, "_orderBy");
m([
  h()
], f.prototype, "_orderDescending");
m([
  h()
], f.prototype, "_loading");
m([
  h()
], f.prototype, "_loaded");
m([
  h()
], f.prototype, "_loadError");
m([
  h()
], f.prototype, "_optionsFailed");
m([
  h()
], f.prototype, "_selection");
m([
  h()
], f.prototype, "_busy");
m([
  h()
], f.prototype, "_progress");
m([
  h()
], f.prototype, "_isDeleteForbidden");
m([
  h()
], f.prototype, "_analysisStatus");
m([
  h()
], f.prototype, "_startingAnalysis");
m([
  h()
], f.prototype, "_tableItems");
m([
  h()
], f.prototype, "_totalBytes");
m([
  h()
], f.prototype, "_isComparable");
m([
  me("umbraco-community-cleanup-table")
], f.prototype, "_table");
m([
  me("umbraco-community-cleanup-analysis-status")
], f.prototype, "_statusElement");
const wi = k`(max-width: 1500px)`, Ri = [
  Et,
  k`
    :host {
      display: block;
      height: 100%;
      --cleanup-tint: color-mix(in srgb, var(--uui-color-selected) 12%, var(--uui-color-surface));
      --cleanup-danger-text: color-mix(in srgb, var(--uui-color-danger-standalone) 55%, var(--uui-color-text));
    }

    .title {
      display: flex;
      align-items: center;
      gap: var(--uui-size-space-4);
      min-width: 0;
    }

    .title umbraco-community-cleanup-tab-icon {
      width: 36px;
      height: 36px;
    }

    .title h3 {
      margin: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .summary {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--uui-size-space-4) var(--uui-size-space-6);
      margin-bottom: var(--uui-size-space-5);
    }

    .summary-text {
      flex: 1 1 420px;
    }

    .change-line {
      min-height: 24px;
      margin-top: var(--uui-size-space-1);
      font-size: 16px;
      line-height: 24px;
    }

    .description {
      margin: var(--uui-size-space-2) 0 0;
    }

    .filters {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--uui-size-space-3);
      margin-bottom: var(--uui-size-space-3);
    }

    .clear-filters {
      --uui-button-font-weight: 700;
      --uui-button-padding-left-factor: 2;
      --uui-button-padding-right-factor: 2;
    }

    .loader-space {
      height: 4px;
    }

    uui-loader-bar {
      height: 4px;
    }

    /*
     * Scrolls only sideways: with "clip" the header of the table sticks to the page and not to this box.
     * The scroll container of Umbraco hides the scrollbars inside it until the mouse is over the page, so this box has its own color.
     * As a container it does not pass the width of the table on: Umbraco's split panel grows with its content after the side menu
     * was resized, and a wide table would push the part above it out of the window.
     */
    .table-scroll {
      container-type: inline-size;
      overflow-x: auto;
      overflow-y: clip;
      scrollbar-color: var(--uui-color-border-emphasis) transparent;
      transition: opacity 120ms;
    }

    .table-scroll[data-loading] {
      opacity: 0.5;
    }

    .table-scroll umbraco-community-cleanup-table {
      display: inline-block;
      min-width: 100%;
      vertical-align: top;
    }

    @container ${wi} {
      .table-scroll umbraco-community-cleanup-table {
        --cleanup-cell-padding: 6px;
        --cleanup-header-wrap: normal;
      }
    }

    .state-message {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--uui-size-space-3);
      margin: var(--uui-size-space-5) 0;
    }

    .notice {
      margin: 0 0 var(--uui-size-space-4);
      padding: var(--uui-size-space-2) var(--uui-size-space-4);
      border-left: 4px solid var(--uui-color-border-emphasis);
      background-color: var(--uui-color-surface-alt);
    }

    .notice.danger {
      border-left-color: var(--uui-color-danger-standalone);
    }

    .notice.warning {
      border-left-color: var(--uui-color-warning-standalone);
    }

    .options-notice {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--uui-size-space-3);
    }
  `
];
export {
  f as C,
  Ri as c,
  _i as i,
  wi as n,
  Mi as p,
  Ti as s
};
//# sourceMappingURL=list-workspace-base-euLUZbu5.js.map
