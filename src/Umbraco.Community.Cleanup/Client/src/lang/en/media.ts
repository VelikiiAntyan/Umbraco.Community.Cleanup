export default {
  unusedMedia: "Unused media",
  unusedMediaDescription: "Files that nothing used at the last check. Look through the list before you move them.",
  mediaColumnPreview: "Preview",
  mediaColumnFileType: "File type",
  mediaColumnFileSize: "File size",
  mediaColumnDateAdded: "Date added",
  mediaColumnAddedBy: "Added by",
  mediaFilterAddedFrom: "Added from",
  mediaFilterAddedTo: "Added to",
  mediaFilterAddedBy: "Added by",
  mediaFilterFileType: "File type",
  mediaFilterFolderNote: "Only the folders with the most files are here. For a smaller one, choose the folder above it.",
  mediaFilterHideUsedOnlyInRecycleBin: "Hide media used only in the recycle bin",
  mediaPreviewHint: "Click to open the file",
  mediaOpenFile: "Open the file of %0% in a new tab",
  mediaUsedOnlyInRecycleBin: "Used only in the recycle bin",
  mediaUnit: (count: number, size: string) => {
    if (count === 0) {
      return "files";
    }

    return count === 1 ? `file, ${size} can be freed` : `files, ${size} can be freed`;
  },
  mediaFileUnit: (count: number) => (count === 1 ? "file" : "files"),
  mediaEmpty: "No unused media found.",
  mediaEmptyFiltered: "No unused media match the filters.",
  mediaHiddenNew: (days: number) => `files added in the last ${days} days`,
  mediaHiddenUsedOnlyInRecycleBin: "files used only in the recycle bin",
  mediaShowHidden: "Show these files",
  mediaFirstRun: "The check reads all content and the code of the site to find files that nothing uses. It takes a few minutes.",
  mediaMoveHeadline: "Move media to the recycle bin",
  mediaMoveText: (count: number, shown: string) =>
    count === 1 ? "Move this media item to the recycle bin?" : `Move these ${shown} media items to the recycle bin?`,
  mediaNothingToMove: "None of the selected media items can be moved to the recycle bin.",
  mediaUsedOnlyInRecycleBinWarning: (count: number, shown: string) =>
    count === 1
      ? "1 of the selected items is used only in the recycle bin. If the item that uses it is restored, its image or link will be broken."
      : `${shown} of the selected items are used only in the recycle bin. If the items that use them are restored, their images or links will be broken.`,
  mediaMoveRefusedWarning: (count: number, shown: string) =>
    count === 1
      ? "1 of the selected items will not be moved: another item refers to it and the DisableDeleteWhenReferenced setting is on. Items in the recycle bin count too."
      : `${shown} of the selected items will not be moved: other items refer to them and the DisableDeleteWhenReferenced setting is on. Items in the recycle bin count too.`,
  mediaMovedMessage: (count: number, shown: string) =>
    count === 1 ? "1 media item" : `${shown} media items`,
  mediaNotMovedHeadline: (count: number, shown: string) =>
    count === 1 ? "1 media item was not moved" : `${shown} media items were not moved`,
  mediaStatusInUse: "it is in use",
  mediaStatusInUseBy: "it is in use by",
  mediaStatusNotListed: "it is not in the list of the last analysis",
  mediaStatusHasItemsBelow: "it has items below it",
  mediaStatusMoveRefused: "another item refers to it, so Umbraco refused the move",
};
