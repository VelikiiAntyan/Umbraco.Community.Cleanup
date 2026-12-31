import { svg as n, css as m, property as d, customElement as h, html as y } from "@umbraco-cms/backoffice/external/lit";
import { h as t } from "./bundle.manifests-CCSYq-ej.js";
import { UmbLitElement as b } from "@umbraco-cms/backoffice/lit-element";
const M = n`
  <rect class="paper" x="3.5" y="3.5" width="11" height="11" rx="3" />
  <rect class="paper" x="17.5" y="3.5" width="11" height="11" rx="3" />
  <rect class="paper" x="3.5" y="17.5" width="11" height="11" rx="3" />
  <rect class="faded" x="17.5" y="17.5" width="11" height="11" rx="3" />
`, P = n`
  <rect class="paper" x="3" y="5" width="26" height="10" rx="3" />
  <path d="M8 8v4" />
  <path class="faded" d="M12 10h11" />
  <rect class="paper" x="3" y="19" width="15" height="8" rx="4" />
  <circle class="solid" cx="7.2" cy="23" r="1.9" />
  <path class="faded" d="M22.5 23h6" />
`, I = n`
  <path class="faded" d="M9 8V7a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3" />
  <rect class="paper" x="3" y="9.5" width="21" height="18" rx="3" />
  <circle class="solid" cx="8.7" cy="15" r="1.6" />
  <path d="m4 24.5 5.2-4.4 3.6 3 4.7-5.1 6 6" />
`, T = n`
  <path class="paper" d="M8 3h10l7 7v16a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" />
  <path d="M18 3v5a2 2 0 0 0 2 2h5" />
  <path class="faded" d="M9.5 14.5h9M9.5 19h5" />
  <circle class="tile" cx="23" cy="23.5" r="5.5" />
  <path d="m19.4 27.1 7.2-7.2" />
`, C = n`
  <path class="paper" d="M16 8.5C13.5 6.3 9 5.5 3.5 5.8V25c5.5-.3 10 .5 12.5 2.7Z" />
  <path class="paper" d="M16 8.5c2.5-2.2 7-3 12.5-2.7V25c-5.5-.3-10 .5-12.5 2.7Z" />
  <path d="m6.7 19.5 3-8.5 3 9M7.7 16.7l4 .6" />
  <path class="faded" d="M20 13.5c1.5-.6 3-.9 4.8-1M20 18.5c1.5-.6 3-.9 4.8-1" />
`, j = n`
  <rect class="paper faded" x="9.5" y="11" width="13" height="10" rx="2.5" />
  <path d="M9 4.5H8a3 3 0 0 0-3 3V13a3 3 0 0 1-2.5 3A3 3 0 0 1 5 19v5.5a3 3 0 0 0 3 3h1" />
  <path d="M23 4.5h1a3 3 0 0 1 3 3V13a3 3 0 0 0 2.5 3 3 3 0 0 0-2.5 3v5.5a3 3 0 0 1-3 3h-1" />
`, O = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/settings",
  ...e
}), A = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages",
  ...e
}), S = (e) => t.get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages/analysis",
  ...e
}), F = (e) => (e?.client ?? t).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages/analysis",
  ...e
}), k = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages/analysis/history",
  ...e
}), H = (e) => (e?.client ?? t).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages/delete",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), V = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages/filter-options",
  ...e
}), _ = (e) => (e?.client ?? t).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unpublished-pages/uses",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), E = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-data-types",
  ...e
}), N = (e) => (e?.client ?? t).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-data-types/delete",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), Z = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-data-types/filter-options",
  ...e
}), $ = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-dictionary-items",
  ...e
}), L = (e) => (e?.client ?? t).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-dictionary-items/delete",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), z = (e) => (e?.client ?? t).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-dictionary-items/export",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), Y = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media",
  ...e
}), B = (e) => t.get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media/analysis",
  ...e
}), R = (e) => (e?.client ?? t).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media/analysis",
  ...e
}), W = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media/analysis/history",
  ...e
}), q = (e) => (e?.client ?? t).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media/delete",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), G = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media/filter-options",
  ...e
}), J = (e) => (e?.client ?? t).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-media/uses",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), K = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties",
  ...e
}), Q = (e) => t.get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties/analysis",
  ...e
}), X = (e) => (e?.client ?? t).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties/analysis",
  ...e
}), ee = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties/analysis/history",
  ...e
}), te = (e) => (e?.client ?? t).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties/delete",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
}), ae = (e) => (e?.client ?? t).get({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties/filter-options",
  ...e
}), se = (e) => (e?.client ?? t).post({
  security: [{ scheme: "bearer", type: "http" }],
  url: "/umbraco/umbracocommunitycleanup/api/v1/unused-properties/uses",
  ...e,
  headers: {
    "Content-Type": "application/json",
    ...e?.headers
  }
});
function p(e) {
  const a = String(e.getFullYear()).padStart(4, "0"), s = String(e.getMonth() + 1).padStart(2, "0"), r = String(e.getDate()).padStart(2, "0");
  return `${a}-${s}-${r}`;
}
function g(e) {
  const [a, s, r] = e.split("-").map(Number);
  return new Date(a, s - 1, r);
}
function re(e) {
  const a = /* @__PURE__ */ new Date(), s = new Date(a.getFullYear(), a.getMonth(), a.getDate() - e);
  return p(s);
}
function ce(e) {
  const a = /* @__PURE__ */ new Date(), s = new Date(a.getFullYear() - e, a.getMonth(), a.getDate());
  return p(s);
}
function ne() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
function ie(e) {
  return g(e).toISOString();
}
function ue(e) {
  const [a, s, r] = e.split("-").map(Number);
  return new Date(a, s - 1, r + 1).toISOString();
}
function f(e) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(e))
    return !1;
  const [a, s, r] = e.split("-").map(Number);
  return a >= 1e3 && p(new Date(a, s - 1, r)) === e;
}
function oe(e, a, s = "") {
  const r = e.get(a);
  return r === "" ? "" : r !== null && f(r) ? r : s;
}
function pe(e, a, s, r = "") {
  s !== r && e.set(a, s);
}
var v = Object.defineProperty, D = Object.getOwnPropertyDescriptor, l = (e, a, s, r) => {
  for (var c = r > 1 ? void 0 : r ? D(a, s) : a, u = e.length - 1, o; u >= 0; u--)
    (o = e[u]) && (c = (r ? o(a, s, c) : o(c)) || c);
  return r && c && v(a, s, c), c;
};
let i = class extends b {
  render() {
    return y`<svg viewBox="0 0 32 32" aria-hidden="true">${this.icon}</svg>`;
  }
};
i.styles = [
  m`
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
        /* With a dark contrast theme of Windows the lines would be white on the white paper */
        forced-color-adjust: none;
      }

      svg {
        width: var(--drawing-size, calc(100% * 32 / 52));
        height: var(--drawing-size, calc(100% * 32 / 52));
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
l([
  d({ attribute: !1 })
], i.prototype, "icon", 2);
i = l([
  h("umbraco-community-cleanup-tab-icon")
], i);
export {
  ie as A,
  Z as B,
  N as C,
  V as D,
  F as E,
  k as F,
  H as G,
  _ as H,
  z as I,
  L as J,
  ae as K,
  X as L,
  ee as M,
  se as N,
  te as O,
  g as P,
  p as Q,
  C as a,
  T as b,
  E as c,
  P as d,
  Q as e,
  K as f,
  O as g,
  $ as h,
  S as i,
  A as j,
  B as k,
  Y as l,
  I as m,
  re as n,
  M as o,
  j as p,
  G as q,
  oe as r,
  ue as s,
  R as t,
  ne as u,
  W as v,
  pe as w,
  J as x,
  ce as y,
  q as z
};
//# sourceMappingURL=tab-icon.element-5-e_qfy8.js.map
