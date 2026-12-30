import { html as d, nothing as $, css as _e, state as g, customElement as ge } from "@umbraco-cms/backoffice/external/lit";
import { UMB_EDIT_DOCUMENT_WORKSPACE_PATH_PATTERN as ye } from "@umbraco-cms/backoffice/document";
import { y as Ce, C as be, i as Pe, w as W, r as x, b as we, h as Te, D as fe, t as Ee, E as ve, s as Ie, z as Se, F as Ae, G as Ue } from "./tab-icon.element-BpcrKapV.js";
import { C as ze, s as G, p as Be, c as Ne, n as Oe } from "./list-workspace-base-GSkvM3yb.js";
import { f as Me } from "./bundle.manifests-KJ5jxW08.js";
var De = Object.defineProperty, Fe = Object.getOwnPropertyDescriptor, q = (e) => {
  throw TypeError(e);
}, p = (e, t, s, n) => {
  for (var l = n > 1 ? void 0 : n ? Fe(t, s) : t, c = e.length - 1, h; c >= 0; c--)
    (h = e[c]) && (l = (n ? h(t, s, l) : h(l)) || l);
  return n && l && De(t, s, l), l;
}, K = (e, t, s) => t.has(e) || q("Cannot " + s), r = (e, t, s) => (K(e, t, "read from private field"), s ? s.call(e) : t.get(e)), b = (e, t, s) => t.has(e) ? q("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, s), o = (e, t, s) => (K(e, t, "access private method"), s), y, A, U, z, a, B, Y, Q, V, M, X, Z, D, J, F, j, m, N, ee, R, te;
const O = "Name", se = "RootPage", ae = "Type", ie = "State", oe = "Created", ne = "LastEdited", le = "LastPublished", re = "Unpublished", ue = "PagesBelow", Re = "var(--name-min-width)", he = "var(--root-page-width)", de = "var(--type-width)", ce = "var(--state-width)", _ = "var(--date-width)", me = "var(--pages-below-width)", pe = "NeverPublished", L = "Unpublished", Le = "icon-document", He = 500, We = 5, w = "root", T = "type", f = "state", E = "creator", v = "editedFrom", I = "editedTo", S = "publishedBelow", k = "show";
let u = class extends ze {
  constructor() {
    super(), b(this, a), this.section = "content", this._rootPageId = "", this._documentTypeId = "", this._state = "", this._creatorId = "", this._lastEditedFrom = "", this._lastEditedTo = "", this._hidePagesWithPublishedPagesBelow = !0, b(this, y, Ce(Me)), b(this, A, () => Te()), b(this, U, () => fe({ query: { timeZoneId: Ee() } })), b(this, z, () => ve()), this._orderBy = O;
  }
  async loadFilterOptions() {
    const e = await this.requestFilterOptions(be({ query: r(this, a, B) }));
    e && (this._options = e, this.onFilterOptionsLoaded());
  }
  reconcileFilters() {
    const e = (this._options?.rootPages ?? []).map((i) => String(i.id)), t = (this._options?.documentTypes ?? []).map((i) => String(i.id)), s = (this._options?.creators ?? []).map((i) => String(i.id)), n = this.keepOption(this._rootPageId, e), l = this.keepOption(this._documentTypeId, t), c = this.keepOption(this._creatorId, s), h = n !== this._rootPageId || l !== this._documentTypeId || c !== this._creatorId;
    return this._rootPageId = n, this._documentTypeId = l, this._creatorId = c, h;
  }
  fetchPage(e, t) {
    const s = {
      ...r(this, a, B),
      skip: e,
      take: t,
      orderBy: this._orderBy,
      orderDescending: this._orderDescending
    };
    return this.request(Pe({ query: s }));
  }
  itemName(e) {
    return e.name;
  }
  buildRow(e) {
    return {
      id: e.id,
      icon: e.icon || Le,
      selectable: !e.hasPublishedPagesBelow,
      data: [
        { columnAlias: O, value: o(this, a, ee).call(this, e) },
        {
          columnAlias: se,
          value: o(this, a, m).call(this, he, o(this, a, N).call(this, e.rootPageName ?? ""))
        },
        { columnAlias: ae, value: o(this, a, m).call(this, de, o(this, a, N).call(this, e.typeName ?? "")) },
        { columnAlias: ie, value: o(this, a, m).call(this, ce, o(this, a, R).call(this, e.state)) },
        {
          columnAlias: oe,
          value: o(this, a, m).call(this, _, this.renderDateAndUser(e.createDate, e.creatorName))
        },
        {
          columnAlias: ne,
          value: o(this, a, m).call(this, _, this.renderDateAndUser(e.lastEditDate, e.lastEditUserName))
        },
        {
          columnAlias: le,
          value: o(this, a, m).call(this, _, this.renderDateAndUser(e.lastPublishDate, e.lastPublishUserName))
        },
        {
          columnAlias: re,
          value: o(this, a, m).call(this, _, this.renderDateAndUser(e.unpublishDate, e.unpublishUserName))
        },
        {
          columnAlias: ue,
          value: o(this, a, m).call(this, me, this.localize.number(e.pagesBelow))
        }
      ]
    };
  }
  hasFilters() {
    return this._rootPageId !== "" || this._documentTypeId !== "" || this._state !== "" || this._creatorId !== "" || this._lastEditedFrom !== "" || this._lastEditedTo !== r(this, y) || !this._hidePagesWithPublishedPagesBelow;
  }
  hasNarrowingFilters() {
    const e = this._lastEditedTo !== "" && this._lastEditedTo !== r(this, y);
    return this._rootPageId !== "" || this._documentTypeId !== "" || this._state !== "" || this._creatorId !== "" || this._lastEditedFrom !== "" || e;
  }
  writeFilterState(e) {
    this._rootPageId && e.set(w, this._rootPageId), this._documentTypeId && e.set(T, this._documentTypeId), this._state && e.set(f, this._state), this._creatorId && e.set(E, this._creatorId), W(e, v, this._lastEditedFrom), W(e, I, this._lastEditedTo, r(this, y)), this._hidePagesWithPublishedPagesBelow || e.set(S, k);
  }
  readFilterState(e) {
    this._rootPageId = this.readNumberParam(e, w), this._documentTypeId = this.readNumberParam(e, T), this._creatorId = this.readNumberParam(e, E);
    const t = e.get(f), s = t === pe || t === L;
    this._state = s ? t : "", this._lastEditedFrom = x(e, v), this._lastEditedTo = x(e, I, r(this, y)), this._hidePagesWithPublishedPagesBelow = e.get(S) !== k;
  }
  resetFilters() {
    this._rootPageId = "", this._documentTypeId = "", this._state = "", this._creatorId = "", this._lastEditedFrom = "", this._lastEditedTo = r(this, y), this._hidePagesWithPublishedPagesBelow = !0;
  }
  get filters() {
    return [
      {
        type: "select",
        key: w,
        label: this.localize.term("umbracoCommunityCleanup_pagesFilterRootPage"),
        value: this._rootPageId,
        options: this.buildOptions(
          this._options?.rootPages,
          (e) => String(e.id),
          (e) => e.name,
          void 0,
          (e) => e.count
        ),
        onChange: (e) => this._rootPageId = e
      },
      {
        type: "select",
        key: T,
        label: this.localize.term("umbracoCommunityCleanup_filterType"),
        value: this._documentTypeId,
        options: this.buildOptions(
          this._options?.documentTypes,
          (e) => String(e.id),
          (e) => e.name,
          (e) => e.alias,
          (e) => e.count
        ),
        onChange: (e) => this._documentTypeId = e
      },
      {
        type: "select",
        key: f,
        label: this.localize.term("umbracoCommunityCleanup_pagesFilterState"),
        value: this._state,
        options: r(this, a, te),
        onChange: (e) => this._state = e
      },
      {
        type: "select",
        key: E,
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
        key: v,
        label: this.localize.term("umbracoCommunityCleanup_pagesFilterLastEditedFrom"),
        value: this._lastEditedFrom,
        max: this._lastEditedTo,
        onChange: (e) => this._lastEditedFrom = e
      },
      {
        type: "date",
        key: I,
        label: this.localize.term("umbracoCommunityCleanup_pagesFilterLastEditedTo"),
        value: this._lastEditedTo,
        min: this._lastEditedFrom,
        onChange: (e) => this._lastEditedTo = e
      },
      {
        type: "toggle",
        key: S,
        label: this.localize.term("umbracoCommunityCleanup_pagesHidePublishedPagesBelow"),
        value: this._hidePagesWithPublishedPagesBelow,
        onChange: (e) => this._hidePagesWithPublishedPagesBelow = e
      }
    ];
  }
  render() {
    return this.renderLayout({
      icon: we,
      headline: this.localize.term("umbracoCommunityCleanup_unpublishedPages"),
      description: this.localize.term("umbracoCommunityCleanup_pagesDescription"),
      unitText: (e) => this.localize.term("umbracoCommunityCleanup_pagesUnit", e),
      analysis: {
        load: r(this, A),
        start: r(this, U),
        loadHistory: r(this, z),
        changeUnitTerm: "umbracoCommunityCleanup_pagesUnit",
        firstRunText: this.localize.term("umbracoCommunityCleanup_pagesFirstRun")
      },
      actions: d`
        <uui-button
          look="primary"
          color="danger"
          label=${this.localize.term("umbracoCommunityCleanup_moveToRecycleBin")}
          ?disabled=${this._selection.length === 0 || this._busy}
          .state=${this._busy ? "waiting" : void 0}
          @click=${o(this, a, Q)}></uui-button>
      `,
      columns: r(this, a, j),
      emptyText: this.localize.term("umbracoCommunityCleanup_pagesEmpty"),
      emptyFilteredText: this.localize.term("umbracoCommunityCleanup_pagesEmptyFiltered"),
      hiddenItems: r(this, a, Y)
    });
  }
};
y = /* @__PURE__ */ new WeakMap();
A = /* @__PURE__ */ new WeakMap();
U = /* @__PURE__ */ new WeakMap();
z = /* @__PURE__ */ new WeakMap();
a = /* @__PURE__ */ new WeakSet();
B = function() {
  return {
    rootPageId: this._rootPageId ? Number(this._rootPageId) : void 0,
    documentTypeId: this._documentTypeId ? Number(this._documentTypeId) : void 0,
    state: this._state ? this._state : void 0,
    creatorId: this._creatorId ? Number(this._creatorId) : void 0,
    lastEditedFrom: this._lastEditedFrom ? Se(this._lastEditedFrom) : void 0,
    lastEditedTo: this._lastEditedTo ? Ie(this._lastEditedTo) : void 0,
    hidePagesWithPublishedPagesBelow: this._hidePagesWithPublishedPagesBelow
  };
};
Y = function() {
  const e = [];
  return this._lastEditedTo !== "" && e.push(this.localize.term("umbracoCommunityCleanup_pagesHiddenEditedLastYear")), this._hidePagesWithPublishedPagesBelow && e.push(this.localize.term("umbracoCommunityCleanup_pagesHiddenPublishedPagesBelow")), {
    names: e,
    showLabel: this.localize.term("umbracoCommunityCleanup_pagesShowHidden"),
    show: () => {
      this._lastEditedTo = "", this._hidePagesWithPublishedPagesBelow = !1;
    }
  };
};
Q = function() {
  return this.runAction(async () => {
    const e = [...this._selection], t = await o(this, a, V).call(this, e);
    if (!t) {
      this.notifyCheckFailed();
      return;
    }
    const s = [], n = [];
    for (const i of e) {
      const C = t.get(i), P = this.nameOf(i, C?.name);
      if (!C) {
        n.push({ id: i, name: P, reason: this.localize.term("umbracoCommunityCleanup_pagesNotFoundOrNotAllowed") });
        continue;
      }
      const H = o(this, a, X).call(this, C);
      if (H) {
        n.push({ id: i, name: P, reason: H, shortReason: o(this, a, M).call(this, C) });
        continue;
      }
      s.push({ id: i, name: P, notes: o(this, a, Z).call(this, C) });
    }
    const l = s.length > 0 ? this.countTerm("umbracoCommunityCleanup_pagesMoveText", s.length) : this.localize.term("umbracoCommunityCleanup_pagesNothingToMove");
    if (!await this.confirmItems({
      verb: "move",
      headline: this.localize.term("umbracoCommunityCleanup_pagesMoveHeadline"),
      text: l,
      willProcess: s,
      willNotProcess: n,
      confirmLabel: this.localize.term("umbracoCommunityCleanup_moveToRecycleBin")
    }))
      return;
    const h = s.map((i) => i.id);
    await this.processItems({
      verb: "move",
      parts: G(h, Be(h.length, We)),
      skipped: n,
      send: (i) => Ae({ body: { ids: i } }),
      readResult: (i) => ({
        id: i.id,
        name: this.nameOf(i.id, i.name),
        reason: i.status === "MovedToRecycleBin" ? void 0 : o(this, a, F).call(this, i.status, i.message)
      }),
      doneHeadline: this.localize.term("umbracoCommunityCleanup_movedHeadline"),
      doneMessage: (i) => this.countTerm("umbracoCommunityCleanup_pagesMovedMessage", i),
      failedHeadline: (i) => this.countTerm("umbracoCommunityCleanup_pagesNotMovedHeadline", i)
    });
  });
};
V = async function(e) {
  const t = /* @__PURE__ */ new Map(), s = "umbracoCommunityCleanup_progressChecking";
  let n = 0;
  this._progress = { term: s, done: n, total: e.length, needsOpenPage: !1 };
  for (const l of G(e, He)) {
    if (this.hasLeft)
      return;
    const { data: c } = await this.request(Ue({ body: { ids: l } }));
    if (!c)
      return;
    for (const h of c.items)
      t.set(h.id, h);
    n += l.length, this._progress = { term: s, done: n, total: e.length, needsOpenPage: !1 };
  }
  return this._progress = void 0, t;
};
M = function(e) {
  const t = e.notMovedStatus;
  if (t)
    return t === "HasPublishedPagesBelow" ? this.countTerm("umbracoCommunityCleanup_pagesStatusPublishedPagesBelowCount", e.publishedPagesBelow) : o(this, a, F).call(this, t);
};
X = function(e) {
  const t = e.notMovedStatus, s = o(this, a, M).call(this, e);
  return (t === "InUse" || t === "MoveRefused") && e.totalUses > 0 ? d`${s} ${o(this, a, D).call(this, e)}` : s;
};
Z = function(e) {
  const t = [];
  return e.pagesBelow > 0 && t.push({
    level: "info",
    text: this.countTerm("umbracoCommunityCleanup_pagesBelowNote", e.pagesBelow)
  }), e.totalUses > 0 && t.push({
    level: "warning",
    text: d`${this.localize.term("umbracoCommunityCleanup_pagesTrashedOnlyNote")} ${o(this, a, D).call(this, e)}`
  }), t;
};
D = function(e) {
  const t = e.totalUses - e.uses.length;
  return d`
      <ul>
        ${e.uses.map((s) => d`<li>${o(this, a, J).call(this, s)}</li>`)}
        ${t > 0 ? d`<li>${this.localize.term("umbracoCommunityCleanup_moreUses", this.localize.number(t))}</li>` : $}
      </ul>
    `;
};
J = function(e) {
  const t = this.localize.term(`umbracoCommunityCleanup_useKind${e.kind}`), s = e.isTrashed ? ` (${this.localize.term("umbracoCommunityCleanup_inRecycleBin")})` : "";
  return d`${t}: <span dir="auto">${e.name}</span>${s}`;
};
F = function(e, t) {
  switch (e) {
    case "NotFound":
      return this.localize.term("umbracoCommunityCleanup_statusNotFound");
    case "NotAnalyzed":
      return this.localize.term("umbracoCommunityCleanup_pagesStatusNotAnalyzed");
    case "NotAllowed":
      return this.localize.term("umbracoCommunityCleanup_statusNotAllowed");
    case "Skipped":
      return this.localize.term("umbracoCommunityCleanup_pagesStatusSkipped");
    case "Published":
      return this.localize.term("umbracoCommunityCleanup_pagesStatusPublished");
    case "HasPublishedPagesBelow":
      return this.localize.term("umbracoCommunityCleanup_pagesStatusHasPublishedPagesBelow");
    case "InUse":
      return this.localize.term("umbracoCommunityCleanup_pagesStatusInUse");
    case "HasUsedPagesBelow":
      return this.localize.term("umbracoCommunityCleanup_pagesStatusHasUsedPagesBelow");
    case "Kept":
      return this.localize.term("umbracoCommunityCleanup_pagesStatusKept");
    case "HasKeptPagesBelow":
      return this.localize.term("umbracoCommunityCleanup_pagesStatusHasKeptPagesBelow");
    case "Scheduled":
      return this.localize.term("umbracoCommunityCleanup_pagesStatusScheduled");
    case "HasScheduledPagesBelow":
      return this.localize.term("umbracoCommunityCleanup_pagesStatusHasScheduledPagesBelow");
    case "MoveRefused":
      return this.localize.term("umbracoCommunityCleanup_pagesStatusMoveRefused");
    case "ReferencedByTrashedItem":
      return this.localize.term("umbracoCommunityCleanup_statusReferencedByTrashedItem");
    default:
      return this.failedText(t);
  }
};
j = function() {
  return [
    { name: this.localize.term("umbracoCommunityCleanup_columnName"), alias: O, allowSorting: !0 },
    {
      name: this.localize.term("umbracoCommunityCleanup_pagesColumnRootPage"),
      alias: se,
      allowSorting: !0,
      width: he
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_columnType"),
      alias: ae,
      allowSorting: !0,
      width: de
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_pagesColumnState"),
      alias: ie,
      allowSorting: !0,
      width: ce
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_columnCreated"),
      alias: oe,
      allowSorting: !0,
      width: _
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_pagesColumnLastEdited"),
      alias: ne,
      allowSorting: !0,
      width: _
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_pagesColumnLastPublished"),
      alias: le,
      allowSorting: !0,
      width: _
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_pagesColumnUnpublished"),
      alias: re,
      allowSorting: !0,
      width: _
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_pagesColumnPagesBelow"),
      alias: ue,
      allowSorting: !0,
      width: me,
      align: "right"
    }
  ];
};
m = function(e, t) {
  return d`<div style="min-width: ${e};">${t}</div>`;
};
N = function(e) {
  return d`<span dir="auto">${e}</span>`;
};
ee = function(e) {
  const t = ye.generateAbsolute({ unique: e.id });
  return d`
      <div
        style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--uui-size-space-2); min-width: ${Re};">
        ${this.renderName(e.name, t)}
        ${e.hasPublishedPagesBelow ? d`<uui-tag look="primary" color="warning">
              ${this.localize.term("umbracoCommunityCleanup_pagesHasPublishedPagesBelow")}
            </uui-tag>` : $}
      </div>
      ${this.renderReason(e.id)}
    `;
};
R = function(e) {
  return e === L ? this.localize.term("umbracoCommunityCleanup_pagesStateUnpublished") : this.localize.term("umbracoCommunityCleanup_pagesStateNeverPublished");
};
te = function() {
  const e = new Map(this._options?.states.map((s) => [s.state, s.count]));
  return [pe, L].map((s) => ({
    name: o(this, a, R).call(this, s),
    value: s,
    count: e.get(s)
  })).sort((s, n) => (n.count ?? 0) - (s.count ?? 0));
};
u.styles = [
  Ne,
  _e`
      .table-scroll umbraco-community-cleanup-table {
        --name-min-width: 200px;
        --root-page-width: 110px;
        --type-width: 120px;
        --state-width: 105px;
        --date-width: 155px;
        --pages-below-width: 100px;
      }

      @container ${Oe} {
        .table-scroll umbraco-community-cleanup-table {
          --name-min-width: 120px;
          --root-page-width: 92px;
          --type-width: 97px;
          --state-width: 64px;
          --date-width: 128px;
          --pages-below-width: 88px;
        }
      }
    `
];
p([
  g()
], u.prototype, "_options", 2);
p([
  g()
], u.prototype, "_rootPageId", 2);
p([
  g()
], u.prototype, "_documentTypeId", 2);
p([
  g()
], u.prototype, "_state", 2);
p([
  g()
], u.prototype, "_creatorId", 2);
p([
  g()
], u.prototype, "_lastEditedFrom", 2);
p([
  g()
], u.prototype, "_lastEditedTo", 2);
p([
  g()
], u.prototype, "_hidePagesWithPublishedPagesBelow", 2);
u = p([
  ge("umbraco-community-cleanup-unpublished-pages-workspace")
], u);
const Ke = u;
export {
  u as UnpublishedPagesWorkspaceElement,
  Ke as default
};
//# sourceMappingURL=unpublished-pages-workspace.element-DaY5FhBq.js.map
