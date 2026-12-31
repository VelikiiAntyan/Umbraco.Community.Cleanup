import { css as J, property as B, customElement as ee, nothing as O, html as _, state as C, query as me } from "@umbraco-cms/backoffice/external/lit";
import { formatBytes as he } from "@umbraco-cms/backoffice/utils";
import { n as Re, q as Ne, l as Pe, w as le, r as de, m as Se, k as ke, t as Le, u as We, v as He, x as qe, z as Ye, s as Ge, A as Ke } from "./tab-icon.element-CybjBUot.js";
import { C as Xe, s as Ze, p as Qe, i as Ve, c as je, n as Je } from "./list-workspace-base-DDj_MXz1.js";
import { g as pe } from "./bundle.manifests-CduJ_S81.js";
import { UmbLitElement as _e } from "@umbraco-cms/backoffice/lit-element";
import { UMB_EDIT_MEDIA_WORKSPACE_PATH_PATTERN as et } from "@umbraco-cms/backoffice/media";
var tt = Object.defineProperty, it = Object.getOwnPropertyDescriptor, E = (e, t, i, s) => {
  for (var a = s > 1 ? void 0 : s ? it(t, i) : t, r = e.length - 1, l; r >= 0; r--)
    (l = e[r]) && (a = (s ? l(t, i, a) : l(a)) || a);
  return s && a && tt(t, i, a), a;
};
let U = class extends _e {
  render() {
    if (!this.value)
      return O;
    const { media: e, reason: t } = this.value, i = et.generateAbsolute({ unique: e.id });
    return _`
      <a href=${i} dir="auto">${e.name}</a>
      ${e.usedOnlyByTrashedItems ? _`<uui-tag look="primary" color="warning">${this.localize.term("umbracoCommunityCleanup_mediaUsedOnlyInRecycleBin")}</uui-tag>` : O}
      ${t ? _`<div class="reason">${t}</div>` : O}
    `;
  }
};
U.styles = [
  J`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--uui-size-space-2);
      }

      a {
        color: var(--uui-color-interactive);
        font-weight: 700;
        text-decoration: none;
        overflow-wrap: anywhere;
      }

      a:hover,
      a:focus {
        color: var(--uui-color-interactive-emphasis);
        text-decoration: underline;
      }

      .reason {
        flex-basis: 100%;
        color: var(--cleanup-danger-text);
        font-size: var(--uui-type-small-size);
      }
    `
];
E([
  B({ attribute: !1 })
], U.prototype, "column", 2);
E([
  B({ attribute: !1 })
], U.prototype, "item", 2);
E([
  B({ attribute: !1 })
], U.prototype, "value", 2);
U = E([
  ee("umbraco-community-cleanup-media-name-cell")
], U);
var at = Object.defineProperty, st = Object.getOwnPropertyDescriptor, ye = (e) => {
  throw TypeError(e);
}, w = (e, t, i, s) => {
  for (var a = s > 1 ? void 0 : s ? st(t, i) : t, r = e.length - 1, l; r >= 0; r--)
    (l = e[r]) && (a = (s ? l(t, i, a) : l(a)) || a);
  return s && a && at(t, i, a), a;
}, te = (e, t, i) => t.has(e) || ye("Cannot " + i), d = (e, t, i) => (te(e, t, "read from private field"), i ? i.call(e) : t.get(e)), I = (e, t, i) => t.has(e) ? ye("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, i), Y = (e, t, i, s) => (te(e, t, "write to private field"), t.set(e, i), i), v = (e, t, i) => (te(e, t, "access private method"), i), x, D, R, m, ie, fe, ve, Ce, be, p, A, we, ae, ge;
const ot = "icon-picture", nt = 200, G = 360, ue = 300, P = 12, F = 8;
let ce = () => {
}, y = class extends _e {
  constructor() {
    super(...arguments), I(this, m), this._isOpen = !1, this._isLoaded = !1, I(this, x), I(this, D, 0), I(this, R, 0), I(this, p, () => {
      window.clearTimeout(d(this, x)), window.removeEventListener("scroll", d(this, p), { capture: !0 }), window.removeEventListener("keydown", d(this, A), { capture: !0 }), this._isOpen = !1;
    }), I(this, A, (e) => {
      e.key === "Escape" && d(this, p).call(this);
    });
  }
  willUpdate(e) {
    super.willUpdate(e);
    const t = e.get("value");
    t && t.id !== this.value?.id && d(this, p).call(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), d(this, p).call(this);
  }
  render() {
    const e = this.value;
    if (!e)
      return O;
    const t = v(this, m, we).call(this, e);
    if (!e.fileUrl)
      return _`<div class="preview">${t}</div>`;
    const i = this.localize.term("umbracoCommunityCleanup_mediaOpenFile", e.name);
    return v(this, m, ae).call(this, e) && !!e.previewUrl ? _`
      <a
        class="preview"
        href=${e.fileUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label=${i}
        @pointerenter=${v(this, m, fe)}
        @pointerleave=${d(this, p)}
        @focus=${v(this, m, ve)}
        @blur=${d(this, p)}
        @click=${d(this, p)}>
        ${t}
      </a>
      ${v(this, m, ge).call(this, e)}
    ` : _`
        <a class="preview" href=${e.fileUrl} target="_blank" rel="noopener noreferrer" title=${i} aria-label=${i}>
          ${t}
        </a>
      `;
  }
};
x = /* @__PURE__ */ new WeakMap();
D = /* @__PURE__ */ new WeakMap();
R = /* @__PURE__ */ new WeakMap();
m = /* @__PURE__ */ new WeakSet();
ie = function() {
  window.clearTimeout(d(this, x)), Y(this, x, window.setTimeout(() => v(this, m, Ce).call(this), nt));
};
fe = function(e) {
  e.pointerType !== "touch" && v(this, m, ie).call(this);
};
ve = function() {
  this._preview?.matches(":focus-visible") && v(this, m, ie).call(this);
};
Ce = async function() {
  const e = this.shadowRoot?.querySelector(".preview img");
  if (!e?.complete || !this._preview)
    return;
  ce(), ce = d(this, p);
  const t = e.naturalWidth || G, i = e.naturalHeight || ue, s = Math.min(G / t, ue / i);
  Y(this, D, Math.round(t * s)), Y(this, R, Math.round(i * s)), this._isLoaded = !1, this._isOpen = !0, await this.updateComplete, !(!this._isOpen || !this._large) && (this._large.showPopover(), v(this, m, be).call(this, this._preview, this._large), window.addEventListener("scroll", d(this, p), { capture: !0, passive: !0 }), window.addEventListener("keydown", d(this, A), { capture: !0 }));
};
be = function(e, t) {
  const i = e.getBoundingClientRect(), { offsetWidth: s, offsetHeight: a } = t, l = i.right + P + s <= window.innerWidth - F ? i.right + P : i.left - P - s, h = i.top + i.height / 2 - a / 2, N = Math.min(h, window.innerHeight - a - F);
  t.style.left = `${Math.max(F, l)}px`, t.style.top = `${Math.max(F, N)}px`;
};
p = /* @__PURE__ */ new WeakMap();
A = /* @__PURE__ */ new WeakMap();
we = function(e) {
  if (!v(this, m, ae).call(this, e))
    return _`<umb-icon name=${e.icon || ot}></umb-icon>`;
  const t = e.thumbnailUrl ?? void 0;
  return _`<img src=${t} alt="" loading="lazy" @error=${() => this._failedThumbnailUrl = t} />`;
};
ae = function(e) {
  return !!e.thumbnailUrl && this._failedThumbnailUrl !== e.thumbnailUrl;
};
ge = function(e) {
  return this._isOpen ? _`
      <div class="large" popover="manual" aria-hidden="true">
        <div
          class="picture"
          ?data-loaded=${this._isLoaded}
          style="width: ${d(this, D)}px; height: ${d(this, R)}px">
          <img class="small" src=${e.thumbnailUrl ?? ""} alt="" />
          <img class="full" src=${e.previewUrl ?? ""} alt="" @load=${() => this._isLoaded = !0} />
        </div>
        <div class="caption">
          <strong dir="auto">${e.name}</strong>
          ${e.fileSize ? _`<div>${he(e.fileSize, { culture: this.localize.lang() })}</div>` : O}
          <div>${this.localize.term("umbracoCommunityCleanup_mediaPreviewHint")}</div>
        </div>
      </div>
    ` : O;
};
y.styles = [
  J`
      :host {
        display: block;
      }

      .preview {
        box-sizing: border-box;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 48px;
        height: 48px;
        border: 1px solid var(--uui-color-divider-standalone);
        border-radius: 5px;
        background-color: var(--uui-color-surface-alt);
        color: var(--uui-color-text-alt);
        overflow: hidden;
      }

      a.preview:hover,
      a.preview:focus-visible {
        border-color: var(--uui-color-interactive-emphasis);
      }

      .preview img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .large {
        position: fixed;
        inset: auto;
        box-sizing: border-box;
        min-width: 200px;
        max-width: ${G + 2}px;
        margin: 0;
        padding: 0;
        overflow: hidden;
        border: 1px solid var(--uui-color-border);
        border-radius: calc(var(--uui-border-radius) * 2);
        background-color: var(--uui-color-surface);
        color: var(--uui-color-text);
        box-shadow: var(--uui-shadow-depth-5);
        pointer-events: none;
        animation: open 150ms cubic-bezier(0.2, 0, 0.38, 0.9);
      }

      .picture {
        position: relative;
        margin: 0 auto;
      }

      .picture img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .picture .full,
      .picture[data-loaded] .small {
        opacity: 0;
      }

      .picture[data-loaded] .full {
        opacity: 1;
      }

      .caption {
        width: 0;
        min-width: 100%;
        box-sizing: border-box;
        padding: var(--uui-size-space-3) var(--uui-size-space-4);
        border-top: 1px solid var(--uui-color-divider-standalone);
        background-color: var(--uui-color-surface);
        font-size: var(--uui-type-small-size);
        line-height: 1.5;
      }

      .caption strong {
        display: -webkit-box;
        text-align: left;
        overflow: hidden;
        overflow-wrap: anywhere;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }

      @keyframes open {
        from {
          opacity: 0;
          transform: scale(0.96);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .large {
          animation: none;
        }
      }
    `
];
w([
  B({ attribute: !1 })
], y.prototype, "column", 2);
w([
  B({ attribute: !1 })
], y.prototype, "item", 2);
w([
  B({ attribute: !1 })
], y.prototype, "value", 2);
w([
  C()
], y.prototype, "_failedThumbnailUrl", 2);
w([
  C()
], y.prototype, "_isOpen", 2);
w([
  C()
], y.prototype, "_isLoaded", 2);
w([
  me(".preview")
], y.prototype, "_preview", 2);
w([
  me(".large")
], y.prototype, "_large", 2);
y = w([
  ee("umbraco-community-cleanup-media-preview-cell")
], y);
var rt = Object.defineProperty, lt = Object.getOwnPropertyDescriptor, Te = (e) => {
  throw TypeError(e);
}, g = (e, t, i, s) => {
  for (var a = s > 1 ? void 0 : s ? lt(t, i) : t, r = e.length - 1, l; r >= 0; r--)
    (l = e[r]) && (a = (s ? l(t, i, a) : l(a)) || a);
  return s && a && rt(t, i, a), a;
}, Ie = (e, t, i) => t.has(e) || Te("Cannot " + i), c = (e, t, i) => (Ie(e, t, "read from private field"), i ? i.call(e) : t.get(e)), M = (e, t, i) => t.has(e) ? Te("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, i), u = (e, t, i) => (Ie(e, t, "access private method"), i), T, K, X, Z, n, Q, V, Oe, Ue, Be, Me, se, oe, ze, z, xe;
const $e = "Preview", j = "Name", Fe = "FileType", Ae = "FileSize", Ee = "DateAdded", De = "AddedBy", dt = "icon-picture", ut = 5, ct = -1, S = "folder", k = "fileType", L = "addedFrom", W = "addedTo", H = "addedBy", q = "showUsedOnlyInRecycleBin";
let f = class extends Xe {
  constructor() {
    super(), M(this, n), this.section = "media", this._folderId = "", this._fileType = "", this._addedById = "", this._addedFrom = "", this._addedTo = "", this._hideUsedOnlyByTrashedItems = !0, M(this, T, Re(pe)), M(this, K, () => ke()), M(this, X, () => Le({ query: { timeZoneId: We() } })), M(this, Z, () => He()), this._orderBy = j;
  }
  async loadFilterOptions() {
    const e = await this.requestFilterOptions(Ne({ query: c(this, n, Q) }));
    e && (this._options = e, this.onFilterOptionsLoaded());
  }
  reconcileFilters() {
    const e = (this._options?.folders ?? []).map((h) => String(h.id)), t = (this._options?.fileTypes ?? []).map((h) => h.name), i = (this._options?.addedBy ?? []).map((h) => String(h.id)), s = this.keepOption(this._folderId, e), a = this.keepOption(this._fileType, t), r = this.keepOption(this._addedById, i), l = s !== this._folderId || a !== this._fileType || r !== this._addedById;
    return this._folderId = s, this._fileType = a, this._addedById = r, l;
  }
  fetchPage(e, t) {
    const i = {
      ...c(this, n, Q),
      skip: e,
      take: t,
      orderBy: this._orderBy,
      orderDescending: this._orderDescending
    };
    return this.request(Pe({ query: i }));
  }
  itemName(e) {
    return e.name;
  }
  itemBytes(e) {
    return e.fileSize ?? 0;
  }
  totalBytes(e) {
    return e.totalFileSize;
  }
  buildRow(e) {
    return {
      id: e.id,
      icon: e.icon || dt,
      data: [
        { columnAlias: $e, value: e },
        { columnAlias: j, value: { media: e, reason: this.reasonOf(e.id) } },
        { columnAlias: Fe, value: e.fileType },
        { columnAlias: Ae, value: u(this, n, V).call(this, e.fileSize) },
        { columnAlias: Ee, value: this.renderDateAndUser(e.createDate) },
        { columnAlias: De, value: e.creatorName ? this.renderName(e.creatorName) : "" }
      ]
    };
  }
  hasFilters() {
    return this._folderId !== "" || this._fileType !== "" || this._addedById !== "" || this._addedFrom !== "" || this._addedTo !== c(this, T) || !this._hideUsedOnlyByTrashedItems;
  }
  hasNarrowingFilters() {
    const e = this._folderId !== "" || this._fileType !== "" || this._addedById !== "", t = this._addedTo !== "" && this._addedTo !== c(this, T);
    return e || this._addedFrom !== "" || t;
  }
  writeFilterState(e) {
    this._folderId && e.set(S, this._folderId), this._fileType && e.set(k, this._fileType), le(e, L, this._addedFrom), le(e, W, this._addedTo, c(this, T)), this._addedById && e.set(H, this._addedById), this._hideUsedOnlyByTrashedItems || e.set(q, "true");
  }
  readFilterState(e) {
    this._folderId = this.readNumberParam(e, S), this._fileType = e.get(k) ?? "", this._addedFrom = de(e, L), this._addedTo = de(e, W, c(this, T)), this._addedById = this.readNumberParam(e, H), this._hideUsedOnlyByTrashedItems = e.get(q) !== "true";
  }
  resetFilters() {
    this._folderId = "", this._fileType = "", this._addedById = "", this._addedFrom = "", this._addedTo = c(this, T), this._hideUsedOnlyByTrashedItems = !0;
  }
  get filters() {
    const e = this._options?.hasMoreFolders ? this.localize.term("umbracoCommunityCleanup_mediaFilterFolderNote") : void 0;
    return [
      {
        type: "select",
        key: S,
        label: this.localize.term("umbracoCommunityCleanup_filterFolder"),
        value: this._folderId,
        options: this.buildOptions(
          this._options?.folders,
          (t) => String(t.id),
          (t) => t.id === ct ? this.localize.term("umbracoCommunityCleanup_rootFolder") : t.path,
          void 0,
          (t) => t.count
        ),
        note: e,
        hasPaths: !0,
        onChange: (t) => this._folderId = t
      },
      {
        type: "select",
        key: k,
        label: this.localize.term("umbracoCommunityCleanup_mediaFilterFileType"),
        value: this._fileType,
        options: this.buildOptions(
          this._options?.fileTypes,
          (t) => t.name,
          (t) => t.name,
          void 0,
          (t) => t.count
        ),
        onChange: (t) => this._fileType = t
      },
      {
        type: "date",
        key: L,
        label: this.localize.term("umbracoCommunityCleanup_mediaFilterAddedFrom"),
        value: this._addedFrom,
        max: this._addedTo,
        onChange: (t) => this._addedFrom = t
      },
      {
        type: "date",
        key: W,
        label: this.localize.term("umbracoCommunityCleanup_mediaFilterAddedTo"),
        value: this._addedTo,
        min: this._addedFrom,
        onChange: (t) => this._addedTo = t
      },
      {
        type: "select",
        key: H,
        label: this.localize.term("umbracoCommunityCleanup_mediaFilterAddedBy"),
        value: this._addedById,
        options: this.buildOptions(
          this._options?.addedBy,
          (t) => String(t.id),
          (t) => t.name,
          (t) => t.email,
          (t) => t.count
        ),
        onChange: (t) => this._addedById = t
      },
      {
        type: "toggle",
        key: q,
        label: this.localize.term("umbracoCommunityCleanup_mediaFilterHideUsedOnlyInRecycleBin"),
        value: this._hideUsedOnlyByTrashedItems,
        onChange: (t) => this._hideUsedOnlyByTrashedItems = t
      }
    ];
  }
  render() {
    return this.renderLayout({
      icon: Se,
      headline: this.localize.term("umbracoCommunityCleanup_unusedMedia"),
      description: this.localize.term("umbracoCommunityCleanup_unusedMediaDescription"),
      unitText: (e, t) => this.localize.term("umbracoCommunityCleanup_mediaUnit", e, u(this, n, V).call(this, Math.round(t))),
      analysis: {
        load: c(this, K),
        start: c(this, X),
        loadHistory: c(this, Z),
        changeUnitTerm: "umbracoCommunityCleanup_mediaFileUnit",
        firstRunText: this.localize.term("umbracoCommunityCleanup_mediaFirstRun")
      },
      actions: _`
        <uui-button
          look="primary"
          color="danger"
          label=${this.localize.term("umbracoCommunityCleanup_moveToRecycleBin")}
          ?disabled=${this._selection.length === 0 || this._busy}
          .state=${this._busy ? "waiting" : void 0}
          @click=${u(this, n, Ue)}></uui-button>
      `,
      columns: c(this, n, xe),
      emptyText: this.localize.term("umbracoCommunityCleanup_mediaEmpty"),
      emptyFilteredText: this.localize.term("umbracoCommunityCleanup_mediaEmptyFiltered"),
      hiddenItems: c(this, n, Oe)
    });
  }
};
T = /* @__PURE__ */ new WeakMap();
K = /* @__PURE__ */ new WeakMap();
X = /* @__PURE__ */ new WeakMap();
Z = /* @__PURE__ */ new WeakMap();
n = /* @__PURE__ */ new WeakSet();
Q = function() {
  return {
    folderId: this._folderId ? Number(this._folderId) : void 0,
    fileType: this._fileType || void 0,
    addedFrom: this._addedFrom ? Ke(this._addedFrom) : void 0,
    addedTo: this._addedTo ? Ge(this._addedTo) : void 0,
    addedById: this._addedById ? Number(this._addedById) : void 0,
    hideUsedOnlyByTrashedItems: this._hideUsedOnlyByTrashedItems
  };
};
V = function(e) {
  return e == null ? "" : he(e, { culture: this.localize.lang() });
};
Oe = function() {
  const e = [];
  return this._addedTo !== "" && e.push(this.localize.term("umbracoCommunityCleanup_mediaHiddenNew", pe)), this._hideUsedOnlyByTrashedItems && e.push(this.localize.term("umbracoCommunityCleanup_mediaHiddenUsedOnlyInRecycleBin")), {
    names: e,
    showLabel: this.localize.term("umbracoCommunityCleanup_mediaShowHidden"),
    show: () => {
      this._addedTo = "", this._hideUsedOnlyByTrashedItems = !1;
    }
  };
};
Ue = function() {
  return this.runAction(async () => {
    const e = [...this._selection], { data: t } = await this.request(qe({ body: { ids: e } }));
    if (!t) {
      this.notifyCheckFailed();
      return;
    }
    const i = new Map(t.items.map((o) => [o.id, o])), s = [], a = [];
    let r = 0, l = 0;
    for (const o of e) {
      const b = i.get(o), $ = this.nameOf(o, b?.name);
      if (!b) {
        a.push({ id: o, name: $, reason: u(this, n, z).call(this, "NotFound") });
        continue;
      }
      if (b.status !== "CanMove") {
        a.push({
          id: o,
          name: $,
          reason: u(this, n, Be).call(this, b),
          shortReason: u(this, n, z).call(this, b.status)
        });
        continue;
      }
      if (b.isMoveBlocked) {
        l++, a.push({
          id: o,
          name: $,
          reason: u(this, n, Me).call(this, b),
          shortReason: this.localize.term("umbracoCommunityCleanup_moveBlocked")
        });
        continue;
      }
      const re = [];
      b.totalUses > 0 && (r++, re.push({ level: "warning", text: u(this, n, se).call(this, b) })), s.push({ id: o, name: $, notes: re });
    }
    const h = [];
    r > 0 && h.push({
      level: "warning",
      text: this.countTerm("umbracoCommunityCleanup_mediaUsedOnlyInRecycleBinWarning", r)
    }), l > 0 && h.push({
      level: "warning",
      text: this.countTerm("umbracoCommunityCleanup_mediaMoveRefusedWarning", l)
    });
    const N = s.length > 0 ? this.countTerm("umbracoCommunityCleanup_mediaMoveText", s.length) : this.localize.term("umbracoCommunityCleanup_mediaNothingToMove");
    if (!await this.confirmItems({
      verb: "move",
      headline: this.localize.term("umbracoCommunityCleanup_mediaMoveHeadline"),
      text: N,
      warnings: h,
      willProcess: s,
      willNotProcess: a,
      confirmLabel: this.localize.term("umbracoCommunityCleanup_moveToRecycleBin")
    }))
      return;
    const ne = s.map((o) => o.id);
    await this.processItems({
      verb: "move",
      parts: Ze(ne, Qe(ne.length, ut)),
      skipped: a,
      send: (o) => Ye({ body: { ids: o } }),
      readResult: (o) => ({
        id: o.id,
        name: this.nameOf(o.id, o.name),
        reason: o.status === "MovedToRecycleBin" ? void 0 : u(this, n, z).call(this, o.status, o.message)
      }),
      doneHeadline: this.localize.term("umbracoCommunityCleanup_movedHeadline"),
      doneMessage: (o) => this.countTerm("umbracoCommunityCleanup_mediaMovedMessage", o),
      failedHeadline: (o) => this.countTerm("umbracoCommunityCleanup_mediaNotMovedHeadline", o)
    });
  });
};
Be = function(e) {
  return e.status !== "InUse" || e.uses.length === 0 ? u(this, n, z).call(this, e.status) : `${this.localize.term("umbracoCommunityCleanup_mediaStatusInUseBy")} ${u(this, n, oe).call(this, e)}`;
};
Me = function(e) {
  const t = this.localize.term("umbracoCommunityCleanup_moveBlocked");
  return e.uses.length === 0 ? t : `${t}. ${u(this, n, se).call(this, e)}`;
};
se = function(e) {
  return `${this.localize.term("umbracoCommunityCleanup_usedBy")} ${u(this, n, oe).call(this, e)}`;
};
oe = function(e) {
  const t = e.uses.map((s) => u(this, n, ze).call(this, s)), i = e.totalUses - e.uses.length;
  return i > 0 && t.push(this.localize.term("umbracoCommunityCleanup_moreUses", this.localize.number(i))), t.join(", ");
};
ze = function(e) {
  const t = this.localize.term(`umbracoCommunityCleanup_useKind${e.kind}`), i = e.isTrashed ? `${t}, ${this.localize.term("umbracoCommunityCleanup_inRecycleBin")}` : t;
  return `${Ve(e.name)} (${i})`;
};
z = function(e, t) {
  switch (e) {
    case "NotFound":
      return this.localize.term("umbracoCommunityCleanup_statusNotFound");
    case "NotAllowed":
      return this.localize.term("umbracoCommunityCleanup_statusNotAllowed");
    case "NotListed":
      return this.localize.term("umbracoCommunityCleanup_mediaStatusNotListed");
    case "HasItemsBelow":
      return this.localize.term("umbracoCommunityCleanup_mediaStatusHasItemsBelow");
    case "InUse":
      return this.localize.term("umbracoCommunityCleanup_mediaStatusInUse");
    case "MoveRefused":
      return this.localize.term("umbracoCommunityCleanup_mediaStatusMoveRefused");
    case "ReferencedByTrashedItem":
      return this.localize.term("umbracoCommunityCleanup_statusReferencedByTrashedItem");
    default:
      return this.failedText(t);
  }
};
xe = function() {
  return [
    {
      name: this.localize.term("umbracoCommunityCleanup_mediaColumnPreview"),
      alias: $e,
      elementName: "umbraco-community-cleanup-media-preview-cell",
      width: "80px"
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_columnName"),
      alias: j,
      elementName: "umbraco-community-cleanup-media-name-cell",
      allowSorting: !0
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_mediaColumnFileType"),
      alias: Fe,
      allowSorting: !0,
      width: "130px"
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_mediaColumnFileSize"),
      alias: Ae,
      allowSorting: !0,
      width: "120px",
      align: "right"
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_mediaColumnDateAdded"),
      alias: Ee,
      allowSorting: !0,
      width: "175px"
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_mediaColumnAddedBy"),
      alias: De,
      allowSorting: !0,
      width: "200px"
    }
  ];
};
f.styles = [
  je,
  J`
      .table-scroll umbraco-community-cleanup-table {
        min-width: max(100%, 1140px);
      }

      @container ${Je} {
        .table-scroll umbraco-community-cleanup-table {
          min-width: max(100%, 1000px);
        }
      }
    `
];
g([
  C()
], f.prototype, "_options", 2);
g([
  C()
], f.prototype, "_folderId", 2);
g([
  C()
], f.prototype, "_fileType", 2);
g([
  C()
], f.prototype, "_addedById", 2);
g([
  C()
], f.prototype, "_addedFrom", 2);
g([
  C()
], f.prototype, "_addedTo", 2);
g([
  C()
], f.prototype, "_hideUsedOnlyByTrashedItems", 2);
f = g([
  ee("umbraco-community-cleanup-unused-media-workspace")
], f);
const bt = f;
export {
  f as UnusedMediaWorkspaceElement,
  bt as default
};
//# sourceMappingURL=unused-media-workspace.element-DJwwXUhs.js.map
