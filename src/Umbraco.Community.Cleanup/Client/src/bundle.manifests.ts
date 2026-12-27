import { manifests as entrypoints } from "./entrypoints/manifest.js";
import { manifests as section } from "./section/manifest.js";
import { manifests as unusedMedia } from "./unused-media/manifest.js";
import { manifests as unusedDataTypes } from "./unused-data-types/manifest.js";
import { manifests as unpublishedPages } from "./unpublished-pages/manifest.js";
import { manifests as unusedDictionaryItems } from "./unused-dictionary-items/manifest.js";
import { manifests as unusedProperties } from "./unused-properties/manifest.js";

const localizations: Array<UmbExtensionManifest> = [
  {
    type: "localization",
    alias: "Umbraco.Community.Cleanup.Localization.En",
    name: "Cleanup English",
    meta: {
      culture: "en",
    },
    js: () => import("./lang/en.js"),
  },
];

export const manifests: Array<UmbExtensionManifest> = [
  ...entrypoints,
  ...localizations,
  ...section,
  ...unusedMedia,
  ...unusedDataTypes,
  ...unpublishedPages,
  ...unusedDictionaryItems,
  ...unusedProperties,
];
