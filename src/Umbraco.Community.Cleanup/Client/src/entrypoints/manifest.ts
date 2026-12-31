import * as entrypoint from "./entrypoint.js";

export const manifests: Array<UmbExtensionManifest> = [
  {
    name: "Umbraco Community Cleanup Entrypoint",
    alias: "Umbraco.Community.Cleanup.Entrypoint",
    type: "backofficeEntryPoint",
    // Not a file of its own: one that loads late would let a tab send its requests before the client has its address
    js: entrypoint,
  },
];
