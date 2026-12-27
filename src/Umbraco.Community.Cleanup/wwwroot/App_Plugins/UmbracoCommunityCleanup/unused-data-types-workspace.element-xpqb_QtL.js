import { html as v, css as U, state as d, customElement as L } from "@umbraco-cms/backoffice/external/lit";
import { UMB_EDIT_DATA_TYPE_WORKSPACE_PATH_PATTERN as M } from "@umbraco-cms/backoffice/data-type";
import { A as x, g as k, w as A, r as I, d as W, B as $, s as B, z as H } from "./tab-icon.element-BpcrKapV.js";
import { C as q, s as Q, c as G, n as K } from "./list-workspace-base-eNeg8_rF.js";
var V = Object.defineProperty, X = Object.getOwnPropertyDescriptor, D = (e) => {
  throw TypeError(e);
}, n = (e, a, t, s) => {
  for (var i = s > 1 ? void 0 : s ? X(a, t) : a, l = e.length - 1, c; l >= 0; l--)
    (c = e[l]) && (i = (s ? c(a, t, i) : c(i)) || i);
  return s && i && V(a, t, i), i;
}, F = (e, a, t) => a.has(e) || D("Cannot " + t), m = (e, a, t) => (F(e, a, "read from private field"), t ? t.call(e) : a.get(e)), Y = (e, a, t) => a.has(e) ? D("Cannot add the same private member more than once") : a instanceof WeakSet ? a.add(e) : a.set(e, t), f = (e, a, t) => (F(e, a, "access private method"), t), r, T, O, g, E, w;
const J = -1, Z = 500, b = "Name", z = "Editor", P = "EditorUi", R = "Folder", S = "Created", N = "LastSaved", h = "editor", _ = "folder", p = "creator", y = "createdFrom", C = "createdTo";
let o = class extends q {
  constructor() {
    super(), Y(this, r), this.section = "settings", this._editorAlias = "", this._folderId = "", this._creatorId = "", this._createdFrom = "", this._createdTo = "", this._orderBy = b;
  }
  firstLoad() {
    this.loadFilterOptions(), this.loadPage();
  }
  async loadFilterOptions() {
    const e = await this.requestFilterOptions(x({ query: m(this, r, T) }));
    e && (this._options = e, this.onFilterOptionsLoaded());
  }
  reconcileFilters() {
    const e = (this._options?.editors ?? []).map((u) => u.alias), a = (this._options?.folders ?? []).map((u) => String(u.id)), t = (this._options?.creators ?? []).map((u) => String(u.id)), s = this.keepOption(this._editorAlias, e), i = this.keepOption(this._folderId, a), l = this.keepOption(this._creatorId, t), c = s !== this._editorAlias || i !== this._folderId || l !== this._creatorId;
    return this._editorAlias = s, this._folderId = i, this._creatorId = l, c;
  }
  fetchPage(e, a) {
    const t = {
      ...m(this, r, T),
      skip: e,
      take: a,
      orderBy: this._orderBy,
      orderDescending: this._orderDescending
    };
    return this.request(k({ query: t }));
  }
  itemName(e) {
    return e.name;
  }
  buildRow(e) {
    return {
      id: e.id,
      icon: "icon-autofill",
      data: [
        { columnAlias: b, value: f(this, r, w).call(this, e) },
        { columnAlias: z, value: e.editorAlias },
        { columnAlias: P, value: e.editorUiAlias ?? "" },
        {
          columnAlias: R,
          value: this.renderName(e.folderPath ?? this.localize.term("umbracoCommunityCleanup_rootFolder"))
        },
        { columnAlias: S, value: this.renderDateAndUser(e.createDate, e.creatorName) },
        { columnAlias: N, value: this.renderDateAndUser(e.lastSaveDate, e.lastSaveUserName) }
      ]
    };
  }
  hasFilters() {
    return this._editorAlias !== "" || this._folderId !== "" || this._creatorId !== "" || this._createdFrom !== "" || this._createdTo !== "";
  }
  writeFilterState(e) {
    this._editorAlias && e.set(h, this._editorAlias), this._folderId && e.set(_, this._folderId), this._creatorId && e.set(p, this._creatorId), A(e, y, this._createdFrom), A(e, C, this._createdTo);
  }
  readFilterState(e) {
    this._editorAlias = e.get(h) ?? "", this._folderId = this.readNumberParam(e, _), this._creatorId = this.readNumberParam(e, p), this._createdFrom = I(e, y), this._createdTo = I(e, C);
  }
  resetFilters() {
    this._editorAlias = "", this._folderId = "", this._creatorId = "", this._createdFrom = "", this._createdTo = "";
  }
  get filters() {
    return [
      {
        type: "select",
        key: h,
        label: this.localize.term("umbracoCommunityCleanup_filterEditor"),
        value: this._editorAlias,
        options: this.buildOptions(
          this._options?.editors,
          (e) => e.alias,
          (e) => e.alias,
          void 0,
          (e) => e.count
        ),
        onChange: (e) => this._editorAlias = e
      },
      {
        type: "select",
        key: _,
        label: this.localize.term("umbracoCommunityCleanup_filterFolder"),
        value: this._folderId,
        options: this.buildOptions(
          this._options?.folders,
          (e) => String(e.id),
          (e) => e.id === J ? this.localize.term("umbracoCommunityCleanup_rootFolder") : e.path,
          void 0,
          (e) => e.count
        ),
        onChange: (e) => this._folderId = e
      },
      {
        type: "select",
        key: p,
        label: this.localize.term("umbracoCommunityCleanup_filterCreator"),
        value: this._creatorId,
        options: this.buildOptions(
          this._options?.creators,
          (e) => String(e.id),
          (e) => e.name,
          (e) => e.email,
          (e) => e.count
        ),
        onChange: (e) => this._creatorId = e
      },
      {
        type: "date",
        key: y,
        label: this.localize.term("umbracoCommunityCleanup_filterCreatedFrom"),
        value: this._createdFrom,
        max: this._createdTo,
        onChange: (e) => this._createdFrom = e
      },
      {
        type: "date",
        key: C,
        label: this.localize.term("umbracoCommunityCleanup_filterCreatedTo"),
        value: this._createdTo,
        min: this._createdFrom,
        onChange: (e) => this._createdTo = e
      }
    ];
  }
  render() {
    return this.renderLayout({
      icon: W,
      headline: this.localize.term("umbracoCommunityCleanup_unusedDataTypes"),
      description: this.localize.term("umbracoCommunityCleanup_unusedDataTypesDescription"),
      unitText: (e) => this.localize.term("umbracoCommunityCleanup_dataTypesUnit", e),
      actions: v`
        <uui-button
          look="primary"
          color="danger"
          label=${this.localize.term("umbracoCommunityCleanup_deleteConfirm")}
          ?disabled=${this._selection.length === 0 || this._busy}
          .state=${this._busy ? "waiting" : void 0}
          @click=${f(this, r, O)}></uui-button>
      `,
      columns: m(this, r, E),
      emptyText: this.localize.term("umbracoCommunityCleanup_dataTypesEmpty"),
      emptyFilteredText: this.localize.term("umbracoCommunityCleanup_dataTypesEmptyFiltered")
    });
  }
};
r = /* @__PURE__ */ new WeakSet();
T = function() {
  return {
    editorAlias: this._editorAlias || void 0,
    folderId: this._folderId ? Number(this._folderId) : void 0,
    creatorId: this._creatorId ? Number(this._creatorId) : void 0,
    createdFrom: this._createdFrom ? H(this._createdFrom) : void 0,
    createdTo: this._createdTo ? B(this._createdTo) : void 0
  };
};
O = function() {
  return this.runAction(async () => {
    const e = [...this._selection];
    await this.confirmItems({
      verb: "delete",
      headline: this.localize.term("umbracoCommunityCleanup_deleteDataTypesHeadline"),
      text: this.countTerm("umbracoCommunityCleanup_deleteDataTypesText", e.length),
      willProcess: e.map((t) => ({ id: t, name: this.nameOf(t) })),
      willNotProcess: [],
      confirmLabel: this.localize.term("umbracoCommunityCleanup_deleteConfirm")
    }) && await this.processItems({
      verb: "delete",
      parts: Q(e, Z),
      send: (t) => $({ body: { ids: t } }),
      readResult: (t) => ({
        id: t.id,
        name: this.nameOf(t.id, t.name),
        reason: t.status === "Deleted" ? void 0 : f(this, r, g).call(this, t)
      }),
      doneHeadline: this.localize.term("umbracoCommunityCleanup_deletedHeadline"),
      doneMessage: (t) => this.countTerm("umbracoCommunityCleanup_dataTypesDeletedMessage", t),
      failedHeadline: (t) => this.countTerm("umbracoCommunityCleanup_notDeletedDataTypesHeadline", t)
    });
  });
};
g = function(e) {
  switch (e.status) {
    case "NotFound":
      return this.localize.term("umbracoCommunityCleanup_statusNotFound");
    case "InUse":
      return this.localize.term("umbracoCommunityCleanup_statusInUse");
    case "Protected":
      return this.localize.term("umbracoCommunityCleanup_statusProtected");
    default:
      return this.failedText(e.message);
  }
};
E = function() {
  return [
    {
      name: this.localize.term("umbracoCommunityCleanup_columnName"),
      alias: b,
      allowSorting: !0,
      width: "22%"
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_columnEditor"),
      alias: z,
      allowSorting: !0,
      width: "16%"
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_columnEditorUi"),
      alias: P,
      allowSorting: !0,
      width: "18%"
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_columnFolder"),
      alias: R,
      allowSorting: !0,
      width: "16%"
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_columnCreated"),
      alias: S,
      allowSorting: !0,
      width: "14%"
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_columnLastSaved"),
      alias: N,
      allowSorting: !0,
      width: "14%"
    }
  ];
};
w = function(e) {
  const a = M.generateAbsolute({ unique: e.id });
  return v`${this.renderName(e.name, a)} ${this.renderReason(e.id)}`;
};
o.styles = [
  G,
  U`
      .table-scroll umbraco-community-cleanup-table {
        min-width: max(100%, 1100px);
      }

      @container ${K} {
        .table-scroll umbraco-community-cleanup-table {
          min-width: max(100%, 1050px);
        }
      }
    `
];
n([
  d()
], o.prototype, "_options", 2);
n([
  d()
], o.prototype, "_editorAlias", 2);
n([
  d()
], o.prototype, "_folderId", 2);
n([
  d()
], o.prototype, "_creatorId", 2);
n([
  d()
], o.prototype, "_createdFrom", 2);
n([
  d()
], o.prototype, "_createdTo", 2);
o = n([
  L("umbraco-community-cleanup-unused-data-types-workspace")
], o);
const ie = o;
export {
  o as UnusedDataTypesWorkspaceElement,
  ie as default
};
//# sourceMappingURL=unused-data-types-workspace.element-xpqb_QtL.js.map
