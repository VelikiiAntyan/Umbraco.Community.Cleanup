export default {
  unusedProperties: "Unused properties",
  propertiesDescription: "Properties that no code, view or setting names. Remove deletes their values too, for good, so check each one first.",
  propertiesColumnKind: "Kind",
  propertiesColumnTabGroup: "Tab / group",
  propertiesColumnDataType: "Data type",
  propertiesColumnSavedValues: "Saved values",
  propertiesColumnLastValue: "Last value",
  propertiesKindDocument: "Document",
  propertiesKindElement: "Element",
  propertiesKindMedia: "Media",
  propertiesKindMember: "Member",
  propertiesFilterKind: "Kind",
  propertiesFilterEditor: "Data type editor",
  propertiesFilterHasSavedValues: "Has saved values",
  propertiesHideCustomEditor: "Hide properties with a custom editor",
  propertiesNoSavedValues: "None",
  propertiesCustomEditor: "Custom editor",
  propertiesCompositionOf: (count: number, shown: string) =>
    count === 1 ? "Composition of 1 type" : `Composition of ${shown} types`,
  propertiesItems: (count: number, shown: string) => (count === 1 ? "1 item" : `${shown} items`),
  propertiesItemsInBlocks: (count: number, shown: string) =>
    count === 1 ? "1 item in blocks" : `${shown} items in blocks`,
  propertiesUnit: (count: number) => (count === 1 ? "property" : "properties"),
  propertiesEmpty: "No unused properties found.",
  propertiesEmptyFiltered: "No unused properties match the filters.",
  propertiesEmptySourceCodeModels: 
    "No unused properties found. The ModelsBuilder models in the site's code name every property alias, so the properties of types that have models are never listed.",
  propertiesHiddenWithValues: "properties with saved values",
  propertiesHiddenCustomEditor: "properties with a custom editor",
  propertiesShowHidden: "Show these properties",
  propertiesFirstRun: "The check counts the saved values of every property. It takes a few minutes.",
  propertiesInMemoryModelsNotice:
    "This site builds its ModelsBuilder models at runtime (InMemoryAuto). A property that a view reads as Model.PropertyName is not found, so a property in use can be listed. Remove is turned off.",
  propertiesSourceCodeModelsNotice:
    "This site has ModelsBuilder models in its code. The models name every property alias, so the properties of types that have models are not listed.",
  propertiesDeliveryApiNotice:
    "The Delivery API is on. A headless front end can read any property without its alias appearing in the site's code. Check each property before you remove it.",
  propertiesForbiddenNotice:
    "This site forbids changes to some types (Environment Permissions). Properties of these kinds can't be removed: %0%.",
  propertiesRemoveHeadline: "Remove properties",
  propertiesRemoveText: (count: number, shown: string) =>
    count === 1
      ? "Remove this property from its type? Its values are deleted in every version of every item, for good."
      : `Remove these ${shown} properties from their types? Their values are deleted in every version of every item, for good.`,
  propertiesNoneRemovable: "None of the selected properties can be removed.",
  propertiesWithValuesWarning: (count: number, shown: string) =>
    count === 1
      ? "1 of them has values. Removing it deletes the values."
      : `${shown} of them have values. Removing them deletes the values.`,
  propertiesCustomEditorWarning: (count: number, shown: string) =>
    count === 1
      ? "1 of them has a data type with an editor that is not Umbraco's. Check that the editor does not need it."
      : `${shown} of them have a data type with an editor that is not Umbraco's. Check that the editor does not need them.`,
  propertiesReindexNote: (count: number, shown: string, typeName: string) =>
    count === 1
      ? `Umbraco re-indexes the 1 item of ${typeName}.`
      : `Umbraco re-indexes the ${shown} items of ${typeName}.`,
  propertiesValuesDirect: (count: number, shown: string) =>
    count === 1 ? "1 item has a value of its own." : `${shown} items have a value of their own.`,
  propertiesValuesInBlocks: (count: number, shown: string) =>
    count === 1
      ? "1 item has a value inside blocks at the last analysis."
      : `${shown} items have values inside blocks at the last analysis.`,
  propertiesValuesInBlocksSince: (count: number, shown: string, date: string) =>
    count === 1
      ? `1 item has a value inside blocks in versions saved since ${date}.`
      : `${shown} items have values inside blocks in versions saved since ${date}.`,
  propertiesCustomEditorNote: "Its data type has an editor that is not Umbraco's.",
  propertiesComposingTypesNote: "Also removed from the types that compose its type:",
  propertiesMoreTypes: "and %0% more",
  propertiesRemoveConfirm: "Remove",
  propertiesRemovedMessage: (count: number, shown: string) =>
    count === 1 ? "1 property" : `${shown} properties`,
  propertiesNotRemovedHeadline: (count: number, shown: string) =>
    count === 1 ? "1 property was not removed" : `${shown} properties were not removed`,
  propertiesStatusInUse: "it is in use now",
  propertiesStatusSkipped: "the site settings skip it",
};
