import { html as p, nothing as T, css as ft, state as y, customElement as bt } from "@umbraco-cms/backoffice/external/lit";
import { UMB_EDIT_DOCUMENT_TYPE_WORKSPACE_PATH_PATTERN as vt } from "@umbraco-cms/backoffice/document-type";
import { UMB_EDIT_MEDIA_TYPE_WORKSPACE_PATH_PATTERN as gt } from "@umbraco-cms/backoffice/media-type";
import { UMB_EDIT_MEMBER_TYPE_WORKSPACE_PATH_PATTERN as Tt } from "@umbraco-cms/backoffice/member-type";
import { J as It, e as wt, p as At, c as Et, K as Nt, L as kt, M as zt, N as St } from "./tab-icon.element-BpcrKapV.js";
import { C as Mt, i as f, s as xt, c as Pt, n as Dt } from "./list-workspace-base-D3xGfBZx.js";
var Ut = Object.defineProperty, Ot = Object.getOwnPropertyDescriptor, F = (t) => {
  throw TypeError(t);
}, _ = (t, e, i, n) => {
  for (var r = n > 1 ? void 0 : n ? Ot(e, i) : e, o = t.length - 1, u; o >= 0; o--)
    (u = t[o]) && (r = (n ? u(e, i, r) : u(r)) || r);
  return n && r && Ut(e, i, r), r;
}, H = (t, e, i) => e.has(t) || F("Cannot " + i), l = (t, e, i) => (H(t, e, "read from private field"), i ? i.call(t) : e.get(t)), g = (t, e, i) => e.has(t) ? F("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, i), a = (t, e, i) => (H(t, e, "access private method"), i), s, I, M, x, P, D, W, C, L, B, U, K, Y, q, G, Q, j, J, X, Z, d, b, tt, et, it, st, ot, nt, w, O, at, rt;
const A = "Name", lt = "Type", ut = "Kind", pt = "TabGroup", ct = "DataType", V = "Items", $ = "LastValue", Vt = [V, $], $t = ["Document", "Element", "Media", "Member"], Rt = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i, Ft = "var(--name-min-width)", mt = "var(--type-width)", ht = "var(--kind-width)", dt = "var(--tab-group-width)", _t = "var(--data-type-width)", yt = "var(--items-width)", Ct = "var(--date-width)", Ht = "icon-document", Wt = 50, E = "kind", N = "type", k = "editor", z = "hasValues", S = "customEditor", R = "show", v = "true", c = "false";
let m = class extends Mt {
  constructor() {
    super(), g(this, s), this.section = "settings", this._kind = "", this._typeId = "", this._editorAlias = "", this._hasValues = c, this._hideCustomEditor = !0, g(this, x, () => Et()), g(this, P, () => Nt()), g(this, D, () => kt()), this._orderBy = A;
  }
  async loadFilterOptions() {
    const t = await this.requestFilterOptions(It({ query: l(this, s, M) }));
    t && (this._options = t, this.onFilterOptionsLoaded());
  }
  reconcileFilters() {
    const t = (this._options?.kinds ?? []).map((h) => h.kind), e = (this._options?.types ?? []).map((h) => h.id), i = (this._options?.editors ?? []).map((h) => h.alias), n = this.keepOption(this._kind, t), r = this.keepOption(this._typeId, e), o = this.keepOption(this._editorAlias, i), u = n !== this._kind || r !== this._typeId || o !== this._editorAlias;
    return this._kind = n, this._typeId = r, this._editorAlias = o, u;
  }
  fetchPage(t, e) {
    const i = {
      ...l(this, s, M),
      skip: t,
      take: e,
      orderBy: this._orderBy,
      orderDescending: this._orderDescending
    };
    return this.request(wt({ query: i }));
  }
  itemName(t) {
    return `${f(t.typeName)}: ${f(t.name)} (${t.alias})`;
  }
  buildRow(t) {
    return {
      id: t.id,
      icon: t.typeIcon || Ht,
      data: [
        { columnAlias: A, value: a(this, s, et).call(this, t) },
        { columnAlias: V, value: a(this, s, d).call(this, yt, a(this, s, nt).call(this, t)) },
        {
          columnAlias: $,
          value: a(this, s, d).call(this, Ct, t.lastValueDate ? a(this, s, O).call(this, t.lastValueDate) : "")
        },
        { columnAlias: lt, value: a(this, s, d).call(this, mt, a(this, s, it).call(this, t)) },
        { columnAlias: ut, value: a(this, s, d).call(this, ht, a(this, s, w).call(this, t.kind)) },
        {
          columnAlias: pt,
          value: a(this, s, d).call(this, dt, this.renderName(a(this, s, st).call(this, t)))
        },
        { columnAlias: ct, value: a(this, s, d).call(this, _t, a(this, s, ot).call(this, t)) }
      ]
    };
  }
  hasFilters() {
    return this._kind !== "" || this._typeId !== "" || this._editorAlias !== "" || this._hasValues !== c || !this._hideCustomEditor;
  }
  hasNarrowingFilters() {
    return this._kind !== "" || this._typeId !== "" || this._editorAlias !== "" || this._hasValues === v;
  }
  writeFilterState(t) {
    this._kind && t.set(E, this._kind), this._typeId && t.set(N, this._typeId), this._editorAlias && t.set(k, this._editorAlias), this._hasValues !== c && t.set(z, this._hasValues), this._hideCustomEditor || t.set(S, R);
  }
  readFilterState(t) {
    const e = t.get(E) ?? "";
    this._kind = $t.includes(e) ? e : "";
    const i = t.get(N) ?? "";
    this._typeId = Rt.test(i) ? i.toLowerCase() : "", this._editorAlias = t.get(k) ?? "", this._hideCustomEditor = t.get(S) !== R;
    const n = t.get(z);
    a(this, s, C).call(this, n === v || n === "" ? n : c);
  }
  resetFilters() {
    this._kind = "", this._typeId = "", this._editorAlias = "", this._hideCustomEditor = !0, a(this, s, C).call(this, c);
  }
  get filters() {
    return [
      {
        type: "select",
        key: E,
        label: this.localize.term("umbracoCommunityCleanup_propertiesFilterKind"),
        value: this._kind,
        options: this.buildOptions(
          this._options?.kinds,
          (t) => t.kind,
          (t) => a(this, s, w).call(this, t.kind),
          void 0,
          (t) => t.count
        ),
        onChange: (t) => this._kind = t
      },
      {
        type: "select",
        key: N,
        label: this.localize.term("umbracoCommunityCleanup_filterType"),
        value: this._typeId,
        options: this.buildOptions(
          this._options?.types,
          (t) => t.id,
          (t) => t.name,
          (t) => t.alias,
          (t) => t.count
        ),
        onChange: (t) => this._typeId = t
      },
      {
        type: "select",
        key: k,
        label: this.localize.term("umbracoCommunityCleanup_propertiesFilterEditor"),
        value: this._editorAlias,
        options: this.buildOptions(
          this._options?.editors,
          (t) => t.alias,
          (t) => t.alias,
          void 0,
          (t) => t.count
        ),
        onChange: (t) => this._editorAlias = t
      },
      {
        type: "select",
        key: z,
        label: this.localize.term("umbracoCommunityCleanup_propertiesFilterHasSavedValues"),
        value: this._hasValues,
        options: l(this, s, at),
        onChange: (t) => a(this, s, C).call(this, t)
      },
      {
        type: "toggle",
        key: S,
        label: this.localize.term("umbracoCommunityCleanup_propertiesHideCustomEditor"),
        value: this._hideCustomEditor,
        onChange: (t) => this._hideCustomEditor = t
      }
    ];
  }
  render() {
    return this.renderLayout({
      icon: At,
      headline: this.localize.term("umbracoCommunityCleanup_unusedProperties"),
      description: this.localize.term("umbracoCommunityCleanup_propertiesDescription"),
      unitText: (t) => this.localize.term("umbracoCommunityCleanup_propertiesUnit", t),
      analysis: {
        load: l(this, x),
        start: l(this, P),
        loadHistory: l(this, D),
        changeUnitTerm: "umbracoCommunityCleanup_propertiesUnit",
        firstRunText: this.localize.term("umbracoCommunityCleanup_propertiesFirstRun")
      },
      notices: a(this, s, rt).call(this),
      actions: p`
        <uui-button
          look="primary"
          color="danger"
          label=${this.localize.term("umbracoCommunityCleanup_propertiesRemoveConfirm")}
          ?disabled=${this._selection.length === 0 || this._busy}
          .state=${this._busy ? "waiting" : void 0}
          @click=${a(this, s, L)}></uui-button>
      `,
      columns: l(this, s, Z),
      emptyText: this.localize.term("umbracoCommunityCleanup_propertiesEmpty"),
      emptyFilteredText: this.localize.term("umbracoCommunityCleanup_propertiesEmptyFiltered"),
      hiddenItems: l(this, s, W)
    });
  }
};
s = /* @__PURE__ */ new WeakSet();
I = function() {
  return this._analysisStatus;
};
M = function() {
  return {
    kind: this._kind ? this._kind : void 0,
    typeId: this._typeId || void 0,
    editorAlias: this._editorAlias || void 0,
    hasValues: this._hasValues ? this._hasValues === v : void 0,
    hideCustomEditor: this._hideCustomEditor
  };
};
x = /* @__PURE__ */ new WeakMap();
P = /* @__PURE__ */ new WeakMap();
D = /* @__PURE__ */ new WeakMap();
W = function() {
  const t = [];
  return this._hasValues === c && t.push(this.localize.term("umbracoCommunityCleanup_propertiesHiddenWithValues")), this._hideCustomEditor && t.push(this.localize.term("umbracoCommunityCleanup_propertiesHiddenCustomEditor")), {
    names: t,
    showLabel: this.localize.term("umbracoCommunityCleanup_propertiesShowHidden"),
    show: () => {
      this._hideCustomEditor = !1, a(this, s, C).call(this, "");
    }
  };
};
C = function(t) {
  this._hasValues = t, t === c && Vt.includes(this._orderBy) && (this._orderBy = A, this._orderDescending = !1);
};
L = function() {
  return this.runAction(async () => {
    const t = [...this._selection], { data: e } = await this.request(zt({ body: { ids: t } }));
    if (!e) {
      this.notifyCheckFailed();
      return;
    }
    const i = e.items.filter((o) => !o.isInUse && !o.isSkipped && !o.isForbidden).sort((o, u) => a(this, s, B).call(this, o, u)), n = a(this, s, G).call(this, t, e);
    await this.confirmItems({
      verb: "remove",
      headline: this.localize.term("umbracoCommunityCleanup_propertiesRemoveHeadline"),
      text: i.length > 0 ? this.countTerm("umbracoCommunityCleanup_propertiesRemoveText", i.length) : this.localize.term("umbracoCommunityCleanup_propertiesNoneRemovable"),
      warnings: a(this, s, K).call(this, i),
      willProcess: a(this, s, Y).call(this, i, e),
      willNotProcess: n,
      confirmLabel: this.localize.term("umbracoCommunityCleanup_propertiesRemoveConfirm")
    }) && await this.processItems({
      verb: "remove",
      parts: a(this, s, Q).call(this, i),
      skipped: n,
      send: (o) => St({ body: { ids: o } }),
      readResult: (o) => ({
        id: o.id,
        name: this.nameOf(o.id, a(this, s, j).call(this, o)),
        reason: o.status === "Removed" ? void 0 : a(this, s, J).call(this, o)
      }),
      doneHeadline: this.localize.term("umbracoCommunityCleanup_removedHeadline"),
      doneMessage: (o) => this.countTerm("umbracoCommunityCleanup_propertiesRemovedMessage", o),
      failedHeadline: (o) => this.countTerm("umbracoCommunityCleanup_propertiesNotRemovedHeadline", o)
    });
  });
};
B = function(t, e) {
  const i = t.typeName.localeCompare(e.typeName);
  return i !== 0 ? i : t.name.localeCompare(e.name);
};
U = function() {
  const t = [];
  return l(this, s, I)?.hasModels && t.push({ level: "warning", text: this.localize.term("umbracoCommunityCleanup_propertiesModelsNotice") }), l(this, s, I)?.isDeliveryApiEnabled && t.push({ level: "warning", text: this.localize.term("umbracoCommunityCleanup_propertiesDeliveryApiNotice") }), t;
};
K = function(t) {
  const e = l(this, s, U), i = t.filter((r) => r.hasValues).length;
  i > 0 && e.push({
    level: "danger",
    text: this.countTerm("umbracoCommunityCleanup_propertiesWithValuesWarning", i)
  });
  const n = t.filter((r) => r.hasCustomEditor).length;
  return n > 0 && e.push({
    level: "warning",
    text: this.countTerm("umbracoCommunityCleanup_propertiesCustomEditorWarning", n)
  }), e;
};
Y = function(t, e) {
  const i = /* @__PURE__ */ new Map();
  for (const o of e.types)
    i.set(o.id, o.items);
  const n = /* @__PURE__ */ new Set(), r = [];
  for (const o of t) {
    const u = a(this, s, q).call(this, o, e.changedSince), h = i.get(o.typeId) ?? 0;
    !n.has(o.typeId) && h > 0 && u.unshift({
      level: "info",
      text: this.localize.term(
        "umbracoCommunityCleanup_propertiesReindexNote",
        h,
        this.localize.number(h),
        f(o.typeName)
      )
    }), n.add(o.typeId), r.push({ id: o.id, name: this.itemName(o), notes: u });
  }
  return r;
};
q = function(t, e) {
  const i = [];
  if (t.directItems > 0 && i.push({ level: "danger", text: this.countTerm("umbracoCommunityCleanup_propertiesValuesDirect", t.directItems) }), t.analysisBlockItems > 0 && i.push({
    level: "danger",
    text: this.countTerm("umbracoCommunityCleanup_propertiesValuesInBlocks", t.analysisBlockItems)
  }), t.changedBlockItems > 0 && e && i.push({
    level: "danger",
    text: this.localize.term(
      "umbracoCommunityCleanup_propertiesValuesInBlocksSince",
      t.changedBlockItems,
      this.localize.number(t.changedBlockItems),
      a(this, s, O).call(this, e)
    )
  }), t.hasCustomEditor && i.push({ level: "warning", text: this.localize.term("umbracoCommunityCleanup_propertiesCustomEditorNote") }), t.totalComposingTypes > 0) {
    const n = t.composingTypes.map((u) => f(u)).join(", "), r = t.totalComposingTypes - t.composingTypes.length, o = r > 0 ? ` ${this.localize.term("umbracoCommunityCleanup_propertiesMoreTypes", this.localize.number(r))}` : "";
    i.push({
      level: "info",
      text: `${this.localize.term("umbracoCommunityCleanup_propertiesComposingTypesNote")} ${n}${o}`
    });
  }
  return i;
};
G = function(t, e) {
  const i = /* @__PURE__ */ new Map();
  for (const r of e.items)
    i.set(r.id, r);
  const n = [];
  for (const r of t) {
    const o = i.get(r);
    o ? o.isInUse ? n.push({
      id: r,
      name: this.itemName(o),
      reason: this.localize.term("umbracoCommunityCleanup_propertiesStatusInUse")
    }) : o.isSkipped ? n.push({
      id: r,
      name: this.itemName(o),
      reason: this.localize.term("umbracoCommunityCleanup_propertiesStatusSkipped")
    }) : o.isForbidden && n.push({
      id: r,
      name: this.itemName(o),
      reason: this.localize.term("umbracoCommunityCleanup_statusForbidden")
    }) : n.push({
      id: r,
      name: this.nameOf(r),
      reason: this.localize.term("umbracoCommunityCleanup_statusNotFound")
    });
  }
  return n;
};
Q = function(t) {
  const e = /* @__PURE__ */ new Map();
  for (const n of t) {
    const r = e.get(n.typeId) ?? [];
    r.push(n.id), e.set(n.typeId, r);
  }
  const i = [];
  for (const n of e.values())
    i.push(...xt(n, Wt));
  return i;
};
j = function(t) {
  if (!(!t.alias || !t.typeName))
    return `${f(t.typeName)}: ${t.alias}`;
};
J = function(t) {
  switch (t.status) {
    case "NotFound":
      return this.localize.term("umbracoCommunityCleanup_statusNotFound");
    case "InUse":
      return this.localize.term("umbracoCommunityCleanup_propertiesStatusInUse");
    case "Skipped":
      return this.localize.term("umbracoCommunityCleanup_propertiesStatusSkipped");
    case "Forbidden":
      return this.localize.term("umbracoCommunityCleanup_statusForbidden");
    default:
      return this.failedText(t.message);
  }
};
X = function() {
  return this._hasValues === c ? [] : [
    {
      name: this.localize.term("umbracoCommunityCleanup_propertiesColumnSavedValues"),
      alias: V,
      allowSorting: !0,
      width: yt
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_propertiesColumnLastValue"),
      alias: $,
      allowSorting: !0,
      width: Ct
    }
  ];
};
Z = function() {
  return [
    { name: this.localize.term("umbracoCommunityCleanup_columnName"), alias: A, allowSorting: !0 },
    ...l(this, s, X),
    {
      name: this.localize.term("umbracoCommunityCleanup_columnType"),
      alias: lt,
      allowSorting: !0,
      width: mt
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_propertiesColumnKind"),
      alias: ut,
      allowSorting: !0,
      width: ht
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_propertiesColumnTabGroup"),
      alias: pt,
      allowSorting: !0,
      width: dt
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_propertiesColumnDataType"),
      alias: ct,
      allowSorting: !0,
      width: _t
    }
  ];
};
d = function(t, e) {
  return p`<div style="min-width: ${t}; max-width: ${t}; overflow-wrap: anywhere;">${e}</div>`;
};
b = function(t) {
  return p`<div style="color: var(--uui-color-text-alt); font-size: var(--uui-type-small-size);">${t}</div>`;
};
tt = function(t) {
  switch (t.kind) {
    case "Media":
      return gt.generateAbsolute({ unique: t.typeId });
    case "Member":
      return Tt.generateAbsolute({ unique: t.typeId });
    default:
      return vt.generateAbsolute({ unique: t.typeId });
  }
};
et = function(t) {
  return p`
      <div style="min-width: ${Ft}; overflow-wrap: anywhere;">
        ${this.renderName(t.name, a(this, s, tt).call(this, t))} ${a(this, s, b).call(this, t.alias)}
        ${t.hasCustomEditor ? p`<div style="display: flex; margin-top: var(--uui-size-space-1);">
              <uui-tag look="primary" color="warning">
                ${this.localize.term("umbracoCommunityCleanup_propertiesCustomEditor")}
              </uui-tag>
            </div>` : T}
        ${this.renderReason(t.id)}
      </div>
    `;
};
it = function(t) {
  return p`
      <div>${this.renderName(t.typeName)}</div>
      ${a(this, s, b).call(this, t.typeAlias)}
      ${t.composingTypes > 0 ? a(this, s, b).call(this, this.countTerm("umbracoCommunityCleanup_propertiesCompositionOf", t.composingTypes)) : T}
    `;
};
st = function(t) {
  const e = [];
  return t.tabName && e.push(t.tabName), t.groupName && e.push(t.groupName), e.join(" / ");
};
ot = function(t) {
  return p`
      <div>${this.renderName(t.dataTypeName)}</div>
      ${a(this, s, b).call(this, t.editorAlias)}
    `;
};
nt = function(t) {
  return t.hasValues ? p`
      ${t.directItems > 0 ? p`<div>${this.countTerm("umbracoCommunityCleanup_propertiesItems", t.directItems)}</div>` : T}
      ${t.blockItems > 0 ? p`<div>${this.countTerm("umbracoCommunityCleanup_propertiesItemsInBlocks", t.blockItems)}</div>` : T}
    ` : p`<span style="opacity: 0.75;">${this.localize.term("umbracoCommunityCleanup_propertiesNoSavedValues")}</span>`;
};
w = function(t) {
  return this.localize.term(`umbracoCommunityCleanup_propertiesKind${t}`);
};
O = function(t) {
  return this.localize.date(t, { dateStyle: "medium", timeStyle: "short" });
};
at = function() {
  const t = new Map(this._options?.hasValues.map((i) => [String(i.hasValues), i.count]));
  return [
    { name: this.localize.term("umbracoCommunityCleanup_filterYes"), value: v, count: t.get(v) },
    { name: this.localize.term("umbracoCommunityCleanup_filterNo"), value: c, count: t.get(c) }
  ].sort((i, n) => (n.count ?? 0) - (i.count ?? 0));
};
rt = function() {
  const t = [], e = l(this, s, I)?.forbiddenKinds ?? [];
  if (e.length > 0) {
    const i = e.map((n) => a(this, s, w).call(this, n)).join(", ");
    t.push({ level: "warning", text: this.localize.term("umbracoCommunityCleanup_propertiesForbiddenNotice", i) });
  }
  return t.push(...l(this, s, U)), p`${t.map((i) => this.renderNotice(i))}`;
};
m.styles = [
  Pt,
  ft`
      .table-scroll umbraco-community-cleanup-table {
        --name-min-width: 200px;
        --type-width: 180px;
        --kind-width: 100px;
        --tab-group-width: 160px;
        --data-type-width: 200px;
        --items-width: 130px;
        --date-width: 160px;
      }

      @container ${Dt} {
        .table-scroll umbraco-community-cleanup-table {
          --name-min-width: 180px;
          --type-width: 155px;
          --kind-width: 80px;
          --tab-group-width: 125px;
          --data-type-width: 180px;
          --items-width: 115px;
          --date-width: 128px;
        }
      }
    `
];
_([
  y()
], m.prototype, "_options", 2);
_([
  y()
], m.prototype, "_kind", 2);
_([
  y()
], m.prototype, "_typeId", 2);
_([
  y()
], m.prototype, "_editorAlias", 2);
_([
  y()
], m.prototype, "_hasValues", 2);
_([
  y()
], m.prototype, "_hideCustomEditor", 2);
m = _([
  bt("umbraco-community-cleanup-unused-properties-workspace")
], m);
const Qt = m;
export {
  m as UnusedPropertiesWorkspaceElement,
  Qt as default
};
//# sourceMappingURL=unused-properties-workspace.element-Cpobj6SP.js.map
