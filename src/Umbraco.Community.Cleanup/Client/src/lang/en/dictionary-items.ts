export default {
  unusedDictionaryItems: "Unused dictionary items",
  dictionaryDescription: "Items whose keys are not found in the site's code, views or backoffice labels. Delete is final, so check each one first.",
  dictionaryColumnKey: "Key",
  dictionaryColumnParent: "Parent",
  dictionaryColumnItemsBelow: "Items below",
  dictionaryFilterKey: "Search by key",
  dictionaryFilterHasItemsBelow: "Has items below",
  dictionaryFilterHasValue: "Has a value",
  dictionaryUnit: (count: number) => (count === 1 ? "dictionary item" : "dictionary items"),
  dictionaryDeletedMessage: (count: number, shown: string) =>
    count === 1 ? "1 dictionary item" : `${shown} dictionary items`,
  dictionaryEmpty: "No unused dictionary items found.",
  dictionaryEmptyFiltered: "No unused dictionary items match the filters.",
  dictionaryDownload: "Download",
  dictionaryDownloadFailedHeadline: "Download failed",
  dictionaryDownloadFailedMessage: "The selected dictionary items could not be downloaded. If it happens again, look in the Umbraco log.",
  dictionaryDeleteHeadline: "Delete dictionary items",
  dictionaryDeleteText: (count: number, shown: string) =>
    count === 1
      ? "Delete this dictionary item, with the items below it, for good? Dictionary items have no recycle bin."
      : `Delete these ${shown} dictionary items, with the items below them, for good? Dictionary items have no recycle bin.`,
  dictionaryRestoreText: 'To keep a copy, cancel and click "Download". To restore an item, unzip the file and import its .udt file in Translation: use Import on Dictionary or on the item\'s old parent.',
  dictionaryItemsBelowNote: (count: number, shown: string) =>
    count === 1 ? "1 item below it is deleted with it." : `${shown} items below it are deleted with it.`,
  dictionaryNotDeletedHeadline: (count: number, shown: string) =>
    count === 1 ? "1 dictionary item was not deleted" : `${shown} dictionary items were not deleted`,
  dictionaryStatusInUse: "it or an item below it is in use",
};
