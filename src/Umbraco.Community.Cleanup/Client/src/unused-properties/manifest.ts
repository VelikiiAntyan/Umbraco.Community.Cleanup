import { CLEANUP_MENU_ALIAS, UNUSED_PROPERTIES_ENTITY_TYPE } from "../constants.js";

export const manifests: Array<UmbExtensionManifest> = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedProperties",
    name: "Unused Properties Menu Item",
    element: () => import("../section/menu-item.element.js"),
    weight: 200,
    meta: {
      label: "#umbracoCommunityCleanup_unusedProperties",
      icon: "icon-brackets",
      entityType: UNUSED_PROPERTIES_ENTITY_TYPE,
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
    alias: "Umbraco.Community.Cleanup.Workspace.UnusedProperties",
    name: "Unused Properties Workspace",
    element: () => import("./unused-properties-workspace.element.js"),
    meta: {
      entityType: UNUSED_PROPERTIES_ENTITY_TYPE,
    },
  },
];
