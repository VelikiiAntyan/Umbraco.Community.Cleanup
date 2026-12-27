import { c as o } from "./client.gen-nlD48r9z.js";
import { svg as k, css as S, property as m, customElement as R, nothing as p, html as l, state as v, query as Fe } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as N } from "@umbraco-cms/backoffice/lit-element";
import { tryExecute as Y } from "@umbraco-cms/backoffice/resources";
import { formatBytes as ke } from "@umbraco-cms/backoffice/utils";
const it = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/settings",
  ...e
}), nt = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages",
  ...e
}), rt = (e) => o.get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages/analysis",
  ...e
}), ot = (e) => (e?.client ?? o).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages/analysis",
  ...e
}), lt = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages/analysis/history",
  ...e
}), ct = (e) => (e?.client ?? o).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages/delete",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), ut = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages/filter-options",
  ...e
}), pt = (e) => (e?.client ?? o).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages/uses",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), ht = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-data-types",
  ...e
}), dt = (e) => (e?.client ?? o).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-data-types/delete",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), mt = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-data-types/filter-options",
  ...e
}), yt = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-dictionary-items",
  ...e
}), ft = (e) => (e?.client ?? o).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-dictionary-items/delete",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), bt = (e) => (e?.client ?? o).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-dictionary-items/export",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), gt = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media",
  ...e
}), vt = (e) => o.get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media/analysis",
  ...e
}), _t = (e) => (e?.client ?? o).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media/analysis",
  ...e
}), wt = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media/analysis/history",
  ...e
}), Ct = (e) => (e?.client ?? o).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media/delete",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), xt = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media/filter-options",
  ...e
}), $t = (e) => (e?.client ?? o).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media/uses",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), Dt = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties",
  ...e
}), zt = (e) => o.get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties/analysis",
  ...e
}), St = (e) => (e?.client ?? o).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties/analysis",
  ...e
}), At = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties/analysis/history",
  ...e
}), Mt = (e) => (e?.client ?? o).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties/delete",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), Tt = (e) => (e?.client ?? o).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties/filter-options",
  ...e
}), Ft = (e) => (e?.client ?? o).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties/uses",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
});
function Z(e) {
  const t = String(e.getFullYear()).padStart(4, "0"), a = String(e.getMonth() + 1).padStart(2, "0"), s = String(e.getDate()).padStart(2, "0");
  return `${t}-${a}-${s}`;
}
function Oe(e) {
  const [t, a, s] = e.split("-").map(Number);
  return new Date(t, a - 1, s);
}
function kt(e) {
  const t = /* @__PURE__ */ new Date(), a = new Date(t.getFullYear(), t.getMonth(), t.getDate() - e);
  return Z(a);
}
function Ot(e) {
  const t = /* @__PURE__ */ new Date(), a = new Date(t.getFullYear() - e, t.getMonth(), t.getDate());
  return Z(a);
}
function Ut() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
function Pt(e) {
  return Oe(e).toISOString();
}
function Et(e) {
  const [t, a, s] = e.split("-").map(Number);
  return new Date(t, a - 1, s + 1).toISOString();
}
function Ue(e) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e))
    return !1;
  const [t, a, s] = e.split("-").map(Number);
  return t >= 1e3 && Z(new Date(t, a - 1, s)) === e;
}
function It(e, t, a = "") {
  const s = e.get(t);
  return s === "" ? "" : s !== null && Ue(s) ? s : a;
}
function Lt(e, t, a, s = "") {
  a !== s && e.set(t, a);
}
const Rt = k`
  <rect class="paper" x="3" y="5" width="26" height="10" rx="3" />
  <path d="M8 8v4" />
  <path class="faded" d="M12 10h11" />
  <rect class="paper" x="3" y="19" width="15" height="8" rx="4" />
  <circle class="solid" cx="7.2" cy="23" r="1.9" />
  <path class="faded" d="M22.5 23h6" />
`, Nt = k`
  <path class="faded" d="M9 8V7a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3" />
  <rect class="paper" x="3" y="9.5" width="21" height="18" rx="3" />
  <circle class="solid" cx="8.7" cy="15" r="1.6" />
  <path d="m4 24.5 5.2-4.4 3.6 3 4.7-5.1 6 6" />
`, Ht = k`
  <path class="paper" d="M8 3h10l7 7v16a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" />
  <path d="M18 3v5a2 2 0 0 0 2 2h5" />
  <path class="faded" d="M9.5 14.5h9M9.5 19h5" />
  <circle class="tile" cx="23" cy="23.5" r="5.5" />
  <path d="m19.4 27.1 7.2-7.2" />
`, Wt = k`
  <path class="paper" d="M16 8.5C13.5 6.3 9 5.5 3.5 5.8V25c5.5-.3 10 .5 12.5 2.7Z" />
  <path class="paper" d="M16 8.5c2.5-2.2 7-3 12.5-2.7V25c-5.5-.3-10 .5-12.5 2.7Z" />
  <path d="m6.7 19.5 3-8.5 3 9M7.7 16.7l4 .6" />
  <path class="faded" d="M20 13.5c1.5-.6 3-.9 4.8-1M20 18.5c1.5-.6 3-.9 4.8-1" />
`, jt = k`
  <rect class="paper faded" x="9.5" y="11" width="13" height="10" rx="2.5" />
  <path d="M9 4.5H8a3 3 0 0 0-3 3V13a3 3 0 0 1-2.5 3A3 3 0 0 1 5 19v5.5a3 3 0 0 0 3 3h1" />
  <path d="M23 4.5h1a3 3 0 0 1 3 3V13a3 3 0 0 0 2.5 3 3 3 0 0 0-2.5 3v5.5a3 3 0 0 1-3 3h-1" />
`, Pe = S`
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
`, ie = S`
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
var Ee = Object.defineProperty, Ie = Object.getOwnPropertyDescriptor, ne = (e) => {
  throw TypeError(e);
}, O = (e, t, a, s) => {
  for (var i = s > 1 ? void 0 : s ? Ie(t, a) : t, c = e.length - 1, u; c >= 0; c--)
    (u = e[c]) && (i = (s ? u(t, a, i) : u(i)) || i);
  return s && i && Ee(t, a, i), i;
}, Le = (e, t, a) => t.has(e) || ne("Cannot " + a), Re = (e, t, a) => t.has(e) ? ne("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), W = (e, t, a) => (Le(e, t, "access private method"), a), M, re, oe, le;
function ce(e) {
  return e === 0 ? "same" : e > 0 ? "more" : "less";
}
let _ = class extends N {
  constructor() {
    super(...arguments), Re(this, M), this.unitTerm = "", this.short = !1;
  }
  render() {
    if (this.count === void 0 || !this.previous)
      return p;
    const e = this.count - this.previous.itemCount, t = ce(e), a = this.localize.term(
      "umbracoCommunityCleanup_changeHint",
      this.localize.number(this.previous.itemCount),
      this.localize.date(this.previous.finished, { dateStyle: "medium", timeStyle: "short" })
    );
    return l`
      <span title=${a}>
        <span class="change ${t}">
          ${t === "same" ? p : l`<span class="arrow" aria-hidden="true">${t === "more" ? "▲" : "▼"}</span>`}
          ${W(this, M, re).call(this, e)}
        </span>
        <span class="since">${W(this, M, oe).call(this, this.previous.finished)}</span>
        ${W(this, M, le).call(this, this.previous.removedCount)}
      </span>
    `;
  }
};
M = /* @__PURE__ */ new WeakSet();
re = function(e) {
  if (e === 0)
    return this.localize.term("umbracoCommunityCleanup_noChange");
  const t = e > 0 ? "+" : "−", a = Math.abs(e);
  return `${t}${this.localize.number(a)} ${this.localize.term(this.unitTerm, a)}`;
};
oe = function(e) {
  const t = new Date(e).toDateString() === (/* @__PURE__ */ new Date()).toDateString(), a = this.localize.date(e, t ? { timeStyle: "short" } : { dateStyle: "medium" });
  return this.localize.term("umbracoCommunityCleanup_changeSince", a);
};
le = function(e) {
  if (this.short || e === 0)
    return p;
  const t = this.localize.term(
    "umbracoCommunityCleanup_changeRemoved",
    e,
    this.localize.number(e)
  );
  return l`<span class="removed">· ${t}</span>`;
};
_.styles = [
  ie,
  S`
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
O([
  m({ type: Number })
], _.prototype, "count", 2);
O([
  m({ attribute: !1 })
], _.prototype, "previous", 2);
O([
  m()
], _.prototype, "unitTerm", 2);
O([
  m({ type: Boolean })
], _.prototype, "short", 2);
_ = O([
  R("umbraco-community-cleanup-change")
], _);
var Ne = Object.defineProperty, He = Object.getOwnPropertyDescriptor, ue = (e) => {
  throw TypeError(e);
}, w = (e, t, a, s) => {
  for (var i = s > 1 ? void 0 : s ? He(t, a) : t, c = e.length - 1, u; c >= 0; c--)
    (u = e[c]) && (i = (s ? u(t, a, i) : u(i)) || i);
  return s && i && Ne(t, a, i), i;
}, Q = (e, t, a) => t.has(e) || ue("Cannot " + a), j = (e, t, a) => (Q(e, t, "read from private field"), a ? a.call(e) : t.get(e)), se = (e, t, a) => t.has(e) ? ue("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), We = (e, t, a, s) => (Q(e, t, "write to private field"), t.set(e, a), a), f = (e, t, a) => (Q(e, t, "access private method"), a), je = (e, t, a, s) => ({
  set _(i) {
    We(e, t, i);
  },
  get _() {
    return j(e, t, s);
  }
}), T, d, K, pe, he, de, me, ye, fe, be;
let g = class extends N {
  constructor() {
    super(...arguments), se(this, d), this.lastFinished = "", this._isOpen = !1, this._loadFailed = !1, se(this, T, 0);
  }
  updated(e) {
    super.updated(e), e.has("lastFinished") && this._isOpen && f(this, d, K).call(this);
  }
  render() {
    const e = this.localize.term("umbracoCommunityCleanup_history");
    return l`
      <uui-button id="main" compact look="default" label=${e} popovertarget="history"></uui-button>
      <uui-popover-container
        id="history"
        placement="bottom-end"
        margin="6"
        @beforetoggle=${f(this, d, pe)}
        @toggle=${f(this, d, he)}
        @keydown=${f(this, d, de)}
        @focusout=${f(this, d, me)}>
        ${this._isOpen ? l`
              <div class="popup">
                <div class="panel" role="dialog" aria-label=${e} tabindex="0">${f(this, d, be).call(this)}</div>
                <p class="note">${this.localize.term("umbracoCommunityCleanup_historyNote")}</p>
              </div>
            ` : p}
      </uui-popover-container>
    `;
  }
};
T = /* @__PURE__ */ new WeakMap();
d = /* @__PURE__ */ new WeakSet();
K = async function() {
  je(this, T)._++;
  const e = j(this, T);
  this._loadFailed = !1;
  const { data: t } = await Y(this, this.load(), { disableNotifications: !0 });
  e === j(this, T) && (this._items = t?.items, this._loadFailed = !t);
};
pe = function(e) {
  e.newState === "open" && (this._items = void 0, this._isOpen = !0, f(this, d, K).call(this));
};
he = async function(e) {
  if (e.newState !== "open") {
    this._isOpen = !1;
    return;
  }
  await this.updateComplete, this.shadowRoot?.querySelector(".panel")?.focus();
};
de = function(e) {
  e.key === "Escape" && (e.preventDefault(), e.stopPropagation(), this._popover?.hidePopover(), this.shadowRoot?.querySelector("#main")?.focus());
};
me = function(e) {
  const t = e.relatedTarget;
  t && t.id !== "main" && !this._popover?.contains(t) && this._popover?.hidePopover();
};
ye = function(e) {
  if (e == null)
    return l`<span class="none">–</span>`;
  const t = ce(e);
  return t === "same" ? l`<span class="change same">0</span>` : l`
      <span class="change ${t}">
        <span class="arrow" aria-hidden="true">${t === "more" ? "▲" : "▼"}</span>
        ${t === "more" ? "+" : "−"}${this.localize.number(Math.abs(e))}
      </span>
    `;
};
fe = function(e, t) {
  const a = e.change === void 0 || e.change === null, s = ke(e.totalFileSize ?? 0, { culture: this.localize.lang() });
  return l`
      <tr>
        <td>${this.localize.date(e.finished, { dateStyle: "medium", timeStyle: "short" })}</td>
        <td class="number">${this.localize.number(e.itemCount)}</td>
        <td class="number">${f(this, d, ye).call(this, e.change)}</td>
        <td class="number">
          ${a ? l`<span class="none">–</span>` : this.localize.number(e.removedCount)}
        </td>
        ${t ? l`<td class="number">${s}</td>` : p}
      </tr>
    `;
};
be = function() {
  if (this._loadFailed)
    return l`<p>${this.localize.term("umbracoCommunityCleanup_historyFailed")}</p>`;
  if (!this._items)
    return l`<p>${this.localize.term("umbracoCommunityCleanup_optionsLoading")}</p>`;
  const e = this._items.some((t) => t.totalFileSize !== void 0 && t.totalFileSize !== null);
  return l`
      <table>
        <thead>
          <tr>
            <th scope="col">${this.localize.term("umbracoCommunityCleanup_historyDate")}</th>
            <th scope="col" class="number">${this.localize.term("umbracoCommunityCleanup_historyItems")}</th>
            <th scope="col" class="number">${this.localize.term("umbracoCommunityCleanup_historyChange")}</th>
            <th scope="col" class="number">${this.localize.term("umbracoCommunityCleanup_historyRemoved")}</th>
            ${e ? l`<th scope="col" class="number">${this.localize.term("umbracoCommunityCleanup_historySize")}</th>` : p}
          </tr>
        </thead>
        <tbody>
          ${this._items.map((t) => f(this, d, fe).call(this, t, e))}
        </tbody>
      </table>
    `;
};
g.styles = [
  ie,
  S`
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
w([
  m({ attribute: !1 })
], g.prototype, "load", 2);
w([
  m()
], g.prototype, "lastFinished", 2);
w([
  v()
], g.prototype, "_isOpen", 2);
w([
  v()
], g.prototype, "_items", 2);
w([
  v()
], g.prototype, "_loadFailed", 2);
w([
  Fe("#history")
], g.prototype, "_popover", 2);
g = w([
  R("umbraco-community-cleanup-history")
], g);
var Ge = Object.defineProperty, Ve = Object.getOwnPropertyDescriptor, ge = (e) => {
  throw TypeError(e);
}, y = (e, t, a, s) => {
  for (var i = s > 1 ? void 0 : s ? Ve(t, a) : t, c = e.length - 1, u; c >= 0; c--)
    (u = e[c]) && (i = (s ? u(t, a, i) : u(i)) || i);
  return s && i && Ge(t, a, i), i;
}, J = (e, t, a) => t.has(e) || ge("Cannot " + a), $ = (e, t, a) => (J(e, t, "read from private field"), t.get(e)), A = (e, t, a) => t.has(e) ? ge("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), D = (e, t, a, s) => (J(e, t, "write to private field"), t.set(e, a), a), r = (e, t, a) => (J(e, t, "access private method"), a), C, U, x, P, n, ve, E, I, X, ee, H, te, ae, _e, we, Ce, xe, b, $e, G, De, V, ze, Se, Ae;
const Me = 3e3, qe = 6e4, F = 1e3, z = 60 * F, q = 60 * z, B = 24 * q, Be = 3, Ye = 30, Ze = 97, Qe = 1.5;
let h = class extends N {
  constructor() {
    super(...arguments), A(this, n), this.display = "full", this._starting = !1, this._startFailed = !1, this._unreachable = !1, this._now = Date.now(), A(this, C), A(this, U), A(this, x, Me), A(this, P, !0);
  }
  connectedCallback() {
    super.connectedCallback(), D(this, U, window.setInterval(() => r(this, n, ve).call(this), F)), r(this, n, I).call(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), window.clearInterval($(this, U)), r(this, n, H).call(this);
  }
  /** For the number of removed items, which is a part of the state */
  reload() {
    return r(this, n, I).call(this);
  }
  async runAnalysis() {
    if (!this.start)
      return;
    this._starting = !0, this._startFailed = !1;
    const { data: e } = await Y(this, this.start(), { disableNotifications: !0 });
    if (this._starting = !1, !e) {
      this._startFailed = !0;
      return;
    }
    r(this, n, X).call(this, e);
  }
  render() {
    return l`
      ${this.display === "problems" ? p : r(this, n, Ae).call(this)}
      ${this.display === "line" ? p : r(this, n, Se).call(this)}
    `;
  }
};
C = /* @__PURE__ */ new WeakMap();
U = /* @__PURE__ */ new WeakMap();
x = /* @__PURE__ */ new WeakMap();
P = /* @__PURE__ */ new WeakMap();
n = /* @__PURE__ */ new WeakSet();
ve = function() {
  const e = Date.now(), t = this._status?.isRunning ? F : z;
  e - this._now >= t - F / 2 && (this._now = e);
};
E = function(e) {
  return e?.isRunning === !0 || e?.isQueued === !0;
};
I = async function() {
  if (r(this, n, H).call(this), !this.load)
    return;
  const { data: e } = await Y(this, this.load(), { disableNotifications: !0 });
  if (this.isConnected) {
    if (!e) {
      this._unreachable = !0, D(this, x, Math.min($(this, x) * 2, qe)), r(this, n, ee).call(this);
      return;
    }
    this._unreachable = !1, D(this, x, Me), r(this, n, X).call(this, e);
  }
};
X = function(e) {
  const t = r(this, n, E).call(this, this._status), a = r(this, n, E).call(this, e), s = {
    status: e,
    isFirst: $(this, P),
    hasFinished: t && !a
  };
  D(this, P, !1), this._status = e, this._now = Date.now(), this.dispatchEvent(new CustomEvent("analysis-change", { detail: s })), a && r(this, n, ee).call(this);
};
ee = function() {
  r(this, n, H).call(this), D(this, C, window.setTimeout(() => r(this, n, I).call(this), $(this, x)));
};
H = function() {
  $(this, C) !== void 0 && (window.clearTimeout($(this, C)), D(this, C, void 0));
};
te = function(e) {
  return this.localize.date(e, { dateStyle: "medium", timeStyle: "short" });
};
ae = function(e) {
  return this._now - new Date(e).getTime();
};
_e = function(e) {
  const t = Math.round(r(this, n, ae).call(this, e) / B);
  return t >= Ye ? "danger" : t >= Be ? "warning" : "done";
};
we = function(e) {
  const t = r(this, n, ae).call(this, e);
  return t < z ? this.localize.term("umbracoCommunityCleanup_analysisJustNow") : t < q ? this.localize.relativeTime(-Math.round(t / z), "minute", { numeric: "auto" }) : t < 2 * B ? this.localize.relativeTime(-Math.round(t / q), "hour", { numeric: "auto" }) : this.localize.relativeTime(-Math.round(t / B), "day", { numeric: "auto" });
};
Ce = function(e) {
  return !e.lastAnalysisStarted || !e.lastAnalysisFinished ? 0 : new Date(e.lastAnalysisFinished).getTime() - new Date(e.lastAnalysisStarted).getTime();
};
xe = function(e, t) {
  const a = t - e;
  if (a >= 45 * F) {
    const i = Math.max(1, Math.round(a / z));
    return this.localize.term("umbracoCommunityCleanup_analysisMinutesLeft", i, this.localize.number(i));
  }
  if (a > 0)
    return this.localize.term("umbracoCommunityCleanup_analysisLessThanMinuteLeft");
  const s = e > t * Qe && e > t + z;
  return this.localize.term(
    s ? "umbracoCommunityCleanup_analysisLonger" : "umbracoCommunityCleanup_analysisAlmostDone"
  );
};
b = function(e, t, a = "", s = p) {
  return l`
      <div class="line">
        <span class="dot ${e}"></span>
        <span role=${this.display === "full" ? "status" : p} title=${a || p}>${t}</span>
        ${s}
      </div>
    `;
};
$e = function(e) {
  const t = r(this, n, Ce).call(this, e), a = e.runningSince ? this.localize.term("umbracoCommunityCleanup_analysisRunning", r(this, n, te).call(this, e.runningSince)) : "";
  if (t <= 0 || !e.runningSince)
    return r(this, n, b).call(this, "running", this.localize.term("umbracoCommunityCleanup_analysisFirstRun"), a, l`<span class="progress unknown"><span></span></span>`);
  const s = Math.max(0, this._now - new Date(e.runningSince).getTime()), i = Math.min(Ze, s / t * 100);
  return r(this, n, b).call(this, "running", r(this, n, xe).call(this, s, t), a, l`<span class="progress"><span style="width: ${i}%"></span></span>`);
};
G = function(e) {
  const t = e ? "umbracoCommunityCleanup_runAgain" : "umbracoCommunityCleanup_runAnalysis";
  return l`
      <uui-button
        compact
        look=${e ? "default" : "outline"}
        label=${this.localize.term(t)}
        ?disabled=${this._starting}
        .state=${this._starting ? "waiting" : void 0}
        @click=${this.runAnalysis}></uui-button>
    `;
};
De = function(e) {
  const t = e.lastRunFailed || e.lastRunInterrupted, a = e.lastRunFailed ? "danger" : "warning", s = this.display === "line";
  if (s && t) {
    const u = e.lastRunFailed ? "umbracoCommunityCleanup_analysisLineFailed" : "umbracoCommunityCleanup_analysisLineStopped";
    return r(this, n, b).call(this, a, this.localize.term(u));
  }
  if (!e.lastAnalysisFinished) {
    const u = this.localize.term("umbracoCommunityCleanup_analysisNever");
    return r(this, n, b).call(this, t ? a : "warning", u, "", s ? p : r(this, n, G).call(this, !1));
  }
  const i = r(this, n, _e).call(this, e.lastAnalysisFinished), c = !t || i === "danger";
  return r(this, n, b).call(this, c ? i : a, this.localize.term("umbracoCommunityCleanup_analysisLast", r(this, n, we).call(this, e.lastAnalysisFinished)), r(this, n, te).call(this, e.lastAnalysisFinished), s ? p : r(this, n, G).call(this, !0));
};
V = function() {
  if (!this.load)
    return r(this, n, b).call(this, "done", this.localize.term("umbracoCommunityCleanup_checkedLive"), this.localize.term("umbracoCommunityCleanup_checkedLiveHint"));
  const e = this._status;
  return e ? e.isRunning ? r(this, n, $e).call(this, e) : e.isQueued ? r(this, n, b).call(this, "waiting", this.localize.term("umbracoCommunityCleanup_analysisQueued")) : r(this, n, De).call(this, e) : this.display === "line" && this._unreachable ? r(this, n, b).call(this, "warning", this.localize.term("umbracoCommunityCleanup_analysisUnreachable")) : l`<div class="line"></div>`;
};
ze = function() {
  return !this.loadHistory || !this._status?.history ? p : l`
      <umbraco-community-cleanup-history
        .load=${this.loadHistory}
        .lastFinished=${this._status.lastAnalysisFinished ?? ""}></umbraco-community-cleanup-history>
    `;
};
Se = function() {
  const e = this._status, t = r(this, n, E).call(this, e), a = [], s = (i, c) => a.push(l`<div class="notice ${i}" role="status">${this.localize.term(c)}</div>`);
  return !t && e?.lastRunFailed ? s("danger", "umbracoCommunityCleanup_analysisFailed") : !t && e?.lastRunInterrupted && s("warning", "umbracoCommunityCleanup_analysisInterrupted"), this._startFailed && s("danger", "umbracoCommunityCleanup_analysisStartFailed"), this._unreachable && s("warning", "umbracoCommunityCleanup_analysisUnreachable"), a;
};
Ae = function() {
  return this.display === "line" ? r(this, n, V).call(this) : l`<div class="head">${r(this, n, V).call(this)} ${r(this, n, ze).call(this)}</div>`;
};
h.styles = [
  Pe,
  S`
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
y([
  m({ attribute: !1 })
], h.prototype, "load", 2);
y([
  m({ attribute: !1 })
], h.prototype, "start", 2);
y([
  m({ attribute: !1 })
], h.prototype, "loadHistory", 2);
y([
  m({ reflect: !0 })
], h.prototype, "display", 2);
y([
  v()
], h.prototype, "_status", 2);
y([
  v()
], h.prototype, "_starting", 2);
y([
  v()
], h.prototype, "_startFailed", 2);
y([
  v()
], h.prototype, "_unreachable", 2);
y([
  v()
], h.prototype, "_now", 2);
h = y([
  R("umbraco-community-cleanup-analysis-status")
], h);
var Ke = Object.defineProperty, Je = Object.getOwnPropertyDescriptor, Te = (e, t, a, s) => {
  for (var i = s > 1 ? void 0 : s ? Je(t, a) : t, c = e.length - 1, u; c >= 0; c--)
    (u = e[c]) && (i = (s ? u(t, a, i) : u(i)) || i);
  return s && i && Ke(t, a, i), i;
};
let L = class extends N {
  render() {
    return l`<svg viewBox="0 0 32 32" aria-hidden="true">${this.icon}</svg>`;
  }
};
L.styles = [
  S`
      /* The pink of the light theme, in every theme: --uui-color-current is blue in the dark one */
      :host {
        --tile-color: #f5c1bc;
        display: grid;
        flex: none;
        place-items: center;
        width: 52px;
        height: 52px;
        border-radius: 25%;
        background-color: var(--tile-color);
        color: #1b264f;
      }

      svg {
        width: calc(100% * 32 / 52);
        height: calc(100% * 32 / 52);
        fill: none;
        stroke: currentColor;
        stroke-width: 1.7;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      .paper {
        fill: #fff;
      }

      .tile {
        fill: var(--tile-color);
      }

      .solid {
        fill: currentColor;
        stroke: none;
      }

      .faded {
        stroke-dasharray: 2.2 2.8;
      }
    `
];
Te([
  m({ attribute: !1 })
], L.prototype, "icon", 2);
L = Te([
  R("umbraco-community-cleanup-tab-icon")
], L);
export {
  mt as A,
  dt as B,
  ut as C,
  ot as D,
  lt as E,
  ct as F,
  pt as G,
  bt as H,
  ft as I,
  Tt as J,
  St as K,
  At as L,
  Ft as M,
  Mt as N,
  Pe as O,
  Oe as P,
  Z as Q,
  Wt as a,
  Ht as b,
  zt as c,
  Rt as d,
  Dt as e,
  yt as f,
  ht as g,
  rt as h,
  nt as i,
  vt as j,
  gt as k,
  kt as l,
  Nt as m,
  it as n,
  xt as o,
  jt as p,
  _t as q,
  It as r,
  Et as s,
  Ut as t,
  wt as u,
  $t as v,
  Lt as w,
  Ct as x,
  Ot as y,
  Pt as z
};
//# sourceMappingURL=tab-icon.element-BpcrKapV.js.map
