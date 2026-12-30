const s = [
  {
    name: "Umbraco Community Cleanup Entrypoint",
    alias: "Umbraco.Community.Cleanup.Entrypoint",
    type: "backofficeEntryPoint",
    js: () => import("./entrypoint-n0xWoSkW.js")
  }
], n = "Umbraco.Community.Cleanup.Section", u = "cleanup", e = "Umbraco.Community.Cleanup.Menu", a = "cleanup-unused-data-types", t = "cleanup-unused-media", i = "cleanup-unpublished-pages", m = "cleanup-unused-dictionary-items", o = "cleanup-unused-properties", d = "https://github.com/VelikiiAntyan/Umbraco.Community.Cleanup/issues/new/choose", b = [10, 50, 100], E = 10, I = 30, _ = 1, c = [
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
    element: () => import("./sidebar-menu.element-CLKNs3F2.js"),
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
    element: () => import("./menu-item.element-DtgIwR84.js"),
    weight: 600,
    meta: {
      label: "#umbracoCommunityCleanup_overview",
      icon: "icon-layout-grid",
      menus: [e]
    }
  },
  {
    type: "dashboard",
    alias: "Umbraco.Community.Cleanup.Dashboard",
    name: "Cleanup Overview Dashboard",
    element: () => import("./cleanup-overview.element-BHZ3ZZEj.js"),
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
], p = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedMedia",
    name: "Unused Media Menu Item",
    element: () => import("./menu-item.element-DtgIwR84.js"),
    weight: 500,
    meta: {
      label: "#umbracoCommunityCleanup_unusedMedia",
      icon: "icon-pictures-alt-2",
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
    element: () => import("./unused-media-workspace.element-C2J5bZ9Q.js"),
    meta: {
      entityType: t
    }
  }
], l = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedDataTypes",
    name: "Unused Data Types Menu Item",
    element: () => import("./menu-item.element-DtgIwR84.js"),
    weight: 100,
    meta: {
      label: "#umbracoCommunityCleanup_unusedDataTypes",
      icon: "icon-autofill",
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
    element: () => import("./unused-data-types-workspace.element-BAzIoSg7.js"),
    meta: {
      entityType: a
    }
  }
], r = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnpublishedPages",
    name: "Unpublished Pages Menu Item",
    element: () => import("./menu-item.element-DtgIwR84.js"),
    weight: 400,
    meta: {
      label: "#umbracoCommunityCleanup_unpublishedPages",
      icon: "icon-document-dashed-line",
      entityType: i,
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
    element: () => import("./unpublished-pages-workspace.element-fG2Uj1hI.js"),
    meta: {
      entityType: i
    }
  }
], y = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedDictionaryItems",
    name: "Unused Dictionary Items Menu Item",
    element: () => import("./menu-item.element-DtgIwR84.js"),
    weight: 300,
    meta: {
      label: "#umbracoCommunityCleanup_unusedDictionaryItems",
      icon: "icon-book-alt",
      entityType: m,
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
    element: () => import("./unused-dictionary-items-workspace.element-B3whPE-Z.js"),
    meta: {
      entityType: m
    }
  }
], U = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedProperties",
    name: "Unused Properties Menu Item",
    element: () => import("./menu-item.element-DtgIwR84.js"),
    weight: 200,
    meta: {
      label: "#umbracoCommunityCleanup_unusedProperties",
      icon: "icon-brackets",
      entityType: o,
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
    element: () => import("./unused-properties-workspace.element-DNEAmck3.js"),
    meta: {
      entityType: o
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
    js: () => import("./en-B_ABF6QC.js")
  }
], T = [
  ...s,
  ...C,
  ...c,
  ...p,
  ...l,
  ...r,
  ...y,
  ...U
];
export {
  e as C,
  E as D,
  d as N,
  b as P,
  a as U,
  u as a,
  o as b,
  m as c,
  i as d,
  t as e,
  _ as f,
  I as g,
  T as m
};
//# sourceMappingURL=bundle.manifests-CpN8ya2P.js.map
