import { css as T, property as d, customElement as q, nothing as c, html as o, state as g, query as At } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as B } from "@umbraco-cms/backoffice/lit-element";
import { tryExecute as Q } from "@umbraco-cms/backoffice/resources";
import { formatBytes as Ft } from "@umbraco-cms/backoffice/utils";
const kt = T`
  .progress {
    display: block;
    flex: none;
    width: 150px;
    height: 6px;
    border-radius: 3px;
    background-color: var(--uui-color-border);
    overflow: hidden;
  }

  .progress span {
    display: block;
    height: 100%;
    border-radius: 3px;
    background-color: var(--uui-color-selected);
    transition: width 1s linear;
  }

  .progress.unknown span {
    width: 40%;
    animation: progress-slide 1.6s ease-in-out infinite alternate;
  }

  @keyframes progress-slide {
    to {
      transform: translateX(150%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .progress span {
      transition: none;
    }

    .progress.unknown span {
      animation: none;
    }
  }
`, et = T`
  .change {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .change.more {
    color: oklch(from var(--uui-color-text) calc(0.48 + l * 0.28) 0.2 20);
  }

  .change.less {
    color: oklch(from var(--uui-color-text) calc(0.48 + l * 0.28) 0.15 152);
  }

  .change.same,
  .none {
    color: color-mix(in srgb, var(--uui-color-text) 70%, var(--uui-color-surface));
  }
`;
var Tt = Object.defineProperty, Et = Object.getOwnPropertyDescriptor, it = (t) => {
  throw TypeError(t);
}, E = (t, e, i, s) => {
  for (var r = s > 1 ? void 0 : s ? Et(e, i) : e, l = t.length - 1, u; l >= 0; l--)
    (u = t[l]) && (r = (s ? u(e, i, r) : u(r)) || r);
  return s && r && Tt(e, i, r), r;
}, Dt = (t, e, i) => e.has(t) || it("Cannot " + i), Ot = (t, e, i) => e.has(t) ? it("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), N = (t, e, i) => (Dt(t, e, "access private method"), i), A, nt, at, st;
function rt(t) {
  return t === 0 ? "same" : t > 0 ? "more" : "less";
}
let v = class extends B {
  constructor() {
    super(...arguments), Ot(this, A), this.unitTerm = "", this.short = !1;
  }
  render() {
    if (this.count === void 0 || !this.previous)
      return c;
    const t = this.count - this.previous.itemCount, e = rt(t), i = this.localize.term(
      "umbracoCommunityCleanup_changeHint",
      this.localize.number(this.previous.itemCount),
      this.localize.date(this.previous.finished, { dateStyle: "medium", timeStyle: "short" })
    );
    return o`
      <span title=${i}>
        <span class="change ${e}">
          ${e === "same" ? c : o`<span class="arrow" aria-hidden="true">${e === "more" ? "▲" : "▼"}</span>`}
          ${N(this, A, nt).call(this, t)}
        </span>
        <span class="since">${N(this, A, at).call(this, this.previous.finished)}</span>
        ${N(this, A, st).call(this, this.previous.removedCount)}
      </span>
    `;
  }
};
A = /* @__PURE__ */ new WeakSet();
nt = function(t) {
  if (t === 0)
    return this.localize.term("umbracoCommunityCleanup_noChange");
  const e = t > 0 ? "+" : "−", i = Math.abs(t);
  return `${e}${this.localize.number(i)} ${this.localize.term(this.unitTerm, i)}`;
};
at = function(t) {
  const e = new Date(t).toDateString() === (/* @__PURE__ */ new Date()).toDateString(), i = this.localize.date(t, e ? { timeStyle: "short" } : { dateStyle: "medium" });
  return this.localize.term("umbracoCommunityCleanup_changeSince", i);
};
st = function(t) {
  if (this.short || t === 0)
    return c;
  const e = this.localize.term(
    "umbracoCommunityCleanup_changeRemoved",
    t,
    this.localize.number(t)
  );
  return o`<span class="removed">· ${e}</span>`;
};
v.styles = [
  et,
  T`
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
    `
];
E([
  d({ type: Number })
], v.prototype, "count", 2);
E([
  d({ attribute: !1 })
], v.prototype, "previous", 2);
E([
  d()
], v.prototype, "unitTerm", 2);
E([
  d({ type: Boolean })
], v.prototype, "short", 2);
v = E([
  q("umbraco-community-cleanup-change")
], v);
var Mt = Object.defineProperty, Rt = Object.getOwnPropertyDescriptor, ot = (t) => {
  throw TypeError(t);
}, b = (t, e, i, s) => {
  for (var r = s > 1 ? void 0 : s ? Rt(e, i) : e, l = t.length - 1, u; l >= 0; l--)
    (u = t[l]) && (r = (s ? u(e, i, r) : u(r)) || r);
  return s && r && Mt(e, i, r), r;
}, Y = (t, e, i) => e.has(t) || ot("Cannot " + i), I = (t, e, i) => (Y(t, e, "read from private field"), i ? i.call(t) : e.get(t)), tt = (t, e, i) => e.has(t) ? ot("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), Lt = (t, e, i, s) => (Y(t, e, "write to private field"), e.set(t, i), i), f = (t, e, i) => (Y(t, e, "access private method"), i), Nt = (t, e, i, s) => ({
  set _(r) {
    Lt(t, e, r);
  },
  get _() {
    return I(t, e, s);
  }
}), F, p, K, lt, ut, ct, ht, pt, dt, mt;
let y = class extends B {
  constructor() {
    super(...arguments), tt(this, p), this.lastFinished = "", this._isOpen = !1, this._loadFailed = !1, tt(this, F, 0);
  }
  updated(t) {
    super.updated(t), t.has("lastFinished") && this._isOpen && f(this, p, K).call(this);
  }
  render() {
    const t = this.localize.term("umbracoCommunityCleanup_history");
    return o`
      <uui-button id="main" compact look="default" label=${t} popovertarget="history"></uui-button>
      <uui-popover-container
        id="history"
        placement="bottom-end"
        margin="6"
        @beforetoggle=${f(this, p, lt)}
        @toggle=${f(this, p, ut)}
        @keydown=${f(this, p, ct)}
        @focusout=${f(this, p, ht)}>
        ${this._isOpen ? o`
              <div class="popup">
                <div class="panel" role="dialog" aria-label=${t} tabindex="0">${f(this, p, mt).call(this)}</div>
                <p class="note">${this.localize.term("umbracoCommunityCleanup_historyNote")}</p>
              </div>
            ` : c}
      </uui-popover-container>
    `;
  }
};
F = /* @__PURE__ */ new WeakMap();
p = /* @__PURE__ */ new WeakSet();
K = async function() {
  Nt(this, F)._++;
  const t = I(this, F);
  this._loadFailed = !1;
  const { data: e } = await Q(this, this.load(), { disableNotifications: !0 });
  t === I(this, F) && (this._items = e?.items, this._loadFailed = !e);
};
lt = function(t) {
  t.newState === "open" && (this._items = void 0, this._isOpen = !0, f(this, p, K).call(this));
};
ut = async function(t) {
  if (t.newState !== "open") {
    this._isOpen = !1;
    return;
  }
  await this.updateComplete, this.shadowRoot?.querySelector(".panel")?.focus();
};
ct = function(t) {
  t.key === "Escape" && (t.preventDefault(), t.stopPropagation(), this._popover?.hidePopover(), this.shadowRoot?.querySelector("#main")?.focus());
};
ht = function(t) {
  const e = t.relatedTarget;
  e && e.id !== "main" && !this._popover?.contains(e) && this._popover?.hidePopover();
};
pt = function(t) {
  if (t == null)
    return o`<span class="none">–</span>`;
  const e = rt(t);
  return e === "same" ? o`<span class="change same">0</span>` : o`
      <span class="change ${e}">
        <span class="arrow" aria-hidden="true">${e === "more" ? "▲" : "▼"}</span>
        ${e === "more" ? "+" : "−"}${this.localize.number(Math.abs(t))}
      </span>
    `;
};
dt = function(t, e) {
  const i = t.change === void 0 || t.change === null, s = Ft(t.totalFileSize ?? 0, { culture: this.localize.lang() });
  return o`
      <tr>
        <td>${this.localize.date(t.finished, { dateStyle: "medium", timeStyle: "short" })}</td>
        <td class="number">${this.localize.number(t.itemCount)}</td>
        <td class="number">${f(this, p, pt).call(this, t.change)}</td>
        <td class="number">
          ${i ? o`<span class="none">–</span>` : this.localize.number(t.removedCount)}
        </td>
        ${e ? o`<td class="number">${s}</td>` : c}
      </tr>
    `;
};
mt = function() {
  if (this._loadFailed)
    return o`<p>${this.localize.term("umbracoCommunityCleanup_historyFailed")}</p>`;
  if (!this._items)
    return o`<p>${this.localize.term("umbracoCommunityCleanup_optionsLoading")}</p>`;
  const t = this._items.some((e) => e.totalFileSize !== void 0 && e.totalFileSize !== null);
  return o`
      <table>
        <thead>
          <tr>
            <th scope="col">${this.localize.term("umbracoCommunityCleanup_historyDate")}</th>
            <th scope="col" class="number">${this.localize.term("umbracoCommunityCleanup_historyItems")}</th>
            <th scope="col" class="number">${this.localize.term("umbracoCommunityCleanup_historyChange")}</th>
            <th scope="col" class="number">${this.localize.term("umbracoCommunityCleanup_historyRemoved")}</th>
            ${t ? o`<th scope="col" class="number">${this.localize.term("umbracoCommunityCleanup_historySize")}</th>` : c}
          </tr>
        </thead>
        <tbody>
          ${this._items.map((e) => f(this, p, dt).call(this, e, t))}
        </tbody>
      </table>
    `;
};
y.styles = [
  et,
  T`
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
    `
];
b([
  d({ attribute: !1 })
], y.prototype, "load", 2);
b([
  d()
], y.prototype, "lastFinished", 2);
b([
  g()
], y.prototype, "_isOpen", 2);
b([
  g()
], y.prototype, "_items", 2);
b([
  g()
], y.prototype, "_loadFailed", 2);
b([
  At("#history")
], y.prototype, "_popover", 2);
y = b([
  q("umbraco-community-cleanup-history")
], y);
var Pt = Object.defineProperty, It = Object.getOwnPropertyDescriptor, ft = (t) => {
  throw TypeError(t);
}, m = (t, e, i, s) => {
  for (var r = s > 1 ? void 0 : s ? It(e, i) : e, l = t.length - 1, u; l >= 0; l--)
    (u = t[l]) && (r = (s ? u(e, i, r) : u(r)) || r);
  return s && r && Pt(e, i, r), r;
}, V = (t, e, i) => e.has(t) || ft("Cannot " + i), $ = (t, e, i) => (V(t, e, "read from private field"), e.get(t)), S = (t, e, i) => e.has(t) ? ft("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), x = (t, e, i, s) => (V(t, e, "write to private field"), e.set(t, i), i), a = (t, e, i) => (V(t, e, "access private method"), i), C, D, w, O, n, _t, M, R, X, J, L, Z, j, yt, gt, vt, bt, _, Ct, W, wt, H, $t, xt, zt;
const St = 3e3, Wt = 6e4, k = 1e3, z = 60 * k, U = 60 * z, G = 24 * U, Ht = 3, Ut = 30, P = new Intl.RelativeTimeFormat("en", { numeric: "auto" }), Gt = 97, qt = 1.5;
let h = class extends B {
  constructor() {
    super(...arguments), S(this, n), this.display = "full", this._starting = !1, this._startFailed = !1, this._unreachable = !1, this._now = Date.now(), S(this, C), S(this, D), S(this, w, St), S(this, O, !0);
  }
  connectedCallback() {
    super.connectedCallback(), x(this, D, window.setInterval(() => a(this, n, _t).call(this), k)), a(this, n, R).call(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), window.clearInterval($(this, D)), a(this, n, L).call(this);
  }
  /** For the number of removed items, which is a part of the state */
  reload() {
    return a(this, n, R).call(this);
  }
  async runAnalysis() {
    if (!this.start)
      return;
    this._starting = !0, this._startFailed = !1;
    const { data: t } = await Q(this, this.start(), { disableNotifications: !0 });
    if (this._starting = !1, !t) {
      this._startFailed = !0;
      return;
    }
    a(this, n, X).call(this, t);
  }
  render() {
    return o`
      ${this.display === "problems" ? c : a(this, n, zt).call(this)}
      ${this.display === "line" ? c : a(this, n, xt).call(this)}
    `;
  }
};
C = /* @__PURE__ */ new WeakMap();
D = /* @__PURE__ */ new WeakMap();
w = /* @__PURE__ */ new WeakMap();
O = /* @__PURE__ */ new WeakMap();
n = /* @__PURE__ */ new WeakSet();
_t = function() {
  const t = Date.now(), e = this._status?.isRunning ? k : z;
  t - this._now >= e - k / 2 && (this._now = t);
};
M = function(t) {
  return t?.isRunning === !0 || t?.isQueued === !0;
};
R = async function() {
  if (a(this, n, L).call(this), !this.load)
    return;
  const { data: t } = await Q(this, this.load(), { disableNotifications: !0 });
  if (this.isConnected) {
    if (!t) {
      this._unreachable = !0, x(this, w, Math.min($(this, w) * 2, Wt)), a(this, n, J).call(this);
      return;
    }
    this._unreachable = !1, x(this, w, St), a(this, n, X).call(this, t);
  }
};
X = function(t) {
  const e = a(this, n, M).call(this, this._status), i = a(this, n, M).call(this, t), s = {
    status: t,
    isFirst: $(this, O),
    hasFinished: e && !i
  };
  x(this, O, !1), this._status = t, this._now = Date.now(), this.dispatchEvent(new CustomEvent("analysis-change", { detail: s })), i && a(this, n, J).call(this);
};
J = function() {
  a(this, n, L).call(this), x(this, C, window.setTimeout(() => a(this, n, R).call(this), $(this, w)));
};
L = function() {
  $(this, C) !== void 0 && (window.clearTimeout($(this, C)), x(this, C, void 0));
};
Z = function(t) {
  return this.localize.date(t, { dateStyle: "medium", timeStyle: "short" });
};
j = function(t) {
  return this._now - new Date(t).getTime();
};
yt = function(t) {
  const e = Math.round(a(this, n, j).call(this, t) / G);
  return e >= Ut ? "danger" : e >= Ht ? "warning" : "done";
};
gt = function(t) {
  const e = a(this, n, j).call(this, t);
  return e < z ? this.localize.term("umbracoCommunityCleanup_analysisJustNow") : e < U ? P.format(-Math.round(e / z), "minute") : e < 2 * G ? P.format(-Math.round(e / U), "hour") : P.format(-Math.round(e / G), "day");
};
vt = function(t) {
  return !t.lastAnalysisStarted || !t.lastAnalysisFinished ? 0 : new Date(t.lastAnalysisFinished).getTime() - new Date(t.lastAnalysisStarted).getTime();
};
bt = function(t, e) {
  const i = e - t;
  if (i >= 45 * k) {
    const r = Math.max(1, Math.round(i / z));
    return this.localize.term("umbracoCommunityCleanup_analysisMinutesLeft", r, this.localize.number(r));
  }
  if (i > 0)
    return this.localize.term("umbracoCommunityCleanup_analysisLessThanMinuteLeft");
  const s = t > e * qt && t > e + z;
  return this.localize.term(
    s ? "umbracoCommunityCleanup_analysisLonger" : "umbracoCommunityCleanup_analysisAlmostDone"
  );
};
_ = function(t, e, i = "", s = c) {
  return o`
      <div class="line">
        <span class="dot ${t}"></span>
        <span role=${this.display === "full" ? "status" : c} title=${i || c}>${e}</span>
        ${s}
      </div>
    `;
};
Ct = function(t) {
  const e = a(this, n, vt).call(this, t), i = t.runningSince ? this.localize.term("umbracoCommunityCleanup_analysisRunning", a(this, n, Z).call(this, t.runningSince)) : "";
  if (e <= 0 || !t.runningSince)
    return a(this, n, _).call(this, "running", this.localize.term("umbracoCommunityCleanup_analysisFirstRun"), i, o`<span class="progress unknown"><span></span></span>`);
  const s = Math.max(0, this._now - new Date(t.runningSince).getTime()), r = Math.min(Gt, s / e * 100);
  return a(this, n, _).call(this, "running", a(this, n, bt).call(this, s, e), i, o`<span class="progress"><span style="width: ${r}%"></span></span>`);
};
W = function(t) {
  const e = t ? "umbracoCommunityCleanup_runAgain" : "umbracoCommunityCleanup_runAnalysis";
  return o`
      <uui-button
        compact
        look=${t ? "default" : "outline"}
        label=${this.localize.term(e)}
        ?disabled=${this._starting}
        .state=${this._starting ? "waiting" : void 0}
        @click=${this.runAnalysis}></uui-button>
    `;
};
wt = function(t) {
  const e = t.lastRunFailed || t.lastRunInterrupted, i = t.lastRunFailed ? "danger" : "warning", s = this.display === "line";
  if (s && e) {
    const u = t.lastRunFailed ? "umbracoCommunityCleanup_analysisLineFailed" : "umbracoCommunityCleanup_analysisLineStopped";
    return a(this, n, _).call(this, i, this.localize.term(u));
  }
  if (!t.lastAnalysisFinished) {
    const u = this.localize.term("umbracoCommunityCleanup_analysisNever");
    return a(this, n, _).call(this, e ? i : "warning", u, "", s ? c : a(this, n, W).call(this, !1));
  }
  const r = a(this, n, yt).call(this, t.lastAnalysisFinished), l = !e || r === "danger";
  return a(this, n, _).call(this, l ? r : i, this.localize.term("umbracoCommunityCleanup_analysisLast", a(this, n, gt).call(this, t.lastAnalysisFinished)), a(this, n, Z).call(this, t.lastAnalysisFinished), s ? c : a(this, n, W).call(this, !0));
};
H = function() {
  if (!this.load)
    return a(this, n, _).call(this, "done", this.localize.term("umbracoCommunityCleanup_checkedLive"), this.localize.term("umbracoCommunityCleanup_checkedLiveHint"));
  const t = this._status;
  return t ? t.isRunning ? a(this, n, Ct).call(this, t) : t.isQueued ? a(this, n, _).call(this, "waiting", this.localize.term("umbracoCommunityCleanup_analysisQueued")) : a(this, n, wt).call(this, t) : this.display === "line" && this._unreachable ? a(this, n, _).call(this, "warning", this.localize.term("umbracoCommunityCleanup_analysisUnreachable")) : o`<div class="line"></div>`;
};
$t = function() {
  return !this.loadHistory || !this._status?.history ? c : o`
      <umbraco-community-cleanup-history
        .load=${this.loadHistory}
        .lastFinished=${this._status.lastAnalysisFinished ?? ""}></umbraco-community-cleanup-history>
    `;
};
xt = function() {
  const t = this._status, e = a(this, n, M).call(this, t), i = [], s = (r, l) => i.push(o`<div class="notice ${r}" role="status">${this.localize.term(l)}</div>`);
  return !e && t?.lastRunFailed ? s("danger", "umbracoCommunityCleanup_analysisFailed") : !e && t?.lastRunInterrupted && s("warning", "umbracoCommunityCleanup_analysisInterrupted"), this._startFailed && s("danger", "umbracoCommunityCleanup_analysisStartFailed"), this._unreachable && s("warning", "umbracoCommunityCleanup_analysisUnreachable"), i;
};
zt = function() {
  return this.display === "line" ? a(this, n, H).call(this) : o`<div class="head">${a(this, n, H).call(this)} ${a(this, n, $t).call(this)}</div>`;
};
h.styles = [
  kt,
  T`
      :host {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: var(--uui-size-space-2);
      }

      :host([display="line"]) {
        align-items: stretch;
      }

      :host([display="line"]) .line {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: start;
        align-content: end;
        row-gap: var(--uui-size-space-2);
        min-height: var(--uui-size-8);
      }

      :host([display="line"]) .dot {
        margin-top: calc((1lh - 9px) / 2);
      }

      :host([display="line"]) .progress {
        grid-column: 2;
        width: 100%;
        max-width: 150px;
      }

      :host([display="problems"]) {
        align-items: flex-start;
      }

      .head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
      }

      .line {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--uui-size-space-3);
        min-height: var(--uui-size-11);
        font-variant-numeric: tabular-nums;
      }

      .dot {
        position: relative;
        flex: none;
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background-color: var(--uui-color-positive);
      }

      .dot.running {
        background-color: var(--uui-color-selected);
      }

      .dot.waiting {
        background-color: var(--uui-color-border-emphasis);
      }

      /* Orange: the warning colour of the light theme is brown at this size */
      .dot.warning {
        background-color: color-mix(in srgb, var(--uui-color-warning) 70%, var(--uui-color-danger));
      }

      .dot.danger {
        background-color: var(--uui-color-danger);
      }

      .dot.running::after {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: 50%;
        background-color: inherit;
        animation: ping 1.4s ease-out infinite;
      }

      uui-button {
        --uui-button-font-weight: 700;
        --uui-button-padding-left-factor: 2;
        --uui-button-padding-right-factor: 2;
      }

      .notice {
        padding-left: var(--uui-size-space-3);
        border-left: 4px solid var(--uui-color-border-emphasis);
      }

      .notice.danger {
        border-left-color: var(--uui-color-danger-standalone);
      }

      .notice.warning {
        border-left-color: var(--uui-color-warning-standalone);
      }

      @keyframes ping {
        to {
          transform: scale(2.2);
          opacity: 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .dot.running::after {
          animation: none;
        }
      }
    `
];
m([
  d({ attribute: !1 })
], h.prototype, "load", 2);
m([
  d({ attribute: !1 })
], h.prototype, "start", 2);
m([
  d({ attribute: !1 })
], h.prototype, "loadHistory", 2);
m([
  d({ reflect: !0 })
], h.prototype, "display", 2);
m([
  g()
], h.prototype, "_status", 2);
m([
  g()
], h.prototype, "_starting", 2);
m([
  g()
], h.prototype, "_startFailed", 2);
m([
  g()
], h.prototype, "_unreachable", 2);
m([
  g()
], h.prototype, "_now", 2);
h = m([
  q("umbraco-community-cleanup-analysis-status")
], h);
export {
  kt as p
};
//# sourceMappingURL=analysis-status.element-DjPWbCbb.js.map
