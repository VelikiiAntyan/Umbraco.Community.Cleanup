import { CLEANUP_MENU_ALIAS, UNUSED_DATA_TYPES_ENTITY_TYPE } from "../constants.js";

export const manifests: Array<UmbExtensionManifest> = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedDataTypes",
    name: "Unused Data Types Menu Item",
    element: () => import("../section/menu-item.element.js"),
    weight: 100,
    meta: {
      label: "#umbracoCommunityCleanup_unusedDataTypes",
      icon: "icon-autofill",
      entityType: UNUSED_DATA_TYPES_ENTITY_TYPE,
      menus: [CLEANUP_MENU_ALIAS],
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Settings",
      },
    ],
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnusedDataTypes",
    name: "Unused Data Types Workspace",
    element: () => import("./unused-data-types-workspace.element.js"),
    meta: {
      entityType: UNUSED_DATA_TYPES_ENTITY_TYPE,
    },
  },
];
