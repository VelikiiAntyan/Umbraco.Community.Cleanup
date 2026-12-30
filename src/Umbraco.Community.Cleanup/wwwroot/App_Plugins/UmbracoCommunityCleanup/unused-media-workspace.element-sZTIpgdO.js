import { css as J, property as x, customElement as ee, nothing as O, html as _, state as b, query as he } from "@umbraco-cms/backoffice/external/lit";
import { formatBytes as me } from "@umbraco-cms/backoffice/utils";
import { l as Re, o as Ne, k as ke, w as le, r as de, m as Pe, j as Le, q as Se, t as We, u as He, v as qe, x as Ye, s as Ge, z as Ke } from "./tab-icon.element-BpcrKapV.js";
import { C as Xe, s as Ze, p as je, i as Qe, c as Ve, n as Je } from "./list-workspace-base-GSkvM3yb.js";
import { g as pe } from "./bundle.manifests-KJ5jxW08.js";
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
  x({ attribute: !1 })
], U.prototype, "column", 2);
E([
  x({ attribute: !1 })
], U.prototype, "item", 2);
E([
  x({ attribute: !1 })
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
}, te = (e, t, i) => t.has(e) || ye("Cannot " + i), d = (e, t, i) => (te(e, t, "read from private field"), i ? i.call(e) : t.get(e)), I = (e, t, i) => t.has(e) ? ye("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, i), Y = (e, t, i, s) => (te(e, t, "write to private field"), t.set(e, i), i), v = (e, t, i) => (te(e, t, "access private method"), i), z, D, R, h, ie, fe, ve, be, Ce, p, A, we, ae, ge;
const ot = "icon-picture", nt = 200, G = 360, ue = 300, k = 12, F = 8;
let ce = () => {
}, y = class extends _e {
  constructor() {
    super(...arguments), I(this, h), this._isOpen = !1, this._isLoaded = !1, I(this, z), I(this, D, 0), I(this, R, 0), I(this, p, () => {
      window.clearTimeout(d(this, z)), window.removeEventListener("scroll", d(this, p), { capture: !0 }), window.removeEventListener("keydown", d(this, A), { capture: !0 }), this._isOpen = !1;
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
    const t = v(this, h, we).call(this, e);
    if (!e.fileUrl)
      return _`<div class="preview">${t}</div>`;
    const i = this.localize.term("umbracoCommunityCleanup_mediaOpenFile", e.name);
    return v(this, h, ae).call(this, e) && !!e.previewUrl ? _`
      <a
        class="preview"
        href=${e.fileUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label=${i}
        @pointerenter=${v(this, h, fe)}
        @pointerleave=${d(this, p)}
        @focus=${v(this, h, ve)}
        @blur=${d(this, p)}
        @click=${d(this, p)}>
        ${t}
      </a>
      ${v(this, h, ge).call(this, e)}
    ` : _`
        <a class="preview" href=${e.fileUrl} target="_blank" rel="noopener noreferrer" title=${i} aria-label=${i}>
          ${t}
        </a>
      `;
  }
};
z = /* @__PURE__ */ new WeakMap();
D = /* @__PURE__ */ new WeakMap();
R = /* @__PURE__ */ new WeakMap();
h = /* @__PURE__ */ new WeakSet();
ie = function() {
  window.clearTimeout(d(this, z)), Y(this, z, window.setTimeout(() => v(this, h, be).call(this), nt));
};
fe = function(e) {
  e.pointerType !== "touch" && v(this, h, ie).call(this);
};
ve = function() {
  this._preview?.matches(":focus-visible") && v(this, h, ie).call(this);
};
be = async function() {
  const e = this.shadowRoot?.querySelector(".preview img");
  if (!e?.complete || !this._preview)
    return;
  ce(), ce = d(this, p);
  const t = e.naturalWidth || G, i = e.naturalHeight || ue, s = Math.min(G / t, ue / i);
  Y(this, D, Math.round(t * s)), Y(this, R, Math.round(i * s)), this._isLoaded = !1, this._isOpen = !0, await this.updateComplete, !(!this._isOpen || !this._large) && (this._large.showPopover(), v(this, h, Ce).call(this, this._preview, this._large), window.addEventListener("scroll", d(this, p), { capture: !0, passive: !0 }), window.addEventListener("keydown", d(this, A), { capture: !0 }));
};
Ce = function(e, t) {
  const i = e.getBoundingClientRect(), { offsetWidth: s, offsetHeight: a } = t, l = i.right + k + s <= window.innerWidth - F ? i.right + k : i.left - k - s, m = i.top + i.height / 2 - a / 2, N = Math.min(m, window.innerHeight - a - F);
  t.style.left = `${Math.max(F, l)}px`, t.style.top = `${Math.max(F, N)}px`;
};
p = /* @__PURE__ */ new WeakMap();
A = /* @__PURE__ */ new WeakMap();
we = function(e) {
  if (!v(this, h, ae).call(this, e))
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
          ${e.fileSize ? _`<div>${me(e.fileSize, { culture: this.localize.lang() })}</div>` : O}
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
  x({ attribute: !1 })
], y.prototype, "column", 2);
w([
  x({ attribute: !1 })
], y.prototype, "item", 2);
w([
  x({ attribute: !1 })
], y.prototype, "value", 2);
w([
  b()
], y.prototype, "_failedThumbnailUrl", 2);
w([
  b()
], y.prototype, "_isOpen", 2);
w([
  b()
], y.prototype, "_isLoaded", 2);
w([
  he(".preview")
], y.prototype, "_preview", 2);
w([
  he(".large")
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
}, Ie = (e, t, i) => t.has(e) || Te("Cannot " + i), c = (e, t, i) => (Ie(e, t, "read from private field"), i ? i.call(e) : t.get(e)), M = (e, t, i) => t.has(e) ? Te("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, i), u = (e, t, i) => (Ie(e, t, "access private method"), i), T, K, X, Z, n, j, Q, Oe, Ue, xe, Me, se, oe, Be, B, ze;
const $e = "Preview", V = "Name", Fe = "FileType", Ae = "FileSize", Ee = "DateAdded", De = "AddedBy", dt = "icon-picture", ut = 5, ct = -1, P = "folder", L = "fileType", S = "addedFrom", W = "addedTo", H = "addedBy", q = "showUsedOnlyInRecycleBin";
let f = class extends Xe {
  constructor() {
    super(), M(this, n), this.section = "media", this._folderId = "", this._fileType = "", this._addedById = "", this._addedFrom = "", this._addedTo = "", this._hideUsedOnlyByTrashedItems = !0, M(this, T, Re(pe)), M(this, K, () => Le()), M(this, X, () => Se({ query: { timeZoneId: We() } })), M(this, Z, () => He()), this._orderBy = V;
  }
  async loadFilterOptions() {
    const e = await this.requestFilterOptions(Ne({ query: c(this, n, j) }));
    e && (this._options = e, this.onFilterOptionsLoaded());
  }
  reconcileFilters() {
    const e = (this._options?.folders ?? []).map((m) => String(m.id)), t = (this._options?.fileTypes ?? []).map((m) => m.name), i = (this._options?.addedBy ?? []).map((m) => String(m.id)), s = this.keepOption(this._folderId, e), a = this.keepOption(this._fileType, t), r = this.keepOption(this._addedById, i), l = s !== this._folderId || a !== this._fileType || r !== this._addedById;
    return this._folderId = s, this._fileType = a, this._addedById = r, l;
  }
  fetchPage(e, t) {
    const i = {
      ...c(this, n, j),
      skip: e,
      take: t,
      orderBy: this._orderBy,
      orderDescending: this._orderDescending
    };
    return this.request(ke({ query: i }));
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
        { columnAlias: V, value: { media: e, reason: this.reasonOf(e.id) } },
        { columnAlias: Fe, value: e.fileType },
        { columnAlias: Ae, value: u(this, n, Q).call(this, e.fileSize) },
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
    this._folderId && e.set(P, this._folderId), this._fileType && e.set(L, this._fileType), le(e, S, this._addedFrom), le(e, W, this._addedTo, c(this, T)), this._addedById && e.set(H, this._addedById), this._hideUsedOnlyByTrashedItems || e.set(q, "true");
  }
  readFilterState(e) {
    this._folderId = this.readNumberParam(e, P), this._fileType = e.get(L) ?? "", this._addedFrom = de(e, S), this._addedTo = de(e, W, c(this, T)), this._addedById = this.readNumberParam(e, H), this._hideUsedOnlyByTrashedItems = e.get(q) !== "true";
  }
  resetFilters() {
    this._folderId = "", this._fileType = "", this._addedById = "", this._addedFrom = "", this._addedTo = c(this, T), this._hideUsedOnlyByTrashedItems = !0;
  }
  get filters() {
    const e = this._options?.hasMoreFolders ? this.localize.term("umbracoCommunityCleanup_mediaFilterFolderNote") : void 0;
    return [
      {
        type: "select",
        key: P,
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
        onChange: (t) => this._folderId = t
      },
      {
        type: "select",
        key: L,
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
        key: S,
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
      icon: Pe,
      headline: this.localize.term("umbracoCommunityCleanup_unusedMedia"),
      description: this.localize.term("umbracoCommunityCleanup_unusedMediaDescription"),
      unitText: (e, t) => this.localize.term("umbracoCommunityCleanup_mediaUnit", e, u(this, n, Q).call(this, Math.round(t))),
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
      columns: c(this, n, ze),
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
j = function() {
  return {
    folderId: this._folderId ? Number(this._folderId) : void 0,
    fileType: this._fileType || void 0,
    addedFrom: this._addedFrom ? Ke(this._addedFrom) : void 0,
    addedTo: this._addedTo ? Ge(this._addedTo) : void 0,
    addedById: this._addedById ? Number(this._addedById) : void 0,
    hideUsedOnlyByTrashedItems: this._hideUsedOnlyByTrashedItems
  };
};
Q = function(e) {
  return e == null ? "" : me(e, { culture: this.localize.lang() });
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
      const C = i.get(o), $ = this.nameOf(o, C?.name);
      if (!C) {
        a.push({ id: o, name: $, reason: u(this, n, B).call(this, "NotFound") });
        continue;
      }
      if (C.status !== "CanMove") {
        a.push({
          id: o,
          name: $,
          reason: u(this, n, xe).call(this, C),
          shortReason: u(this, n, B).call(this, C.status)
        });
        continue;
      }
      if (C.isMoveBlocked) {
        l++, a.push({
          id: o,
          name: $,
          reason: u(this, n, Me).call(this, C),
          shortReason: this.localize.term("umbracoCommunityCleanup_moveBlocked")
        });
        continue;
      }
      const re = [];
      C.totalUses > 0 && (r++, re.push({ level: "warning", text: u(this, n, se).call(this, C) })), s.push({ id: o, name: $, notes: re });
    }
    const m = [];
    r > 0 && m.push({
      level: "warning",
      text: this.countTerm("umbracoCommunityCleanup_mediaUsedOnlyInRecycleBinWarning", r)
    }), l > 0 && m.push({
      level: "warning",
      text: this.countTerm("umbracoCommunityCleanup_mediaMoveRefusedWarning", l)
    });
    const N = s.length > 0 ? this.countTerm("umbracoCommunityCleanup_mediaMoveText", s.length) : this.localize.term("umbracoCommunityCleanup_mediaNothingToMove");
    if (!await this.confirmItems({
      verb: "move",
      headline: this.localize.term("umbracoCommunityCleanup_mediaMoveHeadline"),
      text: N,
      warnings: m,
      willProcess: s,
      willNotProcess: a,
      confirmLabel: this.localize.term("umbracoCommunityCleanup_moveToRecycleBin")
    }))
      return;
    const ne = s.map((o) => o.id);
    await this.processItems({
      verb: "move",
      parts: Ze(ne, je(ne.length, ut)),
      skipped: a,
      send: (o) => Ye({ body: { ids: o } }),
      readResult: (o) => ({
        id: o.id,
        name: this.nameOf(o.id, o.name),
        reason: o.status === "MovedToRecycleBin" ? void 0 : u(this, n, B).call(this, o.status, o.message)
      }),
      doneHeadline: this.localize.term("umbracoCommunityCleanup_movedHeadline"),
      doneMessage: (o) => this.countTerm("umbracoCommunityCleanup_mediaMovedMessage", o),
      failedHeadline: (o) => this.countTerm("umbracoCommunityCleanup_mediaNotMovedHeadline", o)
    });
  });
};
xe = function(e) {
  const t = u(this, n, B).call(this, e.status);
  return e.status !== "InUse" || e.uses.length === 0 ? t : `${t}: ${u(this, n, oe).call(this, e)}`;
};
Me = function(e) {
  const t = this.localize.term("umbracoCommunityCleanup_moveBlocked");
  return e.uses.length === 0 ? t : `${t}. ${u(this, n, se).call(this, e)}`;
};
se = function(e) {
  return `${this.localize.term("umbracoCommunityCleanup_usedBy")} ${u(this, n, oe).call(this, e)}`;
};
oe = function(e) {
  const t = e.uses.map((s) => u(this, n, Be).call(this, s)), i = e.totalUses - e.uses.length;
  return i > 0 && t.push(this.localize.term("umbracoCommunityCleanup_moreUses", this.localize.number(i))), t.join(", ");
};
Be = function(e) {
  const i = `${this.localize.term(`umbracoCommunityCleanup_useKind${e.kind}`)}: ${Qe(e.name)}`;
  return e.isTrashed ? `${i} (${this.localize.term("umbracoCommunityCleanup_inRecycleBin")})` : i;
};
B = function(e, t) {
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
ze = function() {
  return [
    {
      name: this.localize.term("umbracoCommunityCleanup_mediaColumnPreview"),
      alias: $e,
      elementName: "umbraco-community-cleanup-media-preview-cell",
      width: "80px"
    },
    {
      name: this.localize.term("umbracoCommunityCleanup_columnName"),
      alias: V,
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
  Ve,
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
  b()
], f.prototype, "_options", 2);
g([
  b()
], f.prototype, "_folderId", 2);
g([
  b()
], f.prototype, "_fileType", 2);
g([
  b()
], f.prototype, "_addedById", 2);
g([
  b()
], f.prototype, "_addedFrom", 2);
g([
  b()
], f.prototype, "_addedTo", 2);
g([
  b()
], f.prototype, "_hideUsedOnlyByTrashedItems", 2);
f = g([
  ee("umbraco-community-cleanup-unused-media-workspace")
], f);
const Ct = f;
export {
  f as UnusedMediaWorkspaceElement,
  Ct as default
};
//# sourceMappingURL=unused-media-workspace.element-sZTIpgdO.js.map
