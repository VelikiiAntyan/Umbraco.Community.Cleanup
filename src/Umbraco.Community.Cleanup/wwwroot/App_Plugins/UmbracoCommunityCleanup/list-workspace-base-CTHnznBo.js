import { nothing as l, html as o, css as k, property as b, customElement as M, svg as N, state as d, query as me, repeat as Re } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as T } from "@umbraco-cms/backoffice/lit-element";
import { umbInfoModal as Ot, umbConfirmModal as Pt } from "@umbraco-cms/backoffice/modal";
import { UMB_NOTIFICATION_CONTEXT as Dt } from "@umbraco-cms/backoffice/notification";
import { tryExecute as Ft, UmbCancelError as Se, UmbApiError as Mt } from "@umbraco-cms/backoffice/resources";
import { UmbTextStyles as Tt } from "@umbraco-cms/backoffice/style";
import { D as j, P as Ne, a as At } from "./bundle.manifests-CCSYq-ej.js";
import { p as Rt } from "./analysis-status.element-DjPWbCbb.js";
import { P as Z, Q as oe } from "./tab-icon.element-5-e_qfy8.js";
import { UmbChangeEvent as fe } from "@umbraco-cms/backoffice/event";
import { formatBytes as Nt } from "@umbraco-cms/backoffice/utils";
import { UmbTableElement as Ie } from "@umbraco-cms/backoffice/components";
const It = "cubic-bezier(0.2, 0, 0.38, 0.9)";
function K() {
  return !document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function Be(t) {
  return new Promise((e) => window.setTimeout(e, t));
}
const be = " / ";
function Ue(t) {
  return `⁨${t}⁩`;
}
function Bt(t) {
  return t.split(be);
}
function Le(t) {
  return o`${t.map((e, i) => o`${i > 0 ? be : l}<bdi>${e}</bdi>`)}`;
}
function We(t) {
  return t.map(Ue).join(be);
}
var Ut = Object.defineProperty, Lt = Object.getOwnPropertyDescriptor, qe = (t) => {
  throw TypeError(t);
}, G = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? Lt(e, i) : e, r = t.length - 1, n; r >= 0; r--)
    (n = t[r]) && (s = (a ? n(e, i, s) : n(s)) || s);
  return a && s && Ut(e, i, s), s;
}, Wt = (t, e, i) => e.has(t) || qe("Cannot " + i), qt = (t, e, i) => e.has(t) ? qe("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), ne = (t, e, i) => (Wt(t, e, "access private method"), i), Y, He, Ye, Ge;
let D = class extends T {
  constructor() {
    super(...arguments), qt(this, Y), this.drawing = "clean", this.headline = "", this.text = "", this.working = !1;
  }
  render() {
    return o`
      ${ne(this, Y, Ge).call(this)}
      <div role="status">
        <strong>${this.headline}</strong>
        ${this.text ? o`<p>${this.text}</p>` : l}
      </div>
      ${this.working ? o`<span class="progress unknown"><span></span></span>` : l}
      <slot></slot>
    `;
  }
};
Y = /* @__PURE__ */ new WeakSet();
He = function() {
  return N`
      <g class="sparkles">
        <path d="M28 40l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" />
        <path d="M160 16l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" />
        <path d="M168 78l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />
      </g>
    `;
};
Ye = function() {
  return N`
      <g class="magnifier" ?data-working=${this.working}>
        <path class="handle" d="M147 101l17 17" />
        <circle class="lens" cx="131" cy="85" r="22" />
        <path class="shine" d="M119 81a14 14 0 0 1 9-9" />
      </g>
    `;
};
Ge = function() {
  return o`
      <svg viewBox="0 0 190 150" aria-hidden="true">
        <ellipse class="ground" cx="95" cy="136" rx="66" ry="8" />
        <path class="bin" d="M58 52h74l-8 82H66z" />
        <path class="bin-shade" d="M96 52h36l-8 82H96z" />
        <path class="ribs" d="M76 66l4 54M95 66v54M114 66l-4 54" />
        <rect class="lid" x="50" y="42" width="90" height="12" rx="6" />
        <path class="lid-handle" d="M82 42c0-14 26-14 26 0" />
        ${this.drawing === "clean" ? ne(this, Y, He).call(this) : ne(this, Y, Ye).call(this)}
      </svg>
    `;
};
D.styles = [
  Rt,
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
var Ht = Object.defineProperty, Yt = Object.getOwnPropertyDescriptor, Xe = (t) => {
  throw TypeError(t);
}, B = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? Yt(e, i) : e, r = t.length - 1, n; r >= 0; r--)
    (n = t[r]) && (s = (a ? n(e, i, s) : n(s)) || s);
  return a && s && Ht(e, i, s), s;
}, Gt = (t, e, i) => e.has(t) || Xe("Cannot " + i), Xt = (t, e, i) => e.has(t) ? Xe("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), z = (t, e, i) => (Gt(t, e, "access private method"), i), _, Ve, ge, re, je, Qe, Ze, Ke;
const te = new Date(2024, 0, 7);
let E = class extends T {
  constructor() {
    super(...arguments), Xt(this, _), this.value = "", this._viewYear = (/* @__PURE__ */ new Date()).getFullYear(), this._viewMonth = (/* @__PURE__ */ new Date()).getMonth();
  }
  connectedCallback() {
    super.connectedCallback();
    const t = this.value ? Z(this.value) : z(this, _, Ve).call(this);
    this._viewYear = t.getFullYear(), this._viewMonth = t.getMonth();
  }
  /** Puts the focus on the selected day, else on today, else on the first day that can be picked */
  async focusDay() {
    await this.updateComplete, (this.shadowRoot?.querySelector('.day[aria-pressed="true"]') ?? this.shadowRoot?.querySelector(".day[data-today]:not(:disabled)") ?? this.shadowRoot?.querySelector(".day:not(:disabled)"))?.focus();
  }
  render() {
    const t = new Date(this._viewYear, this._viewMonth, 1);
    return o`
      <div class="month">
        <uui-button
          compact
          label=${this.localize.term("umbracoCommunityCleanup_previousMonth")}
          @click=${() => z(this, _, re).call(this, -1)}>
          <uui-icon name="icon-arrow-left"></uui-icon>
        </uui-button>
        <strong>${this.localize.date(t, { month: "long", year: "numeric" })}</strong>
        <uui-button
          compact
          label=${this.localize.term("umbracoCommunityCleanup_nextMonth")}
          @click=${() => z(this, _, re).call(this, 1)}>
          <uui-icon name="icon-arrow-right"></uui-icon>
        </uui-button>
      </div>
      <div class="grid">${z(this, _, Ze).call(this)} ${z(this, _, Ke).call(this)}</div>
    `;
  }
};
_ = /* @__PURE__ */ new WeakSet();
Ve = function() {
  const t = oe(/* @__PURE__ */ new Date());
  return this.max && t > this.max ? Z(this.max) : this.min && t < this.min ? Z(this.min) : /* @__PURE__ */ new Date();
};
ge = function() {
  const t = new Intl.Locale(this.localize.lang());
  return ((t.getWeekInfo?.() ?? t.weekInfo)?.firstDay ?? 7) % 7;
};
re = function(t) {
  const e = new Date(this._viewYear, this._viewMonth + t, 1);
  this._viewYear = e.getFullYear(), this._viewMonth = e.getMonth();
};
je = function(t) {
  this.value = t, this.dispatchEvent(new fe());
};
Qe = function(t) {
  return !!(this.min && t < this.min || this.max && t > this.max);
};
Ze = function() {
  const t = z(this, _, ge).call(this), e = [];
  for (let i = 0; i < 7; i++) {
    const a = (t + i) % 7, s = new Date(te.getFullYear(), te.getMonth(), te.getDate() + a);
    e.push(o`<div class="weekday">${this.localize.date(s, { weekday: "short" })}</div>`);
  }
  return e;
};
Ke = function() {
  const t = new Date(this._viewYear, this._viewMonth, 1), e = new Date(this._viewYear, this._viewMonth + 1, 0).getDate(), i = (t.getDay() - z(this, _, ge).call(this) + 7) % 7, a = oe(/* @__PURE__ */ new Date()), s = [];
  for (let r = 0; r < i; r++)
    s.push(o`<div></div>`);
  for (let r = 1; r <= e; r++) {
    const n = new Date(this._viewYear, this._viewMonth, r), g = oe(n), p = this.localize.date(n, { dateStyle: "full" });
    s.push(o`
        <button
          type="button"
          class="day"
          aria-label=${p}
          aria-pressed=${g === this.value ? "true" : "false"}
          ?data-today=${g === a}
          ?disabled=${z(this, _, Qe).call(this, g)}
          @click=${() => z(this, _, je).call(this, g)}>
          ${r}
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
  d()
], E.prototype, "_viewYear", 2);
B([
  d()
], E.prototype, "_viewMonth", 2);
E = B([
  M("umbraco-community-cleanup-calendar")
], E);
var Vt = Object.defineProperty, jt = Object.getOwnPropertyDescriptor, Je = (t) => {
  throw TypeError(t);
}, U = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? jt(e, i) : e, r = t.length - 1, n; r >= 0; r--)
    (n = t[r]) && (s = (a ? n(e, i, s) : n(s)) || s);
  return a && s && Vt(e, i, s), s;
}, Qt = (t, e, i) => e.has(t) || Je("Cannot " + i), Zt = (t, e, i) => e.has(t) ? Je("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), u = (t, e, i) => (Qt(t, e, "access private method"), i), c, ve, ye, et, _e, we, tt, it, xe, at, st, $e, Ce, ot, nt, rt, lt, ct, ut, ht;
const Kt = 9, ke = 3;
let O = class extends T {
  constructor() {
    super(...arguments), Zt(this, c), this.optionsFailed = !1, this._isOpen = !1, this._search = "";
  }
  // The options can arrive after the editor was opened
  updated(t) {
    super.updated(t);
    const e = t.get("filter"), i = e?.type === "select" && !e.options;
    this._isOpen && i && this.shadowRoot?.activeElement?.id === "main" && u(this, c, xe).call(this);
  }
  render() {
    switch (this.filter.type) {
      case "toggle":
        return u(this, c, ut).call(this, this.filter);
      case "text":
        return u(this, c, ht).call(this, this.filter);
      default:
        return u(this, c, ct).call(this, this.filter);
    }
  }
};
c = /* @__PURE__ */ new WeakSet();
ve = function(t) {
  this.filter.type !== "toggle" && this.filter.onChange(t);
};
ye = function() {
  this.shadowRoot?.querySelector("#main")?.focus();
};
et = function() {
  u(this, c, ve).call(this, ""), u(this, c, ye).call(this);
};
_e = function() {
  this._editor?.hidePopover(), u(this, c, ye).call(this);
};
we = function(t) {
  u(this, c, _e).call(this), t !== this.filter.value && u(this, c, ve).call(this, t);
};
tt = function(t) {
  t.newState === "open" && (this._search = "", this._isOpen = !0);
};
it = async function(t) {
  if (t.newState !== "open") {
    this._isOpen = !1;
    return;
  }
  await this.updateComplete, u(this, c, xe).call(this);
};
xe = function() {
  const t = this.shadowRoot?.querySelector(
    "umbraco-community-cleanup-calendar"
  );
  if (t) {
    t.focusDay();
    return;
  }
  (this.shadowRoot?.querySelector("#search") ?? this.shadowRoot?.querySelector('.option[aria-selected="true"]') ?? this.shadowRoot?.querySelector(".option"))?.focus();
};
at = function(t) {
  if (t.key === "Escape") {
    t.preventDefault(), t.stopPropagation(), u(this, c, _e).call(this);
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
st = function(t) {
  const e = t.relatedTarget;
  e && e.id !== "main" && !this._editor?.contains(e) && this._editor?.hidePopover();
};
$e = function(t) {
  return o`
      <button
        type="button"
        class="remove"
        aria-label=${this.localize.term("umbracoCommunityCleanup_removeFilter", t)}
        @click=${u(this, c, et)}>
        <span aria-hidden="true">×</span>
      </button>
    `;
};
Ce = function(t, e) {
  return e.hasPaths ? Bt(t.name) : [t.name];
};
ot = function(t, e) {
  const i = u(this, c, Ce).call(this, t, e), a = t.count !== void 0;
  return o`
      <button
        type="button"
        class="option ${a ? "counted" : ""}"
        role="option"
        tabindex="-1"
        aria-selected=${t.value === e.value ? "true" : "false"}
        title=${We(i)}
        @click=${() => u(this, c, we).call(this, t.value)}>
        <span class="name">${Le(i)}</span>
        ${a ? o`<span class="count">${this.localize.number(t.count ?? 0)}</span>` : l}
      </button>
    `;
};
nt = function(t) {
  if (!t.options) {
    const a = this.optionsFailed ? "umbracoCommunityCleanup_optionsFailed" : "umbracoCommunityCleanup_optionsLoading";
    return o`<p class="no-options">${this.localize.term(a)}</p>`;
  }
  const e = this._search.trim().toLocaleLowerCase(), i = e ? t.options.filter((a) => a.name.toLocaleLowerCase().includes(e)) : t.options;
  return o`
      ${t.options.length >= Kt ? o`<input
            id="search"
            type="text"
            autocomplete="off"
            dir="auto"
            aria-label=${this.localize.term("umbracoCommunityCleanup_searchOptions")}
            placeholder=${this.localize.term("umbracoCommunityCleanup_searchOptions")}
            .value=${this._search}
            @input=${(a) => this._search = a.target.value} />` : l}
      <div class="options" role="listbox" tabindex="-1" aria-label=${t.label}>
        ${i.map((a) => u(this, c, ot).call(this, a, t))}
      </div>
      ${i.length === 0 ? o`<p class="no-options">${this.localize.term("umbracoCommunityCleanup_noOptions")}</p>` : l}
      ${t.note ? o`<p class="note">${t.note}</p>` : l}
    `;
};
rt = function(t) {
  return t.type === "select" ? u(this, c, nt).call(this, t) : o`
      <umbraco-community-cleanup-calendar
        .value=${t.value}
        .min=${t.min || void 0}
        .max=${t.max || void 0}
        @change=${(e) => {
    e.stopPropagation(), u(this, c, we).call(this, e.target.value);
  }}></umbraco-community-cleanup-calendar>
    `;
};
lt = function(t) {
  if (t.type === "date")
    return o`${t.label} ${this.localize.date(Z(t.value), { dateStyle: "medium" })}`;
  const e = t.options?.find((r) => r.value === t.value);
  if (!e)
    return o`${t.label}: …`;
  const i = u(this, c, Ce).call(this, e, t), a = i.length > ke ? "… / " : l, s = Le(i.slice(-ke));
  return o`${t.label}: <span class="value" title=${We(i)}>${a}${s}</span>`;
};
ct = function(t) {
  const e = t.value !== "";
  return o`
      <span class="chip ${e ? "on" : ""}">
        <button type="button" id="main" popovertarget="editor" aria-haspopup="dialog">
          ${e ? u(this, c, lt).call(this, t) : o`<span aria-hidden="true">+</span> ${t.label}`}
        </button>
        ${e ? u(this, c, $e).call(this, t.label) : l}
      </span>
      <uui-popover-container
        id="editor"
        placement="bottom-start"
        margin="6"
        @beforetoggle=${u(this, c, tt)}
        @toggle=${u(this, c, it)}
        @keydown=${u(this, c, at)}
        @focusout=${u(this, c, st)}>
        ${this._isOpen ? o`<div class="editor">${u(this, c, rt).call(this, t)}</div>` : l}
      </uui-popover-container>
    `;
};
ut = function(t) {
  return o`
      <span class="chip ${t.value ? "on" : ""}">
        <button
          type="button"
          id="main"
          aria-pressed=${t.value ? "true" : "false"}
          @click=${() => t.onChange(!t.value)}>
          ${t.value ? l : o`<span aria-hidden="true">+</span>`} ${t.label}
          ${t.value ? o`<span class="cross" aria-hidden="true">×</span>` : l}
        </button>
      </span>
    `;
};
ht = function(t) {
  return o`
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
        ${t.value ? u(this, c, $e).call(this, t.label) : l}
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
    `
];
U([
  b({ attribute: !1 })
], O.prototype, "filter", 2);
U([
  b({ type: Boolean })
], O.prototype, "optionsFailed", 2);
U([
  d()
], O.prototype, "_isOpen", 2);
U([
  d()
], O.prototype, "_search", 2);
U([
  me("#editor")
], O.prototype, "_editor", 2);
O = U([
  M("umbraco-community-cleanup-filter-chip")
], O);
var Jt = Object.defineProperty, ei = Object.getOwnPropertyDescriptor, dt = (t) => {
  throw TypeError(t);
}, J = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? ei(e, i) : e, r = t.length - 1, n; r >= 0; r--)
    (n = t[r]) && (s = (a ? n(e, i, s) : n(s)) || s);
  return a && s && Jt(e, i, s), s;
}, ti = (t, e, i) => e.has(t) || dt("Cannot " + i), ii = (t, e, i) => e.has(t) ? dt("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), y = (t, e, i) => (ti(t, e, "access private method"), i), v, ee, pt, mt, le, W, ft, bt, gt, vt;
const Ee = 5, ai = {
  first: N`<path d="M8 3 3 8l5 5M13 3 8 8l5 5" />`,
  previous: N`<path d="M10 3 5 8l5 5" />`,
  next: N`<path d="m6 3 5 5-5 5" />`,
  last: N`<path d="m3 3 5 5-5 5M8 3l5 5-5 5" />`
};
let I = class extends T {
  constructor() {
    super(...arguments), ii(this, v), this.total = 0, this.page = 1, this.pageSize = j;
  }
  render() {
    if (this.total === 0)
      return l;
    const t = Math.ceil(this.total / this.pageSize);
    return o`
      <div class="pager">
        ${t > 1 ? y(this, v, bt).call(this, t) : l}
        <div class="controls">
          ${t > 1 ? y(this, v, gt).call(this, t) : l} ${y(this, v, vt).call(this)}
        </div>
      </div>
    `;
  }
};
v = /* @__PURE__ */ new WeakSet();
ee = function(t) {
  t !== this.page && (this.page = t, this.dispatchEvent(new fe()));
};
pt = function(t, e) {
  const i = t.target, a = Math.round(Number(i.value));
  if (!(i.value.trim() !== "" && Number.isFinite(a))) {
    i.value = String(this.page);
    return;
  }
  const r = Math.min(Math.max(a, 1), e);
  i.value = String(r), y(this, v, ee).call(this, r);
};
mt = function(t) {
  const e = t.target;
  this.pageSize = Number(e.value), this.page = 1, this.dispatchEvent(new fe());
};
le = function() {
  return o`<span class="dots" aria-hidden="true">…</span>`;
};
W = function(t, e, i, a) {
  return o`<button
      type="button"
      title=${e}
      aria-label=${e}
      ?disabled=${a}
      @click=${() => y(this, v, ee).call(this, i)}>
      <svg viewBox="0 0 16 16" aria-hidden="true">${ai[t]}</svg>
    </button>`;
};
ft = function(t) {
  const e = t === this.page;
  return o`<button
      type="button"
      class="page"
      tabindex=${e ? "-1" : "0"}
      aria-current=${e ? "page" : l}
      aria-label=${this.localize.term("umbracoCommunityCleanup_pagerGoToPage", t)}
      @click=${() => y(this, v, ee).call(this, t)}>
      ${t}
    </button>`;
};
bt = function(t) {
  const e = Math.max(1, this.page - Ee), i = Math.min(t, this.page + Ee), a = [];
  for (let n = e; n <= i; n++)
    a.push(n);
  const s = this.page <= 1, r = this.page >= t;
  return o`
      <nav aria-label=${this.localize.term("umbracoCommunityCleanup_pagerPage")}>
        <span class="group">
          ${y(this, v, W).call(this, "first", this.localize.term("umbracoCommunityCleanup_pagerFirst"), 1, s)}
          ${y(this, v, W).call(this, "previous", this.localize.term("umbracoCommunityCleanup_pagerPrevious"), this.page - 1, s)}
          ${e > 1 ? y(this, v, le).call(this) : l}
        </span>
        ${Re(
    a,
    (n) => n,
    (n) => y(this, v, ft).call(this, n)
  )}
        <span class="group">
          ${i < t ? y(this, v, le).call(this) : l}
          ${y(this, v, W).call(this, "next", this.localize.term("umbracoCommunityCleanup_pagerNext"), this.page + 1, r)}
          ${y(this, v, W).call(this, "last", this.localize.term("umbracoCommunityCleanup_pagerLast"), t, r)}
        </span>
      </nav>
    `;
};
gt = function(t) {
  return o`
      <label>
        ${this.localize.term("umbracoCommunityCleanup_pagerPage")}
        <input
          type="number"
          min="1"
          max=${t}
          aria-label=${this.localize.term("umbracoCommunityCleanup_pagerGoTo")}
          .value=${String(this.page)}
          @change=${(e) => y(this, v, pt).call(this, e, t)} />
        ${this.localize.term("umbracoCommunityCleanup_pagerOf", this.localize.number(t))}
      </label>
    `;
};
vt = function() {
  const t = this.localize.term("umbracoCommunityCleanup_pageSize");
  return o`
      <label>
        ${t}
        <select aria-label=${t} @change=${y(this, v, mt)}>
          ${Ne.map(
    (e) => o`<option value=${e} .selected=${e === this.pageSize}>${e}</option>`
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
var si = Object.defineProperty, oi = Object.getOwnPropertyDescriptor, yt = (t) => {
  throw TypeError(t);
}, A = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? oi(e, i) : e, r = t.length - 1, n; r >= 0; r--)
    (n = t[r]) && (s = (a ? n(e, i, s) : n(s)) || s);
  return a && s && si(e, i, s), s;
}, _t = (t, e, i) => e.has(t) || yt("Cannot " + i), ie = (t, e, i) => (_t(t, e, "read from private field"), i ? i.call(t) : e.get(t)), ni = (t, e, i) => e.has(t) ? yt("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), H = (t, e, i) => (_t(t, e, "access private method"), i), $, Q, wt, ce, xt, $t;
let S = class extends T {
  constructor() {
    super(...arguments), ni(this, $), this.count = 0, this.countOnOtherPages = 0, this.bytes = 0, this.disabled = !1;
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
    return o`
      <div class="space" ?data-open=${ie(this, $, Q)} ?inert=${!ie(this, $, Q)}>
        <div class="clip">
          <div class="bar" ?data-progress=${e}>
            <div class="text" role="status">
              ${t?.progress ? H(this, $, xt).call(this, t.progress) : H(this, $, $t).call(this, t?.count ?? 0, t?.countOnOtherPages ?? 0, t?.bytes ?? 0)}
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
wt = function() {
  this.dispatchEvent(new CustomEvent("clear-selection"));
};
ce = function(t, e) {
  return this.localize.term(t, e, this.localize.number(e));
};
xt = function(t) {
  const e = this.localize.term(
    t.term,
    this.localize.number(t.done),
    this.localize.number(t.total)
  );
  return o`
      <div class="fill" style="width: ${t.done / Math.max(1, t.total) * 100}%"></div>
      <strong class="info">${e}</strong>
      ${t.needsOpenPage ? o`<span class="hint">${this.localize.term("umbracoCommunityCleanup_keepPageOpen")}</span>` : l}
    `;
};
$t = function(t, e, i) {
  return o`
      <span class="info">
        <strong>${H(this, $, ce).call(this, "umbracoCommunityCleanup_selected", t)}</strong>
        ${e > 0 ? o`<span>${H(this, $, ce).call(this, "umbracoCommunityCleanup_selectedOnOtherPages", e)}</span>` : l}
        ${i > 0 ? o`<span>${Nt(i, { culture: this.localize.lang() })}</span>` : l}
      </span>
      <uui-button
        compact
        class="clear"
        look="secondary"
        label=${this.localize.term("umbracoCommunityCleanup_clearSelection")}
        ?disabled=${this.disabled}
        @click=${H(this, $, wt)}></uui-button>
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
A([
  b({ type: Number })
], S.prototype, "count", 2);
A([
  b({ type: Number })
], S.prototype, "countOnOtherPages", 2);
A([
  b({ type: Number })
], S.prototype, "bytes", 2);
A([
  b({ type: Boolean })
], S.prototype, "disabled", 2);
A([
  b({ attribute: !1 })
], S.prototype, "progress", 2);
A([
  d()
], S.prototype, "_shown", 2);
S = A([
  M("umbraco-community-cleanup-selection-bar")
], S);
var ri = Object.defineProperty, li = Object.getOwnPropertyDescriptor, Ct = (t) => {
  throw TypeError(t);
}, X = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? li(e, i) : e, r = t.length - 1, n; r >= 0; r--)
    (n = t[r]) && (s = (a ? n(e, i, s) : n(s)) || s);
  return a && s && ri(e, i, s), s;
}, ze = (t, e, i) => e.has(t) || Ct("Cannot " + i), Oe = (t, e, i) => (ze(t, e, "read from private field"), e.get(t)), Pe = (t, e, i) => e.has(t) ? Ct("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), ue = (t, e, i, a) => (ze(t, e, "write to private field"), e.set(t, i), i), ae = (t, e, i) => (ze(t, e, "access private method"), i), P, q, zt, he;
const ci = 500;
let F = class extends T {
  constructor() {
    super(...arguments), Pe(this, q), this.bytes = 0, this.unitText = () => "", Pe(this, P);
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
    ae(this, q, zt).call(this, this._shown, e);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), ae(this, q, he).call(this), this.count !== void 0 && (this._shown = { count: this.count, bytes: this.bytes });
  }
  render() {
    return !this._shown || this.count === void 0 ? o`<div class="number" aria-hidden="true">&nbsp;</div>` : o`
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
zt = function(t, e) {
  const i = performance.now(), a = (s) => {
    const r = Math.min(1, Math.max(0, (s - i) / ci)), n = 1 - (1 - r) ** 3;
    this._shown = {
      count: Math.round(t.count + (e.count - t.count) * n),
      bytes: t.bytes + (e.bytes - t.bytes) * n
    }, ue(this, P, r < 1 ? window.requestAnimationFrame(a) : void 0);
  };
  ue(this, P, window.requestAnimationFrame(a));
};
he = function() {
  Oe(this, P) !== void 0 && (window.cancelAnimationFrame(Oe(this, P)), ue(this, P, void 0));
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
X([
  b({ type: Number })
], F.prototype, "count", 2);
X([
  b({ type: Number })
], F.prototype, "bytes", 2);
X([
  b({ attribute: !1 })
], F.prototype, "unitText", 2);
X([
  d()
], F.prototype, "_shown", 2);
F = X([
  M("umbraco-community-cleanup-summary")
], F);
var ui = Object.getOwnPropertyDescriptor, St = (t) => {
  throw TypeError(t);
}, hi = (t, e, i, a) => {
  for (var s = a > 1 ? void 0 : a ? ui(e, i) : e, r = t.length - 1, n; r >= 0; r--)
    (n = t[r]) && (s = n(s) || s);
  return s;
}, di = (t, e, i) => e.has(t) || St("Cannot " + i), pi = (t, e, i) => e.has(t) ? St("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), mi = (t, e, i) => (di(t, e, "access private method"), i), de, kt;
const De = 180, fi = 200;
let pe = class extends Ie {
  constructor() {
    super(...arguments), pi(this, de);
  }
  /** Fades the row out. The caller then takes it out of `items` and calls `closeGap`. */
  async fadeOutRow(t) {
    const e = mi(this, de, kt).call(this, t);
    if (!e || !K())
      return;
    const i = e.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translateX(28px)" }
      ],
      { duration: De, easing: "cubic-bezier(0.2, 0, 1, 0.9)", fill: "forwards" }
    );
    await Promise.race([i.finished.catch(() => {
    }), Be(De * 2)]);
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
          duration: fi,
          easing: It,
          composite: "add"
        });
  }
};
de = /* @__PURE__ */ new WeakSet();
kt = function(t) {
  return this.shadowRoot?.querySelector(`uui-table-row[data-sortable-id="${CSS.escape(t)}"]`) ?? void 0;
};
pe.styles = [
  ...Ie.styles,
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
      uui-table-cell :is([dir="auto"], bdi) {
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
pe = hi([
  M("umbraco-community-cleanup-table")
], pe);
var bi = Object.defineProperty, m = (t, e, i, a) => {
  for (var s = void 0, r = t.length - 1, n; r >= 0; r--)
    (n = t[r]) && (s = n(e, i, s) || s);
  return s && bi(e, i, s), s;
};
const gi = 10, vi = 300, yi = 20, _i = 90, wi = 1500, xi = 400, $i = 403, Ci = 500, zi = [400, 401, 403, 404, 405, 409, 411, 413, 415, 429, 521, 522, 523, 525, 526, 530], Si = {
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
}, Fe = "page", Me = "pageSize", Te = "orderBy", Ae = "desc";
function Ui(t, e) {
  return t <= yi ? 1 : e;
}
function Li(t, e) {
  const i = [];
  for (let a = 0; a < t.length; a += e)
    i.push(t.slice(a, a + e));
  return i;
}
class f extends T {
  constructor() {
    super(), this._items = [], this._total = 0, this._page = 1, this._pageSize = j, this._orderBy = "", this._orderDescending = !1, this._loading = !1, this._loaded = !1, this._optionsFailed = !1, this._selection = [], this._busy = !1, this._isDeleteForbidden = !1, this._startingAnalysis = !1, this._tableItems = [], this._totalBytes = 0, this._isComparable = !1, this.selectedItems = /* @__PURE__ */ new Map(), this.#t = /* @__PURE__ */ new Map(), this.tableConfig = {
      allowSelection: !0
    }, this.#i = 0, this.#s = "", this.#o = !1, this.#l = !1, this.#n = 0, this.#e = !1, this.consumeContext(Dt, (e) => {
      this.notificationContext = e ?? this.notificationContext;
    });
  }
  #t;
  #i;
  #s;
  #o;
  #l;
  #a;
  #n;
  #e;
  #r;
  connectedCallback() {
    super.connectedCallback(), this.#y(), this.firstLoad();
  }
  disconnectedCallback() {
    super.disconnectedCallback(), window.clearTimeout(this.#r), this.#e = !0;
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
    return Ft(this, e, { disableNotifications: !0 });
  }
  async requestFilterOptions(e) {
    this.#n++;
    const i = this.#n, { data: a, error: s } = await this.request(e);
    if (i === this.#n) {
      if (a)
        return this._optionsFailed = !1, a;
      this._optionsFailed = !Se.isUmbCancelError(s);
    }
  }
  countTerm(e, i) {
    return this.localize.term(e, i, this.localize.number(i));
  }
  nameOf(e, i) {
    const a = this.selectedItems.get(e) ?? this._items.find((n) => n.id === e), s = a ? this.itemName(a) : "";
    return i || s || this.localize.term("umbracoCommunityCleanup_unknownName");
  }
  #y() {
    if (this.#l)
      return;
    this.#l = !0, this.#s = this._orderBy, this.#o = this._orderDescending;
    const e = new URLSearchParams(window.location.search);
    this.#a = e.toString() ? "order" : void 0;
    const i = Number(e.get(Fe));
    Number.isInteger(i) && i > 1 && (this._page = i);
    const a = Number(e.get(Me));
    Ne.includes(a) && (this._pageSize = a);
    const s = e.get(Te);
    s && (this._orderBy = s, this._orderDescending = e.get(Ae) === "true"), this.readFilterState(e);
  }
  #_() {
    if (!this.isConnected)
      return;
    const e = new URLSearchParams();
    this._page > 1 && e.set(Fe, String(this._page)), this._pageSize !== j && e.set(Me, String(this._pageSize)), this._orderBy === this.#s && this._orderDescending === this.#o || (e.set(Te, this._orderBy), e.set(Ae, String(this._orderDescending))), this.writeFilterState(e);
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
      if (Se.isUmbCancelError(s))
        return;
      const n = this.#c(s);
      if (n === xi && this.#a) {
        this.#w(), this.loadPage(), this.loadFilterOptions();
        return;
      }
      this._loadError = n === $i ? "forbidden" : "failed";
      return;
    }
    this.#a = void 0, this._loadError = void 0;
    const r = Math.max(1, Math.ceil(a.total / this._pageSize));
    if (a.items.length === 0 && this._page > r) {
      this._page = r, this.loadPage();
      return;
    }
    this.itemsLoaded(a), this._items = a.items, this._total = a.total, this._totalBytes = this.totalBytes(a), this._isComparable = !i, this._tableItems = a.items.map((n) => this.buildRow(n)), this._loaded = !0;
  }
  #w() {
    if (this.#a === "order") {
      this._page = 1, this._orderBy = this.#s, this._orderDescending = this.#o, this.#a = "filters";
      return;
    }
    this.readFilterState(new URLSearchParams()), this.#a = void 0;
  }
  #c(e) {
    return Mt.isUmbApiError(e) ? e.status : e?.status;
  }
  applyFilters() {
    window.clearTimeout(this.#r), this._page = 1, this.clearSelection(), this.#t.clear(), this.loadPage(), this.loadFilterOptions();
  }
  #x(e) {
    if (window.clearTimeout(this.#r), e.type === "text") {
      this.#r = window.setTimeout(() => this.applyFilters(), vi);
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
    }, a = se[e.verb].progress, s = e.parts.flat().length, r = [];
    let n = 0, g = 0, p = Promise.resolve();
    this.#S();
    for (const h of e.skipped ?? [])
      this.#d(e.verb, h.id, h.shortReason ?? String(h.reason));
    this._progress = { term: a, done: n, total: s, needsOpenPage: !0 };
    for (const h of e.parts) {
      if (this.#e) {
        i.hasLeft = !0;
        break;
      }
      const { data: w, error: V } = await this.request(e.send(h));
      if (n += h.length, !w) {
        this.#E(i, h.length, this.#c(V));
        break;
      }
      const R = w.results.map((x) => e.readResult(x)), L = R.filter((x) => !x.reason).map((x) => x.id), C = R.filter((x) => x.reason);
      g += L.length, r.push(...C), this._progress = { term: a, done: n, total: s, needsOpenPage: !0 };
      for (const x of C)
        this.#d(e.verb, x.id, x.reason ?? "");
      const Et = this.#i;
      p = p.then(() => this.#k(L, Et));
    }
    await p, i.notProcessedCount += s - n, this._progress = void 0, g > 0 && !this.#e && this._statusElement?.reload(), await this.#D(e, g, r, i);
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
    return i ? o`<div class="reason">${i}</div>` : l;
  }
  async #k(e, i) {
    if (this.#e)
      return;
    const a = this._items.map((n) => n.id).filter((n) => e.includes(n)), s = e.filter((n) => !a.includes(n));
    for (const n of s)
      this.#m(n, i);
    const r = Math.min(_i, wi / Math.max(1, a.length));
    await Promise.all(
      a.map(async (n, g) => {
        K() && await Be(g * r);
        const p = await this._table?.fadeOutRow(n);
        this.#m(n, i), await this.updateComplete, await this._table?.updateComplete, p && this._table?.closeGap(p);
      })
    );
  }
  #m(e, i) {
    const a = this.selectedItems.get(e) ?? this._items.find((s) => s.id === e);
    this._items = this._items.filter((s) => s.id !== e), this._tableItems = this._tableItems.filter((s) => s.id !== e), this._selection = this._selection.filter((s) => s !== e), i === this.#i && (this._total = Math.max(0, this._total - 1), this._totalBytes = Math.max(0, this._totalBytes - (a ? this.itemBytes(a) : 0)));
  }
  #E(e, i, a) {
    if (a !== void 0 && zi.includes(a)) {
      e.notProcessedCount += i;
      return;
    }
    if (a === Ci) {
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
    const { status: i, isFirst: a, hasFinished: s } = e.detail, r = this.#f;
    if (this._analysisStatus = i, !!i.lastAnalysisFinished) {
      if (s) {
        this._isComparable = !1, this._loaded = this._loaded && !r, this.afterChange();
        return;
      }
      a && this.loadFilterOptions();
    }
  }
  async #P() {
    this._startingAnalysis = !0, await this._statusElement?.runAnalysis(), this._startingAnalysis = !1;
  }
  renderNotice(e) {
    return o`<div class="notice ${e.level}">${e.text}</div>`;
  }
  renderDeleteForbidden() {
    return this._isDeleteForbidden ? this.renderNotice({ level: "warning", text: this.localize.term("umbracoCommunityCleanup_deleteForbiddenNotice") }) : l;
  }
  async confirmItems(e) {
    if (this.#e)
      return !1;
    const i = se[e.verb], a = e.willProcess.length, s = e.willNotProcess.length, r = this.localize.term(i.will, this.localize.number(a)), n = this.localize.term(i.willNot, this.localize.number(s)), g = a > 0 && s > 0, p = o`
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
          ${(e.warnings ?? []).map((h) => this.renderNotice(h))}
          <p class="summary">
            ${r}${s > 0 ? o` · ${n}` : l}
          </p>
        </div>
        <div class="list">
          ${a > 0 ? o`
                ${g ? o`<h5>${r}</h5>` : l}
                <ul>
                  ${e.willProcess.map(
      (h) => o`<li>
                      <span dir="auto">${h.name}</span>
                      ${(h.notes ?? []).map((w) => this.renderNotice(w))}
                    </li>`
    )}
                </ul>
              ` : l}
          ${s > 0 ? o`
                ${g ? o`<h5>${n}</h5>` : l}
                <ul>
                  ${e.willNotProcess.map(
      (h) => o`<li><span dir="auto">${h.name}</span>: ${h.reason}</li>`
    )}
                </ul>
              ` : l}
        </div>
      </div>
    `;
    if (a === 0) {
      try {
        await Ot(this, { headline: e.headline, content: p });
      } catch {
        return !1;
      }
      return !1;
    }
    try {
      await Pt(this, {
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
    const r = a.filter((C) => !this.#F(C.id)), n = r.slice(0, gi).map((C) => `${Ue(C.name)}: ${C.reason}`), g = r.length - n.length;
    g > 0 && n.push(this.localize.term("umbracoCommunityCleanup_moreLines", this.localize.number(g)));
    const { notProcessedCount: p, serverErrorCount: h, noAnswerCount: w, hasLeft: V } = s;
    if (p > 0) {
      const C = V ? "umbracoCommunityCleanup_notSentAfterLeaving" : "umbracoCommunityCleanup_notSent";
      n.push(this.countTerm(C, p));
    }
    const R = e.failedHeadline(a.length + p), L = a.length > r.length;
    L && n.push(this.localize.term("umbracoCommunityCleanup_reasonsInList")), r.length > 0 || p > 0 ? this.notificationContext?.stay("danger", { data: { headline: R, message: n.join(`
`) } }) : L && this.notificationContext?.peek("danger", { data: { headline: R, message: n.join(`
`) } }), h > 0 && this.#b("umbracoCommunityCleanup_serverErrorHeadline", "umbracoCommunityCleanup_serverError", h), w > 0 && this.#b("umbracoCommunityCleanup_noAnswerHeadline", "umbracoCommunityCleanup_noAnswer", w);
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
  buildOptions(e, i, a, s, r) {
    if (!e)
      return;
    const n = /* @__PURE__ */ new Map();
    for (const p of e) {
      const h = a(p);
      n.set(h, (n.get(h) ?? 0) + 1);
    }
    return e.map((p) => {
      const h = a(p), w = s?.(p);
      return { name: (n.get(h) ?? 0) > 1 && w ? `${h} (${w})` : h, value: i(p), count: r?.(p) };
    });
  }
  #M() {
    return o`
      <div class="filters" ?inert=${this._busy} role="group" aria-label=${this.localize.term("umbracoCommunityCleanup_filters")}>
        ${Re(
      this.filters,
      (e) => e.key,
      (e) => o`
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
        ${this.hasFilters() ? o`<uui-button
              compact
              class="clear-filters"
              label=${this.localize.term("umbracoCommunityCleanup_clearFilters")}
              @click=${this.#u}></uui-button>` : l}
      </div>
    `;
  }
  #T(e) {
    const i = new Set(this._items.map((r) => r.id)), a = this._selection.filter((r) => !i.has(r)).length;
    let s = 0;
    for (const r of this.selectedItems.values())
      s += this.itemBytes(r);
    return o`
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
  #A() {
    return !this._optionsFailed || this._loadError ? l : o`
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
  #R(e) {
    if (this.hasNarrowingFilters())
      return o`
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
    return a && a.names.length > 0 ? o`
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
      ` : o`
      <umbraco-community-cleanup-empty-state headline=${i} text=${e.emptyText}>
        <uui-button
          look="outline"
          href=${`section/${At}/dashboard/overview`}
          label=${this.localize.term("umbracoCommunityCleanup_openOverview")}></uui-button>
      </umbraco-community-cleanup-empty-state>
    `;
  }
  #N(e) {
    const i = this._analysisStatus;
    return i?.isRunning ? o`
        <umbraco-community-cleanup-empty-state
          drawing="search"
          working
          headline=${this.localize.term("umbracoCommunityCleanup_firstRunHeadline")}
          text=${`${e.firstRunText} ${this.localize.term("umbracoCommunityCleanup_firstRunLeave")}`}>
        </umbraco-community-cleanup-empty-state>
      ` : i?.isQueued ? o`
        <umbraco-community-cleanup-empty-state
          drawing="search"
          headline=${this.localize.term("umbracoCommunityCleanup_firstRunQueuedHeadline")}
          text=${this.localize.term("umbracoCommunityCleanup_firstRunQueued")}>
        </umbraco-community-cleanup-empty-state>
      ` : o`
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
    return this._loadError === "failed" ? o`
        <div class="state-message">
          <p>${this.localize.term("umbracoCommunityCleanup_loadFailed")}</p>
          <uui-button
            look="secondary"
            label=${this.localize.term("umbracoCommunityCleanup_retry")}
            @click=${() => {
      this.loadFilterOptions(), this.loadPage();
    }}></uui-button>
        </div>
      ` : !this._loaded || this.#g(e) ? o`<div class="state-message"><uui-loader></uui-loader></div>` : this._items.length === 0 && !this._loading && !this._busy ? this.#R(e) : o`
      ${this._loading ? o`<uui-loader-bar></uui-loader-bar>` : o`<div class="loader-space"></div>`}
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
    return o`
      <div slot="header" class="title">
        <umbraco-community-cleanup-tab-icon .icon=${e.icon}></umbraco-community-cleanup-tab-icon>
        <h3 title=${e.headline}>${e.headline}</h3>
      </div>
    `;
  }
  // The line keeps its place while the change is hidden, so the page does not jump when a filter is set
  #B(e, i) {
    const a = this._analysisStatus?.history?.previous;
    return this._analysisStatus && !a ? l : o`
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
      const r = this.localize.term(Si[this.section]);
      return o`
        <umb-body-layout>
          ${this.#v(e)}
          <uui-box>
            <p class="description">${e.description}</p>
            <p class="state-message">${this.localize.term("umbracoCommunityCleanup_forbidden", r)}</p>
          </uui-box>
        </umb-body-layout>
      `;
    }
    const { analysis: i } = e, a = i !== void 0 && this.#f, s = this._loaded && !this._loadError && !this.#g(e);
    return o`
      <umb-body-layout>
        ${this.#v(e)}
        <uui-box>
          <div class="summary">
            ${a ? l : o`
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
          ${a ? this.#N(i) : o`${this.#M()} ${this.#A()} ${this.#I(e)}`}
        </uui-box>
        ${a ? l : this.#T(e.actions)}
      </umb-body-layout>
    `;
  }
  renderName(e, i) {
    return i ? o`<a href=${i} dir="auto">${e}</a>` : o`<span dir="auto">${e}</span>`;
  }
  renderDateAndUser(e, i) {
    return e ? o`
      <div>${this.localize.date(e, { dateStyle: "medium", timeStyle: "short" })}</div>
      ${i ? o`<div
            style="color: var(--uui-color-text-alt); font-size: var(--uui-type-small-size);"
            dir="auto">${this.localize.term("umbracoCommunityCleanup_by", i)}</div>` : l}
    ` : l;
  }
}
m([
  d()
], f.prototype, "_items");
m([
  d()
], f.prototype, "_total");
m([
  d()
], f.prototype, "_page");
m([
  d()
], f.prototype, "_pageSize");
m([
  d()
], f.prototype, "_orderBy");
m([
  d()
], f.prototype, "_orderDescending");
m([
  d()
], f.prototype, "_loading");
m([
  d()
], f.prototype, "_loaded");
m([
  d()
], f.prototype, "_loadError");
m([
  d()
], f.prototype, "_optionsFailed");
m([
  d()
], f.prototype, "_selection");
m([
  d()
], f.prototype, "_busy");
m([
  d()
], f.prototype, "_progress");
m([
  d()
], f.prototype, "_isDeleteForbidden");
m([
  d()
], f.prototype, "_analysisStatus");
m([
  d()
], f.prototype, "_startingAnalysis");
m([
  d()
], f.prototype, "_tableItems");
m([
  d()
], f.prototype, "_totalBytes");
m([
  d()
], f.prototype, "_isComparable");
m([
  me("umbraco-community-cleanup-table")
], f.prototype, "_table");
m([
  me("umbraco-community-cleanup-analysis-status")
], f.prototype, "_statusElement");
const ki = k`(max-width: 1500px)`, Wi = [
  Tt,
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

    @container ${ki} {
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
  Bt as a,
  Wi as c,
  Ue as i,
  ki as n,
  Ui as p,
  Le as r,
  Li as s
};
//# sourceMappingURL=list-workspace-base-CTHnznBo.js.map
