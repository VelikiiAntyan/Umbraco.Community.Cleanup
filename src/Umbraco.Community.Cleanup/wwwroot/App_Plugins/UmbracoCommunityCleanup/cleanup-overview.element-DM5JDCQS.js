import { css as P, property as x, customElement as k, nothing as m, html as r, state as C, repeat as le } from "@umbraco-cms/backoffice/external/lit";
import { UmbExtensionsManifestInitializer as me } from "@umbraco-cms/backoffice/extension-api";
import { umbExtensionsRegistry as ce } from "@umbraco-cms/backoffice/extension-registry";
import { UmbLitElement as E } from "@umbraco-cms/backoffice/lit-element";
import { tryExecute as B } from "@umbraco-cms/backoffice/resources";
import { UmbTextStyles as D } from "@umbraco-cms/backoffice/style";
import { g as pe } from "./tab-icon.element-DUK1-d1J.js";
import { C as de, N as ve, a as he } from "./bundle.manifests-iZhJEPpa.js";
import { O as I } from "./overview-tabs-WwdyOXJr.js";
import { formatBytes as be } from "@umbraco-cms/backoffice/utils";
import "./analysis-status.element-DjPWbCbb.js";
var fe = Object.defineProperty, Ce = Object.getOwnPropertyDescriptor, A = (e) => {
  throw TypeError(e);
}, U = (e, t, a, i) => {
  for (var o = i > 1 ? void 0 : i ? Ce(t, a) : t, c = e.length - 1, p; c >= 0; c--)
    (p = e[c]) && (o = (i ? p(t, a, o) : p(o)) || o);
  return i && o && fe(t, a, o), o;
}, ye = (e, t, a) => t.has(e) || A("Cannot " + a), _e = (e, t, a) => t.has(e) ? A("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), l = (e, t, a) => (ye(e, t, "access private method"), a), u, z, g, M, W, L, R, V, K, G, q;
const ge = [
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
], we = `"UmbracoCommunityCleanup": {
  "UnusedMedia": { "ExtraSources": [] },
  "UnpublishedPages": { "SkipDocumentTypes": [], "KeepPagesWithValueIn": [], "ExtraSources": [] },
  "CodeScan": { "Assemblies": [] },
  "UnusedProperties": { "SkipTabs": [], "SkipTypes": [], "SkipProperties": [] }
}`;
function xe(e) {
  if (!e)
    return 0;
  const t = e.settings.filter((i) => i.hasWrongForm).length, a = e.settings.flatMap((i) => i.values).filter((i) => i.problem).length;
  return e.unknownNames.length + t + a;
}
let w = class extends E {
  constructor() {
    super(...arguments), _e(this, u), this.failed = !1;
  }
  render() {
    return r`
      <p>${this.localize.term("umbracoCommunityCleanup_overviewSettingsIntro")}</p>
      <umb-code-block language="JSON" copy>${we}</umb-code-block>
      ${this.failed ? l(this, u, g).call(this, this.localize.term("umbracoCommunityCleanup_overviewSettingsFailed")) : m}
      ${l(this, u, q).call(this)}
      <dl>${ge.map((e) => l(this, u, G).call(this, e))}</dl>
    `;
  }
};
u = /* @__PURE__ */ new WeakSet();
z = function(e) {
  return e.map((t) => r`<p>${this.localize.term(t)}</p>`);
};
g = function(e) {
  return r`<p class="notice">${e}</p>`;
};
M = function() {
  return r`<p class="note">${this.localize.term("umbracoCommunityCleanup_overviewNotSet")}</p>`;
};
W = function(e) {
  const t = e.values.filter((a) => a.problem);
  return r`
      ${e.hasWrongForm ? l(this, u, g).call(this, this.localize.term("umbracoCommunityCleanup_overviewWrongForm")) : m}
      ${t.map(
    (a) => l(this, u, g).call(this, this.localize.term(`umbracoCommunityCleanup_overviewProblem${a.problem}`, a.text))
  )}
    `;
};
L = function(e) {
  return e.values.length === 0 && !e.hasWrongForm ? l(this, u, M).call(this) : r`
      ${e.values.length > 0 ? r`
            <ul>
              ${e.values.map((a) => r`<li><code class=${a.problem ? "wrong" : ""}>${a.text}</code></li>`)}
            </ul>
          ` : m}
      ${l(this, u, W).call(this, e)}
    `;
};
R = function(e) {
  const t = this.settings?.settings.find((i) => i.name === e.name);
  if (!t)
    return m;
  const a = e.labelTerm ? this.localize.term(e.labelTerm) : e.label;
  return r`
      <div class="value">${a ? r`<p class="note">${a}</p>` : m} ${l(this, u, L).call(this, t)}</div>
    `;
};
V = function() {
  const e = this.settings?.disableDeleteWhenReferenced ? "umbracoCommunityCleanup_overviewOn" : "umbracoCommunityCleanup_overviewOff";
  return r`<ul><li><code>${this.localize.term(e)}</code></li></ul>`;
};
K = function(e) {
  return this.settings ? r`
      <dd class="current">
        <p class="title">${this.localize.term("umbracoCommunityCleanup_overviewCurrentValue")}</p>
        ${e.values.length > 0 ? e.values.map((t) => l(this, u, R).call(this, t)) : l(this, u, V).call(this)}
      </dd>
    ` : m;
};
G = function(e) {
  const t = e.noteTerms.map((o) => this.localize.term(o)).join(", "), [a, ...i] = e.textTerms;
  return r`
      <div class="setting">
        <dt><code>${e.name}</code> <span class="note">${t}</span></dt>
        <dd class="text">
          ${l(this, u, z).call(this, [a])}
          ${e.example ? r`<p><code>${e.example}</code></p>` : m}
          ${l(this, u, z).call(this, i)}
        </dd>
        ${l(this, u, K).call(this, e)}
      </div>
    `;
};
q = function() {
  return (this.settings?.unknownNames ?? []).map(
    (t) => l(this, u, g).call(this, this.localize.term("umbracoCommunityCleanup_overviewUnknownName", t))
  );
};
w.styles = [
  D,
  P`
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
U([
  x({ attribute: !1 })
], w.prototype, "settings", 2);
U([
  x({ type: Boolean })
], w.prototype, "failed", 2);
w = U([
  k("umbraco-community-cleanup-overview-settings")
], w);
var Te = Object.defineProperty, $e = Object.getOwnPropertyDescriptor, J = (e) => {
  throw TypeError(e);
}, y = (e, t, a, i) => {
  for (var o = i > 1 ? void 0 : i ? $e(t, a) : t, c = e.length - 1, p; c >= 0; c--)
    (p = e[c]) && (o = (i ? p(t, a, o) : p(o)) || o);
  return i && o && Te(t, a, o), o;
}, N = (e, t, a) => t.has(e) || J("Cannot " + a), S = (e, t, a) => (N(e, t, "read from private field"), a ? a.call(e) : t.get(e)), F = (e, t, a) => t.has(e) ? J("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), ze = (e, t, a, i) => (N(e, t, "write to private field"), t.set(e, a), a), b = (e, t, a) => (N(e, t, "access private method"), a), Se = (e, t, a, i) => ({
  set _(o) {
    ze(e, t, o);
  },
  get _() {
    return S(e, t, i);
  }
}), _, d, O, Y, H, Q, X, Z;
let v = class extends E {
  constructor() {
    super(...arguments), F(this, d), this.label = "", this.href = "", this._loadFailed = !1, F(this, _, 0);
  }
  connectedCallback() {
    super.connectedCallback(), b(this, d, O).call(this);
  }
  render() {
    return r`
      <a href=${this.href}>
        <umbraco-community-cleanup-tab-icon .icon=${this.tab.icon}></umbraco-community-cleanup-tab-icon>
        ${b(this, d, H).call(this)}
        <strong>${this.label}</strong>
        ${b(this, d, Q).call(this)}
        ${b(this, d, X).call(this)}
        ${b(this, d, Z).call(this)}
      </a>
    `;
  }
};
_ = /* @__PURE__ */ new WeakMap();
d = /* @__PURE__ */ new WeakSet();
O = async function() {
  Se(this, _)._++;
  const e = S(this, _);
  this._total = void 0, this._loadFailed = !1;
  const { data: t } = await B(this, this.tab.loadTotal(), { disableNotifications: !0 });
  e === S(this, _) && (this._total = t, this._loadFailed = !t);
};
Y = function(e) {
  this._status = e.detail.status, e.detail.hasFinished && b(this, d, O).call(this);
};
H = function() {
  if (this._status !== void 0 && !this._status.lastAnalysisFinished || this._loadFailed)
    return r`<span class="number none" aria-hidden="true">–</span>`;
  const t = this.tab.loadAnalysis !== void 0 && !this._status;
  return !this._total || t ? r`<span class="number" aria-hidden="true"><span class="placeholder"></span></span>` : r`<span class="number">${this.localize.number(this._total.total)}</span>`;
};
Q = function() {
  if (this._loadFailed)
    return r`<span>${this.localize.term("umbracoCommunityCleanup_overviewNumberFailed")}</span>`;
  if (!this._total?.totalFileSize)
    return m;
  const e = be(this._total.totalFileSize, { culture: this.localize.lang() });
  return r`<span>${this.localize.term("umbracoCommunityCleanup_overviewCanBeFreed", e)}</span>`;
};
X = function() {
  return r`
      <umbraco-community-cleanup-change
        short
        .count=${this._total?.total}
        .previous=${this._status?.history?.previous}
        .unitTerm=${this.tab.changeUnitTerm ?? ""}></umbraco-community-cleanup-change>
    `;
};
Z = function() {
  return this._loadFailed && this.tab.loadAnalysis === void 0 ? m : r`
      <umbraco-community-cleanup-analysis-status
        display="line"
        .load=${this.tab.loadAnalysis}
        @analysis-change=${b(this, d, Y)}></umbraco-community-cleanup-analysis-status>
    `;
};
v.styles = [
  P`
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
y([
  x({ attribute: !1 })
], v.prototype, "tab", 2);
y([
  x()
], v.prototype, "label", 2);
y([
  x()
], v.prototype, "href", 2);
y([
  C()
], v.prototype, "_total", 2);
y([
  C()
], v.prototype, "_loadFailed", 2);
y([
  C()
], v.prototype, "_status", 2);
v = y([
  k("umbraco-community-cleanup-overview-card")
], v);
var Pe = Object.defineProperty, ke = Object.getOwnPropertyDescriptor, j = (e) => {
  throw TypeError(e);
}, T = (e, t, a, i) => {
  for (var o = i > 1 ? void 0 : i ? ke(t, a) : t, c = e.length - 1, p; c >= 0; c--)
    (p = e[c]) && (o = (i ? p(t, a, o) : p(o)) || o);
  return i && o && Pe(t, a, o), o;
}, Ee = (e, t, a) => t.has(e) || j("Cannot " + a), Ue = (e, t, a) => t.has(e) ? j("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), s = (e, t, a) => (Ee(e, t, "access private method"), a), n, ee, te, $, f, ae, ie, re, oe, ne, se, ue;
const Ne = [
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
let h = class extends E {
  constructor() {
    super(), Ue(this, n), this._menuItems = [], this._openBoxes = ["umbracoCommunityCleanup_section"], this._settingsFailed = !1, new me(
      this,
      ce,
      "menuItem",
      (e) => e.meta.menus.includes(de) && I[e.meta.entityType ?? ""] !== void 0,
      (e) => this._menuItems = e.map((t) => t.manifest)
    );
  }
  connectedCallback() {
    super.connectedCallback(), s(this, n, ee).call(this);
  }
  render() {
    return r`
      <div class="layout">
        ${s(this, n, re).call(this)} ${s(this, n, $).call(this, "umbracoCommunityCleanup_section", s(this, n, oe).call(this))}
        ${s(this, n, $).call(this, "umbracoCommunityCleanup_overviewTabs", s(this, n, ne).call(this))}
        ${s(this, n, $).call(this, "umbracoCommunityCleanup_overviewSettings", s(this, n, se).call(this), s(this, n, ue).call(this))}
      </div>
      <a class="report" href=${ve} target="_blank" rel="noopener noreferrer">
        ${this.localize.term("umbracoCommunityCleanup_overviewReport")}
      </a>
    `;
  }
};
n = /* @__PURE__ */ new WeakSet();
ee = async function() {
  const { data: e } = await B(this, pe(), { disableNotifications: !0 });
  this._settings = e, this._settingsFailed = !e;
};
te = function(e, t) {
  const a = e.target, i = this._openBoxes.filter((o) => o !== t);
  this._openBoxes = a.open ? [...i, t] : i;
};
$ = function(e, t, a = m) {
  const i = this._openBoxes.includes(e);
  return r`
      <details ?open=${i} @toggle=${(o) => s(this, n, te).call(this, o, e)}>
        <summary>
          <uui-symbol-expand ?open=${i}></uui-symbol-expand>
          <h5>${this.localize.term(e)}</h5>
          ${a}
        </summary>
        <div class="content">${t}</div>
      </details>
    `;
};
f = function(e) {
  return e.map((t) => r`<p>${this.localize.term(t)}</p>`);
};
ae = function(e) {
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
            <dd>${s(this, n, f).call(this, e.listsTerms)}</dd>
          </div>
          <div>
            <dt>${this.localize.term("umbracoCommunityCleanup_overviewButton", a)}</dt>
            <dd>${s(this, n, f).call(this, e.buttonTerms)}</dd>
          </div>
          <div class="careful">
            <dt>${this.localize.term("umbracoCommunityCleanup_overviewCareful")}</dt>
            <dd>${s(this, n, f).call(this, e.carefulTerms)}</dd>
          </div>
        </dl>
      </section>
    `;
};
ie = function(e) {
  const { label: t, entityType: a } = e.meta, i = I[a ?? ""];
  return r`
      <umbraco-community-cleanup-overview-card
        .tab=${i}
        .label=${this.localize.string(t)}
        .href=${`section/${he}/workspace/${a}`}></umbraco-community-cleanup-overview-card>
    `;
};
re = function() {
  return this._menuItems.length === 0 ? m : r`
      <div class="cards">
        ${le(
    this._menuItems,
    (e) => e.alias,
    (e) => s(this, n, ie).call(this, e)
  )}
      </div>
    `;
};
oe = function() {
  return r`
      <p>${this.localize.term("umbracoCommunityCleanup_overviewIntro")}</p>
      <dl class="intro">
        <div class="careful">
          <dt>${this.localize.term("umbracoCommunityCleanup_overviewBefore")}</dt>
          <dd>
            ${s(this, n, f).call(this, ["umbracoCommunityCleanup_overviewBefore1", "umbracoCommunityCleanup_overviewBefore2"])}
          </dd>
        </div>
        <div>
          <dt>${this.localize.term("umbracoCommunityCleanup_overviewAccess")}</dt>
          <dd>${s(this, n, f).call(this, ["umbracoCommunityCleanup_overviewAccess1"])}</dd>
        </div>
      </dl>
    `;
};
ne = function() {
  return r`
      ${Ne.map((e) => s(this, n, ae).call(this, e))}
      ${s(this, n, f).call(this, ["umbracoCommunityCleanup_overviewAllTabs1", "umbracoCommunityCleanup_overviewAllTabs2"])}
    `;
};
se = function() {
  return r`
      <umbraco-community-cleanup-overview-settings
        .settings=${this._settings}
        ?failed=${this._settingsFailed}></umbraco-community-cleanup-overview-settings>
    `;
};
ue = function() {
  const e = xe(this._settings);
  if (e === 0)
    return m;
  const t = this.localize.term("umbracoCommunityCleanup_overviewMistakes", e, this.localize.number(e));
  return r`<uui-tag color="warning">${t}</uui-tag>`;
};
h.styles = [
  D,
  P`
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
T([
  C()
], h.prototype, "_menuItems", 2);
T([
  C()
], h.prototype, "_openBoxes", 2);
T([
  C()
], h.prototype, "_settings", 2);
T([
  C()
], h.prototype, "_settingsFailed", 2);
h = T([
  k("umbraco-community-cleanup-overview")
], h);
const Ke = h;
export {
  h as UmbracoCommunityCleanupOverviewElement,
  Ke as default
};
//# sourceMappingURL=cleanup-overview.element-DM5JDCQS.js.map
