import { CLEANUP_MENU_ALIAS, UNUSED_MEDIA_ENTITY_TYPE } from "../constants.js";

export const manifests: Array<UmbExtensionManifest> = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedMedia",
    name: "Unused Media Menu Item",
    element: () => import("../section/menu-item.element.js"),
    weight: 500,
    meta: {
      label: "#umbracoCommunityCleanup_unusedMedia",
      icon: "icon-pictures-alt-2",
      entityType: UNUSED_MEDIA_ENTITY_TYPE,
      menus: [CLEANUP_MENU_ALIAS],
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Media",
      },
    ],
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnusedMedia",
    name: "Unused Media Workspace",
    element: () => import("./unused-media-workspace.element.js"),
    meta: {
      entityType: UNUSED_MEDIA_ENTITY_TYPE,
    },
  },
];
