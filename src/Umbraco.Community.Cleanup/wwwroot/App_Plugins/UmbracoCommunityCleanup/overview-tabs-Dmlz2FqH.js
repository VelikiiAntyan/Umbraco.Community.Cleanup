import { d as e, p as o, a as t, b as i, m as n, c as T, e as d, f as E, h as l, i as r, j as _, s, y as U, k as u, l as A, n as y } from "./tab-icon.element-CybjBUot.js";
import { U as I, b as c, c as m, d as g, e as p, D as P, f as D, g as N } from "./bundle.manifests-6wgfvcQs.js";
const a = { skip: 0, take: P }, h = {
  [p]: {
    icon: n,
    loadTotal: () => A({
      query: {
        ...a,
        addedTo: s(y(N)),
        hideUsedOnlyByTrashedItems: !0
      }
    }),
    loadAnalysis: () => u(),
    changeUnitTerm: "umbracoCommunityCleanup_mediaFileUnit"
  },
  [g]: {
    icon: i,
    loadTotal: () => _({
      query: {
        ...a,
        lastEditedTo: s(U(D)),
        hidePagesWithPublishedPagesBelow: !0
      }
    }),
    loadAnalysis: () => r(),
    changeUnitTerm: "umbracoCommunityCleanup_pagesUnit"
  },
  [m]: {
    icon: t,
    loadTotal: () => l({ query: a })
  },
  [c]: {
    icon: o,
    loadTotal: () => E({ query: { ...a, hasValues: !1, hideCustomEditor: !0 } }),
    loadAnalysis: () => d(),
    changeUnitTerm: "umbracoCommunityCleanup_propertiesUnit"
  },
  [I]: {
    icon: e,
    loadTotal: () => T({ query: a })
  }
};
export {
  h as O
};
//# sourceMappingURL=overview-tabs-Dmlz2FqH.js.map
