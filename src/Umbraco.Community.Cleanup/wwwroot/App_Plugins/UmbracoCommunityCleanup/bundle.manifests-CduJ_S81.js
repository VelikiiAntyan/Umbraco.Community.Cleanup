const o = [
  {
    name: "Umbraco Community Cleanup Entrypoint",
    alias: "Umbraco.Community.Cleanup.Entrypoint",
    type: "backofficeEntryPoint",
    js: () => import("./entrypoint-n0xWoSkW.js")
  }
], n = "Umbraco.Community.Cleanup.Section", u = "cleanup", e = "Umbraco.Community.Cleanup.Menu", a = "cleanup-unused-data-types", t = "cleanup-unused-media", m = "cleanup-unpublished-pages", i = "cleanup-unused-dictionary-items", s = "cleanup-unused-properties", b = "https://github.com/VelikiiAntyan/Umbraco.Community.Cleanup/issues/new/choose", d = [10, 50, 100], E = 10, I = 30, _ = 1, p = [
  {
    type: "section",
    alias: n,
    name: "Cleanup Section",
    weight: 100,
    meta: {
      label: "#umbracoCommunityCleanup_section",
      pathname: u
    }
  },
  {
    type: "sectionSidebarApp",
    alias: "Umbraco.Community.Cleanup.SectionSidebarApp",
    name: "Cleanup Sidebar Menu",
    element: () => import("./sidebar-menu.element-iN9tCBoW.js"),
    conditions: [
      {
        alias: "Umb.Condition.SectionAlias",
        match: n
      }
    ]
  },
  {
    type: "menu",
    alias: e,
    name: "Cleanup Menu"
  },
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.Overview",
    name: "Cleanup Overview Menu Item",
    element: () => import("./menu-item.element-BM1D4im9.js"),
    weight: 600,
    meta: {
      label: "#umbracoCommunityCleanup_overview",
      menus: [e]
    }
  },
  {
    type: "dashboard",
    alias: "Umbraco.Community.Cleanup.Dashboard",
    name: "Cleanup Overview Dashboard",
    element: () => import("./cleanup-overview.element-CZH-w5fd.js"),
    meta: {
      label: "#umbracoCommunityCleanup_overview",
      pathname: "overview"
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionAlias",
        match: n
      }
    ]
  }
], c = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedMedia",
    name: "Unused Media Menu Item",
    element: () => import("./menu-item.element-BM1D4im9.js"),
    weight: 500,
    meta: {
      label: "#umbracoCommunityCleanup_unusedMedia",
      entityType: t,
      menus: [e]
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Media"
      }
    ]
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnusedMedia",
    name: "Unused Media Workspace",
    element: () => import("./unused-media-workspace.element-DJwwXUhs.js"),
    meta: {
      entityType: t
    }
  }
], l = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedDataTypes",
    name: "Unused Data Types Menu Item",
    element: () => import("./menu-item.element-BM1D4im9.js"),
    weight: 100,
    meta: {
      label: "#umbracoCommunityCleanup_unusedDataTypes",
      entityType: a,
      menus: [e]
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Settings"
      }
    ]
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnusedDataTypes",
    name: "Unused Data Types Workspace",
    element: () => import("./unused-data-types-workspace.element-BgdBIT-p.js"),
    meta: {
      entityType: a
    }
  }
], r = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnpublishedPages",
    name: "Unpublished Pages Menu Item",
    element: () => import("./menu-item.element-BM1D4im9.js"),
    weight: 400,
    meta: {
      label: "#umbracoCommunityCleanup_unpublishedPages",
      entityType: m,
      menus: [e]
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Content"
      }
    ]
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnpublishedPages",
    name: "Unpublished Pages Workspace",
    element: () => import("./unpublished-pages-workspace.element-afYFiP7W.js"),
    meta: {
      entityType: m
    }
  }
], y = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedDictionaryItems",
    name: "Unused Dictionary Items Menu Item",
    element: () => import("./menu-item.element-BM1D4im9.js"),
    weight: 300,
    meta: {
      label: "#umbracoCommunityCleanup_unusedDictionaryItems",
      entityType: i,
      menus: [e]
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Translation"
      }
    ]
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnusedDictionaryItems",
    name: "Unused Dictionary Items Workspace",
    element: () => import("./unused-dictionary-items-workspace.element-CFsVY3x-.js"),
    meta: {
      entityType: i
    }
  }
], U = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedProperties",
    name: "Unused Properties Menu Item",
    element: () => import("./menu-item.element-BM1D4im9.js"),
    weight: 200,
    meta: {
      label: "#umbracoCommunityCleanup_unusedProperties",
      entityType: s,
      menus: [e]
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Settings"
      }
    ]
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnusedProperties",
    name: "Unused Properties Workspace",
    element: () => import("./unused-properties-workspace.element-diuKKK64.js"),
    meta: {
      entityType: s
    }
  }
], C = [
  {
    type: "localization",
    alias: "Umbraco.Community.Cleanup.Localization.En",
    name: "Cleanup English",
    meta: {
      culture: "en"
    },
    js: () => import("./en-BItF43vT.js")
  }
], T = [
  ...o,
  ...C,
  ...p,
  ...c,
  ...l,
  ...r,
  ...y,
  ...U
];
export {
  e as C,
  E as D,
  b as N,
  d as P,
  a as U,
  u as a,
  s as b,
  i as c,
  m as d,
  t as e,
  _ as f,
  I as g,
  T as m
};
//# sourceMappingURL=bundle.manifests-CduJ_S81.js.map
