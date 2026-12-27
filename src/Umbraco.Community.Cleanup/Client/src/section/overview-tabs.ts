import {
  getUnpublishedPages,
  getUnpublishedPagesAnalysis,
  getUnusedDataTypes,
  getUnusedDictionaryItems,
  getUnusedMedia,
  getUnusedMediaAnalysis,
  getUnusedProperties,
  getUnusedPropertiesAnalysis,
} from "../api/index.js";
import type { TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { CleanupAnalysisStatus } from "../components/analysis-status.element.js";
import { daysAgo, startOfNextLocalDay, yearsAgo } from "../components/dates.js";
import {
  DEFAULT_MEDIA_AGE_IN_DAYS,
  DEFAULT_PAGE_AGE_IN_YEARS,
  DEFAULT_PAGE_SIZE,
  UNPUBLISHED_PAGES_ENTITY_TYPE,
  UNUSED_DATA_TYPES_ENTITY_TYPE,
  UNUSED_DICTIONARY_ITEMS_ENTITY_TYPE,
  UNUSED_MEDIA_ENTITY_TYPE,
  UNUSED_PROPERTIES_ENTITY_TYPE,
} from "../constants.js";
import { dataTypesIcon, dictionaryIcon, mediaIcon, pagesIcon, propertiesIcon } from "./overview-icons.js";

export interface CleanupOverviewTotal {
  total: number;
  totalFileSize?: number;
}

export interface CleanupOverviewTab {
  /** What goes into an <svg> of 32 x 32 */
  icon: TemplateResult;
  /** The total that the tab shows when it opens, so with its default filters */
  loadTotal: () => Promise<{ data?: CleanupOverviewTotal }>;
  /** Undefined for a tab without an analysis */
  loadAnalysis?: () => Promise<{ data?: CleanupAnalysisStatus }>;
  /** The dictionary key of the unit of the change since the previous analysis */
  changeUnitTerm?: string;
}

// A full page, not one item: SQL Server reuses the plan of the first request, and a plan for one row is slow on the last pages
const FIRST_PAGE = { skip: 0, take: DEFAULT_PAGE_SIZE };

export const OVERVIEW_TABS: Record<string, CleanupOverviewTab> = {
  [UNUSED_MEDIA_ENTITY_TYPE]: {
    icon: mediaIcon,
    loadTotal: () =>
      getUnusedMedia({
        query: {
          ...FIRST_PAGE,
          addedTo: startOfNextLocalDay(daysAgo(DEFAULT_MEDIA_AGE_IN_DAYS)),
          hideUsedOnlyByTrashedItems: true,
        },
      }),
    loadAnalysis: () => getUnusedMediaAnalysis(),
    changeUnitTerm: "umbracoCommunityCleanup_mediaFileUnit",
  },
  [UNPUBLISHED_PAGES_ENTITY_TYPE]: {
    icon: pagesIcon,
    loadTotal: () =>
      getUnpublishedPages({
        query: {
          ...FIRST_PAGE,
          lastEditedTo: startOfNextLocalDay(yearsAgo(DEFAULT_PAGE_AGE_IN_YEARS)),
          hidePagesWithPublishedPagesBelow: true,
        },
      }),
    loadAnalysis: () => getUnpublishedPagesAnalysis(),
    changeUnitTerm: "umbracoCommunityCleanup_pagesUnit",
  },
  [UNUSED_DICTIONARY_ITEMS_ENTITY_TYPE]: {
    icon: dictionaryIcon,
    loadTotal: () => getUnusedDictionaryItems({ query: FIRST_PAGE }),
  },
  [UNUSED_PROPERTIES_ENTITY_TYPE]: {
    icon: propertiesIcon,
    loadTotal: () => getUnusedProperties({ query: { ...FIRST_PAGE, hasValues: false, hideCustomEditor: true } }),
    loadAnalysis: () => getUnusedPropertiesAnalysis(),
    changeUnitTerm: "umbracoCommunityCleanup_propertiesUnit",
  },
  [UNUSED_DATA_TYPES_ENTITY_TYPE]: {
    icon: dataTypesIcon,
    loadTotal: () => getUnusedDataTypes({ query: FIRST_PAGE }),
  },
};
