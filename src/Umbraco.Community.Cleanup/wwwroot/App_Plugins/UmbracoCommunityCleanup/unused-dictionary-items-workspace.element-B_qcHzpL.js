import { html as d, state as u, customElement as V } from "@umbraco-cms/backoffice/external/lit";
import { UMB_EDIT_DICTIONARY_WORKSPACE_PATH_PATTERN as R } from "@umbraco-cms/backoffice/dictionary";
import { blobDownload as H } from "@umbraco-cms/backoffice/utils";
import { f as W, a as Y, H as K, I as q } from "./tab-icon.element-BpcrKapV.js";
import { C as X, c as G, s as v } from "./list-workspace-base-eNeg8_rF.js";
var Q = Object.defineProperty, Z = Object.getOwnPropertyDescriptor, E = (e) => {
  throw TypeError(e);
}, c = (e, t, i, a) => {
  for (var o = a > 1 ? void 0 : a ? Z(t, i) : t, r = e.length - 1, _; r >= 0; r--)
    (_ = e[r]) && (o = (a ? _(t, i, o) : _(o)) || o);
  return a && o && Q(t, i, o), o;
}, $ = (e, t, i) => t.has(e) || E("Cannot " + i), y = (e, t, i) => ($(e, t, "read from private field"), i ? i.call(e) : t.get(e)), J = (e, t, i) => t.has(e) ? E("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, i), n = (e, t, i) => ($(e, t, "access private method"), i), s, w, D, T, k, A, B, N, S, g, z, b, x;
const I = "Key", M = "Value", O = "Parent", F = "ItemsBelow", m = `${M}:`, j = 180, ee = 110, te = 45, ie = 12, P = 100, se = "icon-book-alt", L = 500, oe = "application/zip", h = "true", U = "false", p = "key", C = "hasItemsBelow", f = "hasValue";
let l = class extends X {
  constructor() {
    super(), J(this, s), this.section = "translation", this._languages = [], this._key = "", this._hasItemsBelow = "", this._hasValue = "", this._orderBy = I;
  }
  async fetchPage(e, t) {
    const i = this._orderBy.startsWith(m), a = i ? M : this._orderBy, o = i ? this._orderBy.substring(m.length) : void 0, r = {
      skip: e,
      take: t,
      key: this._key.trim() || void 0,
      hasItemsBelow: this._hasItemsBelow ? this._hasItemsBelow === h : void 0,
      hasValue: this._hasValue ? this._hasValue === h : void 0,
      orderBy: a,
      orderLanguage: o,
      orderDescending: this._orderDescending
    };
    return this.request(W({ query: r }));
  }
  itemName(e) {
    return e.key;
  }
  hasFilters() {
    return this._key !== "" || this._hasItemsBelow !== "" || this._hasValue !== "";
  }
  writeFilterState(e) {
    const t = this._key.trim();
    t && e.set(p, t), this._hasItemsBelow && e.set(C, this._hasItemsBelow), this._hasValue && e.set(f, this._hasValue);
  }
  readFilterState(e) {
    this._key = e.get(p) ?? "", this._hasItemsBelow = n(this, s, w).call(this, e.get(C)), this._hasValue = n(this, s, w).call(this, e.get(f));
  }
  itemsLoaded(e) {
    this._languages = e.languages;
  }
  resetFilters() {
    this._key = "", this._hasItemsBelow = "", this._hasValue = "";
  }
  buildRow(e) {
    const t = e.values.map((i) => ({
      columnAlias: `${m}${i.isoCode}`,
      value: n(this, s, g).call(this, i.value)
    }));
    return {
      id: e.id,
      icon: se,
      data: [
        { columnAlias: I, value: n(this, s, z).call(this, e) },
        ...t,
        { columnAlias: O, value: n(this, s, g).call(this, e.parentKey ?? "") },
        {
          columnAlias: F,
          value: n(this, s, S).call(this, P, this.localize.number(e.itemsBelow))
        }
      ]
    };
  }
  get filters() {
    return [
      {
        type: "text",
        key: p,
        label: this.localize.term("umbracoCommunityCleanup_dictionaryFilterKey"),
        value: this._key,
        onChange: (e) => this._key = e
      },
      {
        type: "select",
        key: C,
        label: this.localize.term("umbracoCommunityCleanup_dictionaryFilterHasItemsBelow"),
        value: this._hasItemsBelow,
        options: y(this, s, b),
        onChange: (e) => this._hasItemsBelow = e
      },
      {
        type: "select",
        key: f,
        label: this.localize.term("umbracoCommunityCleanup_dictionaryFilterHasValue"),
        value: this._hasValue,
        options: y(this, s, b),
        onChange: (e) => this._hasValue = e
      }
    ];
  }
  render() {
    return this.renderLayout({
      icon: Y,
      headline: this.localize.term("umbracoCommunityCleanup_unusedDictionaryItems"),
      description: this.localize.term("umbracoCommunityCleanup_dictionaryDescription"),
      unitText: (e) => this.localize.term("umbracoCommunityCleanup_dictionaryUnit", e),
      actions: n(this, s, x).call(this),
      columns: y(this, s, N),
      emptyText: this.localize.term("umbracoCommunityCleanup_dictionaryEmpty"),
      emptyFilteredText: this.localize.term("umbracoCommunityCleanup_dictionaryEmptyFiltered")
    });
  }
};
s = /* @__PURE__ */ new WeakSet();
w = function(e) {
  return e === h || e === U ? e : "";
};
D = function() {
  this.runAction(async () => {
    this._action = "download";
    const e = [...this._selection], t = [];
    for (const a of v(e, L)) {
      const { data: o } = await this.request(K({ body: { ids: a } }));
      if (!o) {
        this.notificationContext?.peek("danger", {
          data: {
            headline: this.localize.term("umbracoCommunityCleanup_dictionaryDownloadFailedHeadline"),
            message: this.localize.term("umbracoCommunityCleanup_dictionaryDownloadFailedMessage")
          }
        });
        return;
      }
      t.push(o);
    }
    const i = n(this, s, B).call(this);
    t.forEach((a, o) => {
      const r = t.length > 1 ? `-${o + 1}` : "";
      H(a, `${i}${r}.zip`, oe);
    });
  });
};
T = function() {
  this.runAction(async () => {
    this._action = "delete";
    const e = [...this._selection];
    await this.confirmItems({
      verb: "delete",
      headline: this.localize.term("umbracoCommunityCleanup_dictionaryDeleteHeadline"),
      text: this.countTerm("umbracoCommunityCleanup_dictionaryDeleteText", e.length),
      warnings: [{ level: "info", text: this.localize.term("umbracoCommunityCleanup_dictionaryRestoreText") }],
      willProcess: e.map((i) => n(this, s, k).call(this, i)),
      willNotProcess: [],
      confirmLabel: this.localize.term("umbracoCommunityCleanup_deleteConfirm")
    }) && await this.processItems({
      verb: "delete",
      parts: v(e, L),
      send: (i) => q({ body: { ids: i } }),
      readResult: (i) => ({
        id: i.id,
        name: this.nameOf(i.id, i.key),
        reason: i.status === "Deleted" ? void 0 : n(this, s, A).call(this, i)
      }),
      doneHeadline: this.localize.term("umbracoCommunityCleanup_deletedHeadline"),
      doneMessage: (i) => this.countTerm("umbracoCommunityCleanup_dictionaryDeletedMessage", i),
      failedHeadline: (i) => this.countTerm("umbracoCommunityCleanup_dictionaryNotDeletedHeadline", i)
    });
  });
};
k = function(e) {
  const t = this.selectedItems.get(e), i = [];
  return t && t.itemsBelow > 0 && i.push({
    level: "warning",
    text: this.countTerm("umbracoCommunityCleanup_dictionaryItemsBelowNote", t.itemsBelow)
  }), {
    id: e,
    name: this.nameOf(e),
    notes: i
  };
};
A = function(e) {
  switch (e.status) {
    case "NotFound":
      return this.localize.term("umbracoCommunityCleanup_statusNotFound");
    case "InUse":
      return this.localize.term("umbracoCommunityCleanup_dictionaryStatusInUse");
    default:
      return this.failedText(e.message);
  }
};
B = function() {
  const e = /* @__PURE__ */ new Date(), t = (o) => String(o).padStart(2, "0"), i = `${e.getFullYear()}${t(e.getMonth() + 1)}${t(e.getDate())}`, a = `${t(e.getHours())}${t(e.getMinutes())}${t(e.getSeconds())}`;
  return `dictionary-items-${i}-${a}`;
};
N = function() {
  const e = this._languages.map((t) => ({
    name: t.name,
    alias: `${m}${t.isoCode}`,
    allowSorting: !0,
    width: `${te / this._languages.length}%`
  }));
  return [
    {
      name: this.localize.term("umbracoCommunityCleanup_dictionaryColumnKey"),
      alias: I,
      allowSorting: !0
    },
    ...e,
    {
      name: this.localize.term("umbracoCommunityCleanup_dictionaryColumnParent"),
      alias: O,
      allowSorting: !0,
      width: `${ie}%`
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_dictionaryColumnItemsBelow"),
      alias: F,
      allowSorting: !0,
      width: `${P}px`,
      align: "right"
    }
  ];
};
S = function(e, t) {
  return d`<div style="min-width: ${e}px;">${t}</div>`;
};
g = function(e) {
  return d`<div
      dir="auto"
      style="min-width: ${ee}px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;"
      title=${e}
      >${e}</div
    >`;
};
z = function(e) {
  const t = R.generateAbsolute({ unique: e.id });
  return d`<div style="min-width: ${j}px; overflow-wrap: anywhere;">
      ${this.renderName(e.key, t)} ${this.renderReason(e.id)}
    </div>`;
};
b = function() {
  return [
    { name: this.localize.term("umbracoCommunityCleanup_filterYes"), value: h },
    { name: this.localize.term("umbracoCommunityCleanup_filterNo"), value: U }
  ];
};
x = function() {
  const e = this._selection.length, t = this._busy && this._action === "download", i = this._busy && this._action === "delete" && this._progress !== void 0;
  return d`
      <uui-button
        look="secondary"
        label=${this.localize.term("umbracoCommunityCleanup_dictionaryDownload")}
        ?disabled=${e === 0 || this._busy}
        .state=${t ? "waiting" : void 0}
        @click=${() => n(this, s, D).call(this)}></uui-button>
      <uui-button
        look="primary"
        color="danger"
        label=${this.localize.term("umbracoCommunityCleanup_deleteConfirm")}
        ?disabled=${e === 0 || this._busy}
        .state=${i ? "waiting" : void 0}
        @click=${() => n(this, s, T).call(this)}></uui-button>
    `;
};
l.styles = G;
c([
  u()
], l.prototype, "_languages", 2);
c([
  u()
], l.prototype, "_key", 2);
c([
  u()
], l.prototype, "_hasItemsBelow", 2);
c([
  u()
], l.prototype, "_hasValue", 2);
c([
  u()
], l.prototype, "_action", 2);
l = c([
  V("umbraco-community-cleanup-unused-dictionary-items-workspace")
], l);
const ue = l;
export {
  l as UnusedDictionaryItemsWorkspaceElement,
  ue as default
};
//# sourceMappingURL=unused-dictionary-items-workspace.element-B_qcHzpL.js.map
