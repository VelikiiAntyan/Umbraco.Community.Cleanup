import dataTypes from "./en/data-types.js";
import dictionaryItems from "./en/dictionary-items.js";
import media from "./en/media.js";
import overview from "./en/overview.js";
import properties from "./en/properties.js";
import shared from "./en/shared.js";
import unpublishedPages from "./en/unpublished-pages.js";

export default {
  umbracoCommunityCleanup: {
    ...shared,
    ...overview,
    ...dataTypes,
    ...media,
    ...unpublishedPages,
    ...dictionaryItems,
    ...properties,
  },
};
