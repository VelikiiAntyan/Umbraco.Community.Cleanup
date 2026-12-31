import { html as _, css as w, property as b, state as C, customElement as E } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as y } from "@umbraco-cms/backoffice/lit-element";
import { ensureSlash as g } from "@umbraco-cms/backoffice/router";
import { a as $ } from "./bundle.manifests-6wgfvcQs.js";
import { o as O } from "./tab-icon.element-CybjBUot.js";
import { O as I } from "./overview-tabs-Dmlz2FqH.js";
var k = Object.defineProperty, A = Object.getOwnPropertyDescriptor, d = (e) => {
  throw TypeError(e);
}, p = (e, t, n, i) => {
  for (var a = i > 1 ? void 0 : i ? A(t, n) : t, c = e.length - 1, m; c >= 0; c--)
    (m = e[c]) && (a = (i ? m(t, n, a) : m(a)) || a);
  return i && a && k(t, n, a), a;
}, f = (e, t, n) => t.has(e) || d("Cannot " + n), u = (e, t, n) => (f(e, t, "read from private field"), t.get(e)), h = (e, t, n) => t.has(e) ? d("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, n), x = (e, t, n) => (f(e, t, "access private method"), n), r, l, v;
const s = `section/${$}`;
let o = class extends y {
  constructor() {
    super(...arguments), h(this, l), this._path = window.location.pathname, h(this, r, () => {
      this._path = window.location.pathname;
    });
  }
  connectedCallback() {
    super.connectedCallback(), window.addEventListener("navigationend", u(this, r)), u(this, r).call(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), window.removeEventListener("navigationend", u(this, r));
  }
  render() {
    const { label: e, entityType: t } = this.manifest.meta, n = t ? `${s}/workspace/${t}` : s, i = t ? I[t]?.icon : O, a = x(this, l, v).call(this, t);
    return _`
      <uui-menu-item label=${this.localize.string(e)} href=${n} ?active=${a}>
        <umbraco-community-cleanup-tab-icon slot="icon" .icon=${i}></umbraco-community-cleanup-tab-icon>
      </uui-menu-item>
    `;
  }
};
r = /* @__PURE__ */ new WeakMap();
l = /* @__PURE__ */ new WeakSet();
v = function(e) {
  const t = g(this._path);
  return e ? t.includes(`/${s}/workspace/${e}/`) : t.endsWith(`/${s}/`) || t.includes(`/${s}/dashboard/`);
};
o.styles = [
  w`
      /* No room for the arrow of an item with children: the tile takes it, so the names start where they do in other sections */
      uui-menu-item {
        --uui-menu-item-flat-structure: 1;
      }

      umbraco-community-cleanup-tab-icon {
        --drawing-size: 20px;
        width: 28px;
        height: 28px;
        margin-right: 3px;
      }

      /* In the light theme the open item is as pink as the tile */
      uui-menu-item[active] umbraco-community-cleanup-tab-icon {
        --tile-color: #fff;
      }
    `
];
p([
  b({ type: Object, attribute: !1 })
], o.prototype, "manifest", 2);
p([
  C()
], o.prototype, "_path", 2);
o = p([
  E("umbraco-community-cleanup-menu-item")
], o);
const W = o;
export {
  o as UmbracoCommunityCleanupMenuItemElement,
  W as default
};
//# sourceMappingURL=menu-item.element-DdC_I8z2.js.map
