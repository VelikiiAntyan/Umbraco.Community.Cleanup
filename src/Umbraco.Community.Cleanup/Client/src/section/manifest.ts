import { CLEANUP_MENU_ALIAS, CLEANUP_SECTION_ALIAS, CLEANUP_SECTION_PATHNAME } from "../constants.js";

export const manifests: Array<UmbExtensionManifest> = [
  {
    type: "section",
    alias: CLEANUP_SECTION_ALIAS,
    name: "Cleanup Section",
    weight: 100,
    meta: {
      label: "#umbracoCommunityCleanup_section",
      pathname: CLEANUP_SECTION_PATHNAME,
    },
  },
  {
    type: "sectionSidebarApp",
    alias: "Umbraco.Community.Cleanup.SectionSidebarApp",
    name: "Cleanup Sidebar Menu",
    element: () => import("./sidebar-menu.element.js"),
    conditions: [
      {
        alias: "Umb.Condition.SectionAlias",
        match: CLEANUP_SECTION_ALIAS,
      },
    ],
  },
  {
    type: "menu",
    alias: CLEANUP_MENU_ALIAS,
    name: "Cleanup Menu",
  },
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.Overview",
    name: "Cleanup Overview Menu Item",
    element: () => import("./menu-item.element.js"),
    weight: 600,
    meta: {
      label: "#umbracoCommunityCleanup_overview",
      icon: "icon-layout-grid",
      menus: [CLEANUP_MENU_ALIAS],
    },
  },
  {
    type: "dashboard",
    alias: "Umbraco.Community.Cleanup.Dashboard",
    name: "Cleanup Overview Dashboard",
    element: () => import("./cleanup-overview.element.js"),
    meta: {
      label: "#umbracoCommunityCleanup_overview",
      pathname: "overview",
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionAlias",
        match: CLEANUP_SECTION_ALIAS,
      },
    ],
  },
];
