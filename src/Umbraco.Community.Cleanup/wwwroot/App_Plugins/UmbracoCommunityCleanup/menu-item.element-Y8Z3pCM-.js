import { html as f, property as C, state as w, customElement as E } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as b } from "@umbraco-cms/backoffice/lit-element";
import { ensureSlash as $ } from "@umbraco-cms/backoffice/router";
import { a as y } from "./bundle.manifests-C700_jr1.js";
var g = Object.defineProperty, O = Object.getOwnPropertyDescriptor, d = (t) => {
  throw TypeError(t);
}, u = (t, e, n, i) => {
  for (var a = i > 1 ? void 0 : i ? O(e, n) : e, c = t.length - 1, m; c >= 0; c--)
    (m = t[c]) && (a = (i ? m(e, n, a) : m(a)) || a);
  return i && a && g(e, n, a), a;
}, _ = (t, e, n) => e.has(t) || d("Cannot " + n), l = (t, e, n) => (_(t, e, "read from private field"), e.get(t)), h = (t, e, n) => e.has(t) ? d("Cannot add the same private member more than once") : e instanceof WeakSet ? e.add(t) : e.set(t, n), A = (t, e, n) => (_(t, e, "access private method"), n), r, p, v;
const o = `section/${y}`;
let s = class extends b {
  constructor() {
    super(...arguments), h(this, p), this._path = window.location.pathname, h(this, r, () => {
      this._path = window.location.pathname;
    });
  }
  connectedCallback() {
    super.connectedCallback(), window.addEventListener("navigationend", l(this, r)), l(this, r).call(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), window.removeEventListener("navigationend", l(this, r));
  }
  render() {
    const { label: t, icon: e, entityType: n } = this.manifest.meta, i = n ? `${o}/workspace/${n}` : o, a = A(this, p, v).call(this, n);
    return f`
      <uui-menu-item label=${this.localize.string(t)} href=${i} ?active=${a}>
        <umb-icon slot="icon" name=${e ?? ""}></umb-icon>
      </uui-menu-item>
    `;
  }
};
r = /* @__PURE__ */ new WeakMap();
p = /* @__PURE__ */ new WeakSet();
v = function(t) {
  const e = $(this._path);
  return t ? e.includes(`/${o}/workspace/${t}/`) : e.endsWith(`/${o}/`) || e.includes(`/${o}/dashboard/`);
};
u([
  C({ type: Object, attribute: !1 })
], s.prototype, "manifest", 2);
u([
  w()
], s.prototype, "_path", 2);
s = u([
  E("umbraco-community-cleanup-menu-item")
], s);
const N = s;
export {
  s as UmbracoCommunityCleanupMenuItemElement,
  N as default
};
//# sourceMappingURL=menu-item.element-Y8Z3pCM-.js.map
