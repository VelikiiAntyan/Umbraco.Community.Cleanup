import { html as _, css as w, property as b, state as y, customElement as g } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as C } from "@umbraco-cms/backoffice/lit-element";
import { ensureSlash as E } from "@umbraco-cms/backoffice/router";
import { a as x } from "./bundle.manifests-l8P9jnPJ.js";
import { o as $ } from "./tab-icon.element-CX9lnLos.js";
import { O } from "./overview-tabs-BAPQKlY3.js";
var k = Object.defineProperty, A = Object.getOwnPropertyDescriptor, d = (t) => {
  throw TypeError(t);
}, l = (t, e, n, a) => {
  for (var i = a > 1 ? void 0 : a ? A(e, n) : e, c = t.length - 1, m; c >= 0; c--)
    (m = t[c]) && (i = (a ? m(e, n, i) : m(i)) || i);
  return a && i && k(e, n, i), i;
}, f = (t, e, n) => e.has(t) || d("Cannot " + n), u = (t, e, n) => (f(t, e, "read from private field"), e.get(t)), h = (t, e, n) => e.has(t) ? d("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, n), I = (t, e, n) => (f(t, e, "access private method"), n), r, p, v;
const s = `section/${x}`;
let o = class extends C {
  constructor() {
    super(...arguments), h(this, p), this._path = window.location.pathname, h(this, r, () => {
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
    const { label: t, entityType: e } = this.manifest.meta, n = e ? `${s}/workspace/${e}` : s, a = e ? O[e]?.icon : $, i = I(this, p, v).call(this, e);
    return _`
      <uui-menu-item label=${this.localize.string(t)} href=${n} ?active=${i}>
        <umbraco-community-cleanup-tab-icon slot="icon" .icon=${a}></umbraco-community-cleanup-tab-icon>
      </uui-menu-item>
    `;
  }
};
r = /* @__PURE__ */ new WeakMap();
p = /* @__PURE__ */ new WeakSet();
v = function(t) {
  const e = E(this._path);
  return t ? e.includes(`/${s}/workspace/${t}/`) : e.endsWith(`/${s}/`) || e.includes(`/${s}/dashboard/`);
};
o.styles = [
  w`
      :host {
        display: block;
        container-type: inline-size;
      }

      /* No room for the arrow of an item with children: the tile stands there */
      uui-menu-item {
        --uui-menu-item-flat-structure: 1;
        font-size: 15px;
      }

      /* The tile and its margins make the item 42px high */
      umbraco-community-cleanup-tab-icon {
        --drawing-size: 22px;
        width: 30px;
        height: 30px;
        margin: 6px 4px 6px 0;
      }

      /* A side menu that the user made narrow: with the large font it cuts the longest name */
      @container (max-width: 222px) {
        uui-menu-item {
          font-size: 14px;
        }

        umbraco-community-cleanup-tab-icon {
          margin-right: 0;
        }
      }

      /* In the light theme the open item is as pink as the tile */
      uui-menu-item[active] umbraco-community-cleanup-tab-icon {
        --tile-color: #fff;
      }
    `
];
l([
  b({ type: Object, attribute: !1 })
], o.prototype, "manifest", 2);
l([
  y()
], o.prototype, "_path", 2);
o = l([
  g("umbraco-community-cleanup-menu-item")
], o);
const U = o;
export {
  o as UmbracoCommunityCleanupMenuItemElement,
  U as default
};
//# sourceMappingURL=menu-item.element-4Ydqid4f.js.map
