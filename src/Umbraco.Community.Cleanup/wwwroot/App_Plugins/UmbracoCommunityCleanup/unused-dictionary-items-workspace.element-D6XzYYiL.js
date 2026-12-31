import { html as d, state as u, customElement as V } from "@umbraco-cms/backoffice/external/lit";
import { UMB_EDIT_DICTIONARY_WORKSPACE_PATH_PATTERN as R } from "@umbraco-cms/backoffice/dictionary";
import { blobDownload as H } from "@umbraco-cms/backoffice/utils";
import { h as W, a as Y, I as K, J as q } from "./tab-icon.element-DZBBi-Wr.js";
import { C as X, c as G, s as v } from "./list-workspace-base-DBgKMsPb.js";
var J = Object.defineProperty, Q = Object.getOwnPropertyDescriptor, E = (e) => {
  throw TypeError(e);
}, c = (e, t, i, n) => {
  for (var o = n > 1 ? void 0 : n ? Q(t, i) : t, r = e.length - 1, _; r >= 0; r--)
    (_ = e[r]) && (o = (n ? _(t, i, o) : _(o)) || o);
  return n && o && J(t, i, o), o;
}, D = (e, t, i) => t.has(e) || E("Cannot " + i), y = (e, t, i) => (D(e, t, "read from private field"), i ? i.call(e) : t.get(e)), Z = (e, t, i) => t.has(e) ? E("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, i), a = (e, t, i) => (D(e, t, "access private method"), i), s, w, $, T, k, A, B, N, S, g, z, b, F;
const I = "Key", x = "Value", M = "Parent", O = "ItemsBelow", m = `${x}:`, j = 180, ee = 110, te = 45, ie = 12, P = 100, se = "icon-book-alt", L = 500, oe = "application/zip", h = "true", U = "false", p = "key", C = "hasItemsBelow", f = "hasValue";
let l = class extends X {
  constructor() {
    super(), Z(this, s), this.section = "translation", this._languages = [], this._key = "", this._hasItemsBelow = "", this._hasValue = "", this._orderBy = I;
  }
  async fetchPage(e, t) {
    const i = this._orderBy.startsWith(m), n = i ? x : this._orderBy, o = i ? this._orderBy.substring(m.length) : void 0, r = {
      skip: e,
      take: t,
      key: this._key.trim() || void 0,
      hasItemsBelow: this._hasItemsBelow ? this._hasItemsBelow === h : void 0,
      hasValue: this._hasValue ? this._hasValue === h : void 0,
      orderBy: n,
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
    this._key = e.get(p) ?? "", this._hasItemsBelow = a(this, s, w).call(this, e.get(C)), this._hasValue = a(this, s, w).call(this, e.get(f));
  }
  itemsLoaded(e) {
    this._languages = e.languages, this._isDeleteForbidden = e.isDeleteForbidden;
  }
  resetFilters() {
    this._key = "", this._hasItemsBelow = "", this._hasValue = "";
  }
  buildRow(e) {
    const t = e.values.map((i) => ({
      columnAlias: `${m}${i.isoCode}`,
      value: a(this, s, g).call(this, i.value)
    }));
    return {
      id: e.id,
      icon: se,
      data: [
        { columnAlias: I, value: a(this, s, z).call(this, e) },
        ...t,
        { columnAlias: M, value: a(this, s, g).call(this, e.parentKey ?? "") },
        {
          columnAlias: O,
          value: a(this, s, S).call(this, P, this.localize.number(e.itemsBelow))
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
      notices: this.renderDeleteForbidden(),
      actions: a(this, s, F).call(this),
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
$ = function() {
  this.runAction(async () => {
    this._action = "download";
    const e = [...this._selection], t = [];
    for (const n of v(e, L)) {
      const { data: o } = await this.request(K({ body: { ids: n } }));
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
    const i = a(this, s, B).call(this);
    t.forEach((n, o) => {
      const r = t.length > 1 ? `-${o + 1}` : "";
      H(n, `${i}${r}.zip`, oe);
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
      willProcess: e.map((i) => a(this, s, k).call(this, i)),
      willNotProcess: [],
      confirmLabel: this.localize.term("umbracoCommunityCleanup_deleteConfirm")
    }) && await this.processItems({
      verb: "delete",
      parts: v(e, L),
      send: (i) => q({ body: { ids: i } }),
      readResult: (i) => ({
        id: i.id,
        name: this.nameOf(i.id, i.key),
        reason: i.status === "Deleted" ? void 0 : a(this, s, A).call(this, i)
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
  const e = /* @__PURE__ */ new Date(), t = (o) => String(o).padStart(2, "0"), i = `${e.getFullYear()}${t(e.getMonth() + 1)}${t(e.getDate())}`, n = `${t(e.getHours())}${t(e.getMinutes())}${t(e.getSeconds())}`;
  return `dictionary-items-${i}-${n}`;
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
      alias: M,
      allowSorting: !0,
      width: `${ie}%`
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_dictionaryColumnItemsBelow"),
      alias: O,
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
F = function() {
  const e = this._selection.length, t = this._busy && this._action === "download", i = this._busy && this._action === "delete" && this._progress !== void 0;
  return d`
      <uui-button
        look="secondary"
        label=${this.localize.term("umbracoCommunityCleanup_dictionaryDownload")}
        ?disabled=${e === 0 || this._busy}
        .state=${t ? "waiting" : void 0}
        @click=${() => a(this, s, $).call(this)}></uui-button>
      <uui-button
        look="primary"
        color="danger"
        label=${this.localize.term("umbracoCommunityCleanup_deleteConfirm")}
        ?disabled=${e === 0 || this._busy || this._isDeleteForbidden}
        .state=${i ? "waiting" : void 0}
        @click=${() => a(this, s, T).call(this)}></uui-button>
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
//# sourceMappingURL=unused-dictionary-items-workspace.element-D6XzYYiL.js.map
