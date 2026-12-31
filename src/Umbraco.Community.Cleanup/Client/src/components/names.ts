import { html, nothing } from "@umbraco-cms/backoffice/external/lit";

const PATH_SEPARATOR = " / ";

/** A name inside a text without markup, in its own direction */
export function isolate(text: string) {
  return `\u2068${text}\u2069`;
}

/** The names in a path that the server sends as one text */
export function splitPath(path: string) {
  return path.split(PATH_SEPARATOR);
}

/** Each name in its own direction. As one text, the first Hebrew or Latin letter would set the order of the whole path. */
export function renderPath(names: Array<string>) {
  return html`${names.map((name, index) => html`${index > 0 ? PATH_SEPARATOR : nothing}<bdi>${name}</bdi>`)}`;
}

/** The same for a text without markup, for example a tooltip */
export function pathText(names: Array<string>) {
  return names.map(isolate).join(PATH_SEPARATOR);
}
