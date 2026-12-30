import { css as E, property as x, customElement as U, nothing as m, html as r, state as _, repeat as ce } from "@umbraco-cms/backoffice/external/lit";
import { UmbExtensionsManifestInitializer as pe } from "@umbraco-cms/backoffice/extension-api";
import { umbExtensionsRegistry as de } from "@umbraco-cms/backoffice/extension-registry";
import { UmbLitElement as k } from "@umbraco-cms/backoffice/lit-element";
import { tryExecute as F } from "@umbraco-cms/backoffice/resources";
import { UmbTextStyles as B } from "@umbraco-cms/backoffice/style";
import { d as ve, p as he, a as be, b as ye, m as _e, g as Ce, c as fe, e as ge, f as we, h as Te, i as xe, s as D, y as $e, j as ze, k as Se, l as Pe, n as Ee } from "./tab-icon.element-BpcrKapV.js";
import { U as Ue, b as ke, c as Ae, d as Ie, e as Ne, D as De, f as Oe, g as Fe, C as Be, N as Me, a as Le } from "./bundle.manifests-C_l6ceN_.js";
import { formatBytes as We } from "@umbraco-cms/backoffice/utils";
const f = { skip: 0, take: De }, M = {
  [Ne]: {
    icon: _e,
    loadTotal: () => Se({
      query: {
        ...f,
        addedTo: D(Pe(Fe)),
        hideUsedOnlyByTrashedItems: !0
      }
    }),
    loadAnalysis: () => ze(),
    changeUnitTerm: "umbracoCommunityCleanup_mediaFileUnit"
  },
  [Ie]: {
    icon: ye,
    loadTotal: () => xe({
      query: {
        ...f,
        lastEditedTo: D($e(Oe)),
        hidePagesWithPublishedPagesBelow: !0
      }
    }),
    loadAnalysis: () => Te(),
    changeUnitTerm: "umbracoCommunityCleanup_pagesUnit"
  },
  [Ae]: {
    icon: be,
    loadTotal: () => we({ query: f })
  },
  [ke]: {
    icon: he,
    loadTotal: () => ge({ query: { ...f, hasValues: !1, hideCustomEditor: !0 } }),
    loadAnalysis: () => fe(),
    changeUnitTerm: "umbracoCommunityCleanup_propertiesUnit"
  },
  [Ue]: {
    icon: ve,
    loadTotal: () => Ce({ query: f })
  }
};
var Re = Object.defineProperty, Ye = Object.getOwnPropertyDescriptor, L = (e) => {
  throw TypeError(e);
}, A = (e, t, a, i) => {
  for (var o = i > 1 ? void 0 : i ? Ye(t, a) : t, c = e.length - 1, p; c >= 0; c--)
    (p = e[c]) && (o = (i ? p(t, a, o) : p(o)) || o);
  return i && o && Re(t, a, o), o;
}, Ve = (e, t, a) => t.has(e) || L("Cannot " + a), Ge = (e, t, a) => t.has(e) ? L("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), l = (e, t, a) => (Ve(e, t, "access private method"), a), u, S, w, W, R, Y, V, G, q, K, H;
const qe = [
  {
    name: "ExtraSources",
    values: [
      { name: "UnusedMedia:ExtraSources", labelTerm: "umbracoCommunityCleanup_unusedMedia" },
      { name: "UnpublishedPages:ExtraSources", labelTerm: "umbracoCommunityCleanup_unpublishedPages" }
    ],
    noteTerms: ["umbracoCommunityCleanup_unusedMedia", "umbracoCommunityCleanup_unpublishedPages"],
    textTerms: [
      "umbracoCommunityCleanup_overviewExtraSources1",
      "umbracoCommunityCleanup_overviewExtraSources2",
      "umbracoCommunityCleanup_overviewExtraSources3"
    ],
    example: '{ "Table": "MyTable", "Column": "ImageId", "Format": "Id" }'
  },
  {
    name: "SkipDocumentTypes",
    values: [{ name: "UnpublishedPages:SkipDocumentTypes" }],
    noteTerms: ["umbracoCommunityCleanup_unpublishedPages"],
    textTerms: ["umbracoCommunityCleanup_overviewSkipDocumentTypes"]
  },
  {
    name: "KeepPagesWithValueIn",
    values: [{ name: "UnpublishedPages:KeepPagesWithValueIn" }],
    noteTerms: ["umbracoCommunityCleanup_unpublishedPages"],
    textTerms: ["umbracoCommunityCleanup_overviewKeepPages"]
  },
  {
    name: "Assemblies",
    values: [{ name: "CodeScan:Assemblies" }],
    noteTerms: ["umbracoCommunityCleanup_unusedDictionaryItems", "umbracoCommunityCleanup_unusedProperties"],
    textTerms: ["umbracoCommunityCleanup_overviewAssemblies"]
  },
  {
    name: "SkipTabs / SkipTypes / SkipProperties",
    values: [
      { name: "UnusedProperties:SkipTabs", label: "SkipTabs" },
      { name: "UnusedProperties:SkipTypes", label: "SkipTypes" },
      { name: "UnusedProperties:SkipProperties", label: "SkipProperties" }
    ],
    noteTerms: ["umbracoCommunityCleanup_unusedProperties"],
    textTerms: [
      "umbracoCommunityCleanup_overviewSkipRules1",
      "umbracoCommunityCleanup_overviewSkipRules2",
      "umbracoCommunityCleanup_overviewSkipRules3",
      "umbracoCommunityCleanup_overviewSkipRules4"
    ]
  },
  {
    name: "Umbraco:CMS:Content:DisableDeleteWhenReferenced",
    values: [],
    noteTerms: [
      "umbracoCommunityCleanup_overviewUmbracoSetting",
      "umbracoCommunityCleanup_unusedMedia",
      "umbracoCommunityCleanup_unpublishedPages"
    ],
    textTerms: ["umbracoCommunityCleanup_overviewDisableDelete"]
  }
], Ke = `"UmbracoCommunityCleanup": {
  "UnusedMedia": { "ExtraSources": [] },
  "UnpublishedPages": { "SkipDocumentTypes": [], "KeepPagesWithValueIn": [], "ExtraSources": [] },
  "CodeScan": { "Assemblies": [] },
  "UnusedProperties": { "SkipTabs": [], "SkipTypes": [], "SkipProperties": [] }
}`;
function He(e) {
  if (!e)
    return 0;
  const t = e.settings.filter((i) => i.hasWrongForm).length, a = e.settings.flatMap((i) => i.values).filter((i) => i.problem).length;
  return e.unknownNames.length + t + a;
}
let T = class extends k {
  constructor() {
    super(...arguments), Ge(this, u), this.failed = !1;
  }
  render() {
    return r`
      <p>${this.localize.term("umbracoCommunityCleanup_overviewSettingsIntro")}</p>
      <umb-code-block language="JSON" copy>${Ke}</umb-code-block>
      ${this.failed ? l(this, u, w).call(this, this.localize.term("umbracoCommunityCleanup_overviewSettingsFailed")) : m}
      ${l(this, u, H).call(this)}
      <dl>${qe.map((e) => l(this, u, K).call(this, e))}</dl>
    `;
  }
};
u = /* @__PURE__ */ new WeakSet();
S = function(e) {
  return e.map((t) => r`<p>${this.localize.term(t)}</p>`);
};
w = function(e) {
  return r`<p class="notice">${e}</p>`;
};
W = function() {
  return r`<p class="note">${this.localize.term("umbracoCommunityCleanup_overviewNotSet")}</p>`;
};
R = function(e) {
  const t = e.values.filter((a) => a.problem);
  return r`
      ${e.hasWrongForm ? l(this, u, w).call(this, this.localize.term("umbracoCommunityCleanup_overviewWrongForm")) : m}
      ${t.map(
    (a) => l(this, u, w).call(this, this.localize.term(`umbracoCommunityCleanup_overviewProblem${a.problem}`, a.text))
  )}
    `;
};
Y = function(e) {
  return e.values.length === 0 && !e.hasWrongForm ? l(this, u, W).call(this) : r`
      ${e.values.length > 0 ? r`
            <ul>
              ${e.values.map((a) => r`<li><code class=${a.problem ? "wrong" : ""}>${a.text}</code></li>`)}
            </ul>
          ` : m}
      ${l(this, u, R).call(this, e)}
    `;
};
V = function(e) {
  const t = this.settings?.settings.find((i) => i.name === e.name);
  if (!t)
    return m;
  const a = e.labelTerm ? this.localize.term(e.labelTerm) : e.label;
  return r`
      <div class="value">${a ? r`<p class="note">${a}</p>` : m} ${l(this, u, Y).call(this, t)}</div>
    `;
};
G = function() {
  const e = this.settings?.disableDeleteWhenReferenced ? "umbracoCommunityCleanup_overviewOn" : "umbracoCommunityCleanup_overviewOff";
  return r`<ul><li><code>${this.localize.term(e)}</code></li></ul>`;
};
q = function(e) {
  return this.settings ? r`
      <dd class="current">
        <p class="title">${this.localize.term("umbracoCommunityCleanup_overviewCurrentValue")}</p>
        ${e.values.length > 0 ? e.values.map((t) => l(this, u, V).call(this, t)) : l(this, u, G).call(this)}
      </dd>
    ` : m;
};
K = function(e) {
  const t = e.noteTerms.map((o) => this.localize.term(o)).join(", "), [a, ...i] = e.textTerms;
  return r`
      <div class="setting">
        <dt><code>${e.name}</code> <span class="note">${t}</span></dt>
        <dd class="text">
          ${l(this, u, S).call(this, [a])}
          ${e.example ? r`<p><code>${e.example}</code></p>` : m}
          ${l(this, u, S).call(this, i)}
        </dd>
        ${l(this, u, q).call(this, e)}
      </div>
    `;
};
H = function() {
  return (this.settings?.unknownNames ?? []).map(
    (t) => l(this, u, w).call(this, this.localize.term("umbracoCommunityCleanup_overviewUnknownName", t))
  );
};
T.styles = [
  B,
  E`
      :host {
        display: block;
        container-type: inline-size;
      }

      p,
      dl,
      dd,
      ul {
        margin: 0;
      }

      p + p {
        margin-top: var(--uui-size-space-1);
      }

      umb-code-block {
        margin: var(--uui-size-space-5) 0;
      }

      .setting {
        display: grid;
        grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
        grid-template-rows: auto 1fr;
        column-gap: var(--uui-size-space-6);
        padding: var(--uui-size-space-5) 0;
        border-top: 1px solid var(--uui-color-divider);
      }

      .setting:last-child {
        padding-bottom: 0;
      }

      dt {
        margin-bottom: var(--uui-size-space-1);
        font-weight: 700;
      }

      dt,
      .text {
        grid-column: 1;
      }

      .current {
        grid-column: 2;
        grid-row: 1 / span 2;
      }

      .title {
        font-weight: 700;
      }

      .value + .value {
        margin-top: var(--uui-size-space-3);
      }

      ul {
        display: flex;
        flex-wrap: wrap;
        gap: var(--uui-size-space-2);
        margin-top: var(--uui-size-space-1);
        padding: 0;
        list-style: none;
      }

      code {
        overflow-wrap: anywhere;
      }

      li code {
        padding: 2px var(--uui-size-space-2);
        border-radius: var(--uui-border-radius);
        background-color: var(--uui-color-surface-alt);
        box-decoration-break: clone;
      }

      code.wrong {
        text-decoration: underline wavy var(--uui-color-danger-standalone);
        text-underline-offset: 3px;
      }

      .note {
        color: var(--uui-color-text-alt);
        font-size: var(--uui-type-small-size);
        font-weight: 400;
      }

      .notice {
        margin-top: var(--uui-size-space-2);
        padding: var(--uui-size-space-2) var(--uui-size-space-4);
        border-left: 4px solid var(--uui-color-warning-standalone);
        background-color: var(--uui-color-surface-alt);
        overflow-wrap: anywhere;
      }

      dl {
        margin-top: var(--uui-size-space-5);
      }

      @container (max-width: 700px) {
        .setting {
          grid-template-columns: minmax(0, 1fr);
        }

        .current {
          grid-column: 1;
          grid-row: auto;
          margin-top: var(--uui-size-space-3);
        }
      }
    `
];
A([
  x({ attribute: !1 })
], T.prototype, "settings", 2);
A([
  x({ type: Boolean })
], T.prototype, "failed", 2);
T = A([
  U("umbraco-community-cleanup-overview-settings")
], T);
var Je = Object.defineProperty, Ze = Object.getOwnPropertyDescriptor, J = (e) => {
  throw TypeError(e);
}, C = (e, t, a, i) => {
  for (var o = i > 1 ? void 0 : i ? Ze(t, a) : t, c = e.length - 1, p; c >= 0; c--)
    (p = e[c]) && (o = (i ? p(t, a, o) : p(o)) || o);
  return i && o && Je(t, a, o), o;
}, I = (e, t, a) => t.has(e) || J("Cannot " + a), P = (e, t, a) => (I(e, t, "read from private field"), a ? a.call(e) : t.get(e)), O = (e, t, a) => t.has(e) ? J("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), Qe = (e, t, a, i) => (I(e, t, "write to private field"), t.set(e, a), a), b = (e, t, a) => (I(e, t, "access private method"), a), Xe = (e, t, a, i) => ({
  set _(o) {
    Qe(e, t, o);
  },
  get _() {
    return P(e, t, i);
  }
}), g, d, N, Z, Q, X, j, ee;
let v = class extends k {
  constructor() {
    super(...arguments), O(this, d), this.label = "", this.href = "", this._loadFailed = !1, O(this, g, 0);
  }
  connectedCallback() {
    super.connectedCallback(), b(this, d, N).call(this);
  }
  render() {
    return r`
      <a href=${this.href}>
        <umbraco-community-cleanup-tab-icon .icon=${this.tab.icon}></umbraco-community-cleanup-tab-icon>
        ${b(this, d, Q).call(this)}
        <strong>${this.label}</strong>
        ${b(this, d, X).call(this)}
        ${b(this, d, j).call(this)}
        ${b(this, d, ee).call(this)}
      </a>
    `;
  }
};
g = /* @__PURE__ */ new WeakMap();
d = /* @__PURE__ */ new WeakSet();
N = async function() {
  Xe(this, g)._++;
  const e = P(this, g);
  this._total = void 0, this._loadFailed = !1;
  const { data: t } = await F(this, this.tab.loadTotal(), { disableNotifications: !0 });
  e === P(this, g) && (this._total = t, this._loadFailed = !t);
};
Z = function(e) {
  this._status = e.detail.status, e.detail.hasFinished && b(this, d, N).call(this);
};
Q = function() {
  if (this._status !== void 0 && !this._status.lastAnalysisFinished || this._loadFailed)
    return r`<span class="number none" aria-hidden="true">–</span>`;
  const t = this.tab.loadAnalysis !== void 0 && !this._status;
  return !this._total || t ? r`<span class="number" aria-hidden="true"><span class="placeholder"></span></span>` : r`<span class="number">${this.localize.number(this._total.total)}</span>`;
};
X = function() {
  if (this._loadFailed)
    return r`<span>${this.localize.term("umbracoCommunityCleanup_overviewNumberFailed")}</span>`;
  if (!this._total?.totalFileSize)
    return m;
  const e = We(this._total.totalFileSize, { culture: this.localize.lang() });
  return r`<span>${this.localize.term("umbracoCommunityCleanup_overviewCanBeFreed", e)}</span>`;
};
j = function() {
  return r`
      <umbraco-community-cleanup-change
        short
        .count=${this._total?.total}
        .previous=${this._status?.history?.previous}
        .unitTerm=${this.tab.changeUnitTerm ?? ""}></umbraco-community-cleanup-change>
    `;
};
ee = function() {
  return this._loadFailed && this.tab.loadAnalysis === void 0 ? m : r`
      <umbraco-community-cleanup-analysis-status
        display="line"
        .load=${this.tab.loadAnalysis}
        @analysis-change=${b(this, d, Z)}></umbraco-community-cleanup-analysis-status>
    `;
};
v.styles = [
  E`
      :host {
        display: block;
      }

      a {
        display: flex;
        flex-direction: column;
        gap: var(--uui-size-space-1);
        box-sizing: border-box;
        height: 100%;
        min-height: 212px;
        padding: var(--uui-size-space-5);
        border: 1px solid var(--uui-color-divider-standalone);
        border-radius: calc(var(--uui-border-radius) * 2);
        background-color: var(--uui-color-surface);
        color: var(--uui-color-text);
        text-decoration: none;
        transition:
          transform 150ms cubic-bezier(0.2, 0, 0.38, 0.9),
          box-shadow 150ms;
      }

      a:hover {
        box-shadow: var(--uui-shadow-depth-3);
        transform: translateY(-2px);
      }

      a:hover strong {
        text-decoration: underline;
      }

      a:focus-visible {
        outline: 2px solid var(--uui-color-focus);
        outline-offset: 2px;
      }

      umbraco-community-cleanup-tab-icon {
        margin-bottom: var(--uui-size-space-3);
        transition: transform 150ms cubic-bezier(0.2, 0, 0.38, 0.9);
      }

      a:hover umbraco-community-cleanup-tab-icon {
        transform: rotate(-4deg) scale(1.06);
      }

      .number {
        display: block;
        min-height: 40px;
        font-size: 34px;
        font-weight: 900;
        line-height: 40px;
        letter-spacing: -0.02em;
        font-variant-numeric: tabular-nums;
      }

      .number.none {
        opacity: 0.5;
      }

      .placeholder {
        display: inline-block;
        width: 96px;
        height: 26px;
        border-radius: 13px;
        background: linear-gradient(
            90deg,
            var(--uui-color-surface-emphasis) 25%,
            var(--uui-color-border) 50%,
            var(--uui-color-surface-emphasis) 75%
          )
          0 0 / 300% 100%;
        animation: shimmer 1.3s linear infinite;
      }

      umbraco-community-cleanup-analysis-status {
        margin-top: auto;
        padding-top: var(--uui-size-space-3);
      }

      @keyframes shimmer {
        from {
          background-position: 100% 0;
        }
        to {
          background-position: 0 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        a,
        umbraco-community-cleanup-tab-icon {
          transition: none;
        }

        a:hover,
        a:hover umbraco-community-cleanup-tab-icon {
          transform: none;
        }

        .placeholder {
          animation: none;
        }
      }
    `
];
C([
  x({ attribute: !1 })
], v.prototype, "tab", 2);
C([
  x()
], v.prototype, "label", 2);
C([
  x()
], v.prototype, "href", 2);
C([
  _()
], v.prototype, "_total", 2);
C([
  _()
], v.prototype, "_loadFailed", 2);
C([
  _()
], v.prototype, "_status", 2);
v = C([
  U("umbraco-community-cleanup-overview-card")
], v);
var je = Object.defineProperty, et = Object.getOwnPropertyDescriptor, te = (e) => {
  throw TypeError(e);
}, $ = (e, t, a, i) => {
  for (var o = i > 1 ? void 0 : i ? et(t, a) : t, c = e.length - 1, p; c >= 0; c--)
    (p = e[c]) && (o = (i ? p(t, a, o) : p(o)) || o);
  return i && o && je(t, a, o), o;
}, tt = (e, t, a) => t.has(e) || te("Cannot " + a), at = (e, t, a) => t.has(e) ? te("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), s = (e, t, a) => (tt(e, t, "access private method"), a), n, ae, ie, z, y, re, oe, ne, se, ue, le, me;
const it = [
  {
    titleTerm: "umbracoCommunityCleanup_unusedMedia",
    sectionTerm: "sections_media",
    listsTerms: ["umbracoCommunityCleanup_overviewMediaLists1", "umbracoCommunityCleanup_overviewMediaLists2"],
    buttonNameTerm: "umbracoCommunityCleanup_moveToRecycleBin",
    buttonTerms: ["umbracoCommunityCleanup_overviewMediaButton"],
    carefulTerms: ["umbracoCommunityCleanup_overviewMediaCareful1", "umbracoCommunityCleanup_overviewMediaCareful2"]
  },
  {
    titleTerm: "umbracoCommunityCleanup_unpublishedPages",
    sectionTerm: "sections_content",
    listsTerms: ["umbracoCommunityCleanup_overviewPagesLists1", "umbracoCommunityCleanup_overviewPagesLists2"],
    buttonNameTerm: "umbracoCommunityCleanup_moveToRecycleBin",
    buttonTerms: ["umbracoCommunityCleanup_overviewPagesButton1", "umbracoCommunityCleanup_overviewPagesButton2"],
    carefulTerms: [
      "umbracoCommunityCleanup_overviewPagesCareful1",
      "umbracoCommunityCleanup_overviewPagesCareful2",
      "umbracoCommunityCleanup_overviewPagesCareful3"
    ]
  },
  {
    titleTerm: "umbracoCommunityCleanup_unusedDictionaryItems",
    sectionTerm: "sections_translation",
    listsTerms: [
      "umbracoCommunityCleanup_overviewDictionaryLists1",
      "umbracoCommunityCleanup_overviewDictionaryLists2"
    ],
    buttonNameTerm: "umbracoCommunityCleanup_deleteConfirm",
    buttonTerms: [
      "umbracoCommunityCleanup_overviewDictionaryButton1",
      "umbracoCommunityCleanup_overviewDictionaryButton2"
    ],
    carefulTerms: ["umbracoCommunityCleanup_overviewDictionaryCareful"]
  },
  {
    titleTerm: "umbracoCommunityCleanup_unusedProperties",
    sectionTerm: "sections_settings",
    listsTerms: [
      "umbracoCommunityCleanup_overviewUnusedPropertiesLists1",
      "umbracoCommunityCleanup_overviewUnusedPropertiesLists2"
    ],
    buttonNameTerm: "umbracoCommunityCleanup_propertiesRemoveConfirm",
    buttonTerms: [
      "umbracoCommunityCleanup_overviewUnusedPropertiesButton1",
      "umbracoCommunityCleanup_overviewUnusedPropertiesButton2"
    ],
    carefulTerms: [
      "umbracoCommunityCleanup_overviewUnusedPropertiesCareful1",
      "umbracoCommunityCleanup_overviewUnusedPropertiesCareful2"
    ]
  },
  {
    titleTerm: "umbracoCommunityCleanup_unusedDataTypes",
    sectionTerm: "sections_settings",
    listsTerms: ["umbracoCommunityCleanup_overviewDataTypesLists"],
    buttonNameTerm: "umbracoCommunityCleanup_deleteConfirm",
    buttonTerms: ["umbracoCommunityCleanup_overviewDataTypesButton"],
    carefulTerms: ["umbracoCommunityCleanup_overviewDataTypesCareful"]
  }
];
let h = class extends k {
  constructor() {
    super(), at(this, n), this._menuItems = [], this._openBoxes = ["umbracoCommunityCleanup_section"], this._settingsFailed = !1, new pe(
      this,
      de,
      "menuItem",
      (e) => e.meta.menus.includes(Be) && M[e.meta.entityType ?? ""] !== void 0,
      (e) => this._menuItems = e.map((t) => t.manifest)
    );
  }
  connectedCallback() {
    super.connectedCallback(), s(this, n, ae).call(this);
  }
  render() {
    return r`
      <div class="layout">
        ${s(this, n, ne).call(this)} ${s(this, n, z).call(this, "umbracoCommunityCleanup_section", s(this, n, se).call(this))}
        ${s(this, n, z).call(this, "umbracoCommunityCleanup_overviewTabs", s(this, n, ue).call(this))}
        ${s(this, n, z).call(this, "umbracoCommunityCleanup_overviewSettings", s(this, n, le).call(this), s(this, n, me).call(this))}
      </div>
      <a class="report" href=${Me} target="_blank" rel="noopener noreferrer">
        ${this.localize.term("umbracoCommunityCleanup_overviewReport")}
      </a>
    `;
  }
};
n = /* @__PURE__ */ new WeakSet();
ae = async function() {
  const { data: e } = await F(this, Ee(), { disableNotifications: !0 });
  this._settings = e, this._settingsFailed = !e;
};
ie = function(e, t) {
  const a = e.target, i = this._openBoxes.filter((o) => o !== t);
  this._openBoxes = a.open ? [...i, t] : i;
};
z = function(e, t, a = m) {
  const i = this._openBoxes.includes(e);
  return r`
      <details ?open=${i} @toggle=${(o) => s(this, n, ie).call(this, o, e)}>
        <summary>
          <uui-symbol-expand ?open=${i}></uui-symbol-expand>
          <h5>${this.localize.term(e)}</h5>
          ${a}
        </summary>
        <div class="content">${t}</div>
      </details>
    `;
};
y = function(e) {
  return e.map((t) => r`<p>${this.localize.term(t)}</p>`);
};
re = function(e) {
  const t = this.localize.term(e.sectionTerm), a = this.localize.term(e.buttonNameTerm);
  return r`
      <section>
        <h6>
          ${this.localize.term(e.titleTerm)}
          <span class="note">${this.localize.term("umbracoCommunityCleanup_overviewNeeds", t)}</span>
        </h6>
        <dl class="tab">
          <div>
            <dt>${this.localize.term("umbracoCommunityCleanup_overviewLists")}</dt>
            <dd>${s(this, n, y).call(this, e.listsTerms)}</dd>
          </div>
          <div>
            <dt>${this.localize.term("umbracoCommunityCleanup_overviewButton", a)}</dt>
            <dd>${s(this, n, y).call(this, e.buttonTerms)}</dd>
          </div>
          <div class="careful">
            <dt>${this.localize.term("umbracoCommunityCleanup_overviewCareful")}</dt>
            <dd>${s(this, n, y).call(this, e.carefulTerms)}</dd>
          </div>
        </dl>
      </section>
    `;
};
oe = function(e) {
  const { label: t, entityType: a } = e.meta, i = M[a ?? ""];
  return r`
      <umbraco-community-cleanup-overview-card
        .tab=${i}
        .label=${this.localize.string(t)}
        .href=${`section/${Le}/workspace/${a}`}></umbraco-community-cleanup-overview-card>
    `;
};
ne = function() {
  return this._menuItems.length === 0 ? m : r`
      <div class="cards">
        ${ce(
    this._menuItems,
    (e) => e.alias,
    (e) => s(this, n, oe).call(this, e)
  )}
      </div>
    `;
};
se = function() {
  return r`
      <p>${this.localize.term("umbracoCommunityCleanup_overviewIntro")}</p>
      <dl class="intro">
        <div class="careful">
          <dt>${this.localize.term("umbracoCommunityCleanup_overviewBefore")}</dt>
          <dd>
            ${s(this, n, y).call(this, ["umbracoCommunityCleanup_overviewBefore1", "umbracoCommunityCleanup_overviewBefore2"])}
          </dd>
        </div>
        <div>
          <dt>${this.localize.term("umbracoCommunityCleanup_overviewAccess")}</dt>
          <dd>${s(this, n, y).call(this, ["umbracoCommunityCleanup_overviewAccess1"])}</dd>
        </div>
      </dl>
    `;
};
ue = function() {
  return r`
      ${it.map((e) => s(this, n, re).call(this, e))}
      ${s(this, n, y).call(this, ["umbracoCommunityCleanup_overviewAllTabs1", "umbracoCommunityCleanup_overviewAllTabs2"])}
    `;
};
le = function() {
  return r`
      <umbraco-community-cleanup-overview-settings
        .settings=${this._settings}
        ?failed=${this._settingsFailed}></umbraco-community-cleanup-overview-settings>
    `;
};
me = function() {
  const e = He(this._settings);
  if (e === 0)
    return m;
  const t = this.localize.term("umbracoCommunityCleanup_overviewMistakes", e, this.localize.number(e));
  return r`<uui-tag color="warning">${t}</uui-tag>`;
};
h.styles = [
  B,
  E`
      :host {
        display: block;
        padding: var(--uui-size-layout-1);
        container-type: inline-size;
      }

      .layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: start;
        gap: var(--uui-size-layout-1);
      }

      /* One row for all the cards when there is room for it */
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
        gap: var(--uui-size-space-5);
      }

      /* On a wide screen the boxes also use the place on the right, so the cards keep their size and nothing is stretched */
      @container (min-width: 1760px) {
        .layout:has(.cards) {
          grid-template-columns: minmax(0, 8fr) minmax(0, 5fr);
        }

        .cards,
        .cards + details[open] {
          align-self: stretch;
        }

        /* The first box is closed: the last one moves up to it, next to the cards */
        .layout:has(.cards + details:not([open])) {
          grid-template-rows: minmax(min-content, 0) auto 1fr;

          .cards {
            grid-row: 1 / span 2;
          }

          details:nth-of-type(2) {
            grid-area: 3 / 1;
          }

          details:nth-of-type(3) {
            grid-area: 2 / 2 / span 2;
          }
        }
      }

      @container (max-width: 1060px) {
        .cards {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }

      @container (max-width: 640px) {
        .cards {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @container (max-width: 420px) {
        .cards {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      umbraco-community-cleanup-overview-card {
        animation: appear 260ms cubic-bezier(0, 0, 0.38, 0.9) both;
      }

      umbraco-community-cleanup-overview-card:nth-child(2) {
        animation-delay: 40ms;
      }

      umbraco-community-cleanup-overview-card:nth-child(3) {
        animation-delay: 80ms;
      }

      umbraco-community-cleanup-overview-card:nth-child(4) {
        animation-delay: 120ms;
      }

      umbraco-community-cleanup-overview-card:nth-child(5) {
        animation-delay: 160ms;
      }

      @keyframes appear {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        umbraco-community-cleanup-overview-card {
          animation: none;
        }
      }

      details {
        container-type: inline-size;
        border: 1px solid var(--uui-color-divider-standalone);
        border-radius: var(--uui-border-radius-3);
        background-color: var(--uui-color-surface);
      }

      summary {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-3);
        padding: var(--uui-size-space-4) var(--uui-size-space-5);
        border-radius: inherit;
        cursor: pointer;
        list-style: none;
        user-select: none;
      }

      summary::-webkit-details-marker {
        display: none;
      }

      summary:hover {
        background-color: var(--uui-color-surface-emphasis);
      }

      summary:focus-visible {
        outline: 2px solid var(--uui-color-focus);
        outline-offset: -2px;
      }

      .content {
        padding: var(--uui-size-space-5);
        border-top: 1px solid var(--uui-color-divider-standalone);
      }

      h5,
      p,
      dl,
      dd {
        margin: 0;
      }

      p + p {
        margin-top: var(--uui-size-space-1);
      }

      h5 {
        font-size: var(--uui-type-h5-size);
        font-weight: 400;
        line-height: 1.5;
      }

      h6 {
        margin: 0 0 var(--uui-size-space-4);
        font-size: var(--uui-type-h5-size);
        line-height: 1.4;
      }

      dt {
        margin-bottom: var(--uui-size-space-1);
        font-weight: 700;
      }

      section {
        margin-bottom: var(--uui-size-space-5);
        padding-bottom: var(--uui-size-space-5);
        border-bottom: 1px solid var(--uui-color-divider);
      }

      .intro,
      .tab {
        display: grid;
        gap: var(--uui-size-space-5) var(--uui-size-space-6);
      }

      .intro {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        margin-top: var(--uui-size-space-5);
      }

      .tab {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }

      @container (max-width: 860px) {
        .tab {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .tab .careful {
          grid-column: 1 / -1;
        }
      }

      @container (max-width: 560px) {
        .intro,
        .tab {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      .careful {
        padding-left: var(--uui-size-space-4);
        border-left: 4px solid var(--uui-color-warning-standalone);
      }

      .note {
        color: var(--uui-color-text-alt);
        font-size: var(--uui-type-small-size);
        font-weight: 400;
      }

      .report {
        display: block;
        width: fit-content;
        margin-top: var(--uui-size-space-5);
        color: var(--uui-color-text-alt);
        font-size: var(--uui-type-small-size);
        text-decoration: none;
      }

      .report:hover,
      .report:focus-visible {
        color: var(--uui-color-interactive-emphasis);
        text-decoration: underline;
      }
    `
];
$([
  _()
], h.prototype, "_menuItems", 2);
$([
  _()
], h.prototype, "_openBoxes", 2);
$([
  _()
], h.prototype, "_settings", 2);
$([
  _()
], h.prototype, "_settingsFailed", 2);
h = $([
  U("umbraco-community-cleanup-overview")
], h);
const dt = h;
export {
  h as UmbracoCommunityCleanupOverviewElement,
  dt as default
};
//# sourceMappingURL=cleanup-overview.element-BEkIFDo9.js.map
