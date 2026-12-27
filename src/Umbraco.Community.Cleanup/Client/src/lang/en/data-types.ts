export default {
  unusedDataTypes: "Unused data types",
  unusedDataTypesDescription: "Data types that no property and no collection uses. They have no recycle bin, so Delete is final.",
  columnEditor: "Editor",
  columnEditorUi: "Editor UI",
  columnFolder: "Folder",
  columnLastSaved: "Last saved",
  filterEditor: "Editor",
  filterCreatedFrom: "Created from",
  filterCreatedTo: "Created to",
  dataTypesUnit: (count: number) => (count === 1 ? "data type" : "data types"),
  dataTypesDeletedMessage: (count: number, shown: string) =>
    count === 1 ? "1 data type" : `${shown} data types`,
  dataTypesEmpty: "No unused data types found.",
  dataTypesEmptyFiltered: "No unused data types match the filters.",
  deleteDataTypesHeadline: "Delete data types",
  deleteDataTypesText: (count: number, shown: string) =>
    count === 1
      ? "Delete this data type for good? Data types have no recycle bin."
      : `Delete these ${shown} data types for good? Data types have no recycle bin.`,
  notDeletedDataTypesHeadline: (count: number, shown: string) =>
    count === 1 ? "1 data type was not deleted" : `${shown} data types were not deleted`,
  statusInUse: "it is in use",
  statusProtected: "Umbraco needs it",
};
