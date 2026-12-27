import { CLEANUP_MENU_ALIAS, UNUSED_DICTIONARY_ITEMS_ENTITY_TYPE } from "../constants.js";

export const manifests: Array<UmbExtensionManifest> = [
  {
    type: "menuItem",
    alias: "Umbraco.Community.Cleanup.MenuItem.UnusedDictionaryItems",
    name: "Unused Dictionary Items Menu Item",
    element: () => import("../section/menu-item.element.js"),
    weight: 300,
    meta: {
      label: "#umbracoCommunityCleanup_unusedDictionaryItems",
      icon: "icon-book-alt",
      entityType: UNUSED_DICTIONARY_ITEMS_ENTITY_TYPE,
      menus: [CLEANUP_MENU_ALIAS],
    },
    conditions: [
      {
        alias: "Umb.Condition.SectionUserPermission",
        match: "Umb.Section.Translation",
      },
    ],
  },
  {
    type: "workspace",
    alias: "Umbraco.Community.Cleanup.Workspace.UnusedDictionaryItems",
    name: "Unused Dictionary Items Workspace",
    element: () => import("./unused-dictionary-items-workspace.element.js"),
    meta: {
      entityType: UNUSED_DICTIONARY_ITEMS_ENTITY_TYPE,
    },
  },
];
