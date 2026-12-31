import { html as m, css as p, customElement as c } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement as d } from "@umbraco-cms/backoffice/lit-element";
import { C as _ } from "./bundle.manifests-CduJ_S81.js";
import "@umbraco-cms/backoffice/menu";
var v = Object.getOwnPropertyDescriptor, l = (e) => {
  throw TypeError(e);
}, f = (e, t, a, u) => {
  for (var r = u > 1 ? void 0 : u ? v(t, a) : t, s = e.length - 1, i; s >= 0; s--)
    (i = e[s]) && (r = i(r) || r);
  return r;
}, h = (e, t, a) => t.has(e) || l("Cannot " + a), C = (e, t, a) => (h(e, t, "read from private field"), a ? a.call(e) : t.get(e)), y = (e, t, a) => t.has(e) ? l("Cannot add the same private member more than once") : t instanceof WeakSet ? t.add(e) : t.set(e, a), o;
let n = class extends d {
  constructor() {
    super(...arguments), y(this, o, (e) => e.alias === _);
  }
  render() {
    return m`
      <umb-extension-slot type="menu" default-element="umb-menu" .filter=${C(this, o)}></umb-extension-slot>
    `;
  }
};
o = /* @__PURE__ */ new WeakMap();
n.styles = [
  p`
      :host {
        display: block;
        padding-top: var(--uui-size-space-5);
      }
    `
];
n = f([
  c("umbraco-community-cleanup-sidebar-menu")
], n);
const g = n;
export {
  n as UmbracoCommunityCleanupSidebarMenuElement,
  g as default
};
//# sourceMappingURL=sidebar-menu.element-iN9tCBoW.js.map
