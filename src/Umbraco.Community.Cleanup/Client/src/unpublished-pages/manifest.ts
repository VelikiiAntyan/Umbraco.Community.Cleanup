import { CLEANUP_MENU_ALIAS, UNPUBLISHED_PAGES_ENTITY_TYPE } from "../constants.js";

export const manifests: Array<UmbExtensionManifest> = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnpublishedPages",
    name: "Unpublished Pages Menu Item",
    element: () => import("../section/menu-item.element.js"),
    weight: 400,
    meta: {
      label: "#umbracoCommunityCleanup_unpublishedPages",
      icon: "icon-document-dashed-line",
      entityType: UNPUBLISHED_PAGES_ENTITY_TYPE,
      menus: [CLEANUP_MENU_ALIAS],
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Content",
      },
    ],
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnpublishedPages",
    name: "Unpublished Pages Workspace",
    element: () => import("./unpublished-pages-workspace.element.js"),
    meta: {
      entityType: UNPUBLISHED_PAGES_ENTITY_TYPE,
    },
  },
];
