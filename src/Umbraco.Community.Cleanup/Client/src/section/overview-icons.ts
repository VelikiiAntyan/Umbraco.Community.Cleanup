import { svg } from "@umbraco-cms/backoffice/external/lit";

// Classes: "paper" is the white part, "faded" the dashed part that nothing uses, "solid" is filled with the line colour, "tile" with the pink of the tile

/** Four cards, the last one is empty */
export const overviewIcon = svg`
  <rect class="paper" x="3.5" y="3.5" width="11" height="11" rx="3" />
  <rect class="paper" x="17.5" y="3.5" width="11" height="11" rx="3" />
  <rect class="paper" x="3.5" y="17.5" width="11" height="11" rx="3" />
  <rect class="faded" x="17.5" y="17.5" width="11" height="11" rx="3" />
`;

/** A text field and a switch */
export const dataTypesIcon = svg`
  <rect class="paper" x="3" y="5" width="26" height="10" rx="3" />
  <path d="M8 8v4" />
  <path class="faded" d="M12 10h11" />
  <rect class="paper" x="3" y="19" width="15" height="8" rx="4" />
  <circle class="solid" cx="7.2" cy="23" r="1.9" />
  <path class="faded" d="M22.5 23h6" />
`;

/** A photo in front of an empty frame */
export const mediaIcon = svg`
  <path class="faded" d="M9 8V7a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3" />
  <rect class="paper" x="3" y="9.5" width="21" height="18" rx="3" />
  <circle class="solid" cx="8.7" cy="15" r="1.6" />
  <path d="m4 24.5 5.2-4.4 3.6 3 4.7-5.1 6 6" />
`;

/** A page with a "not public" sign */
export const pagesIcon = svg`
  <path class="paper" d="M8 3h10l7 7v16a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" />
  <path d="M18 3v5a2 2 0 0 0 2 2h5" />
  <path class="faded" d="M9.5 14.5h9M9.5 19h5" />
  <circle class="tile" cx="23" cy="23.5" r="5.5" />
  <path d="m19.4 27.1 7.2-7.2" />
`;

/** An open book with a letter and an empty page */
export const dictionaryIcon = svg`
  <path class="paper" d="M16 8.5C13.5 6.3 9 5.5 3.5 5.8V25c5.5-.3 10 .5 12.5 2.7Z" />
  <path class="paper" d="M16 8.5c2.5-2.2 7-3 12.5-2.7V25c-5.5-.3-10 .5-12.5 2.7Z" />
  <path d="m6.7 19.5 3-8.5 3 9M7.7 16.7l4 .6" />
  <path class="faded" d="M20 13.5c1.5-.6 3-.9 4.8-1M20 18.5c1.5-.6 3-.9 4.8-1" />
`;

/** Braces around an empty field */
export const propertiesIcon = svg`
  <rect class="paper faded" x="9.5" y="11" width="13" height="10" rx="2.5" />
  <path d="M9 4.5H8a3 3 0 0 0-3 3V13a3 3 0 0 1-2.5 3A3 3 0 0 1 5 19v5.5a3 3 0 0 0 3 3h1" />
  <path d="M23 4.5h1a3 3 0 0 1 3 3V13a3 3 0 0 0 2.5 3 3 3 0 0 0-2.5 3v5.5a3 3 0 0 1-3 3h-1" />
`;
