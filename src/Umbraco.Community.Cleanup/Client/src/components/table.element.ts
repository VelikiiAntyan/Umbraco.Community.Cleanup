import { css, customElement } from "@umbraco-cms/backoffice/external/lit";
import { UmbTableElement } from "@umbraco-cms/backoffice/components";
import { EASE, hasMotion, wait } from "./motion.js";

const FADE_DURATION = 180;
const CLOSE_DURATION = 200;

export interface CleanupRowGap {
  height: number;
  rowsBelow: Array<HTMLElement>;
}

/**
 * Umbraco's table with calmer styles and rows that can leave one by one.
 * It relies on the markup inside `umb-table`: `uui-table-row` with `data-sortable-id`, `uui-table-cell`, `uui-table-head`,
 * `uui-table-head-cell` with a `button` and `uui-symbol-sort`.
 *
 * `--cleanup-cell-padding`: space at both sides of a cell.
 * `--cleanup-header-wrap`: `normal` lets the header texts break into lines.
 */
@customElement("umbraco-community-cleanup-table")
export class UmbracoCommunityCleanupTableElement extends UmbTableElement {
  #findRow(id: string) {
    return this.shadowRoot?.querySelector<HTMLElement>(`uui-table-row[data-sortable-id="${CSS.escape(id)}"]`) ?? undefined;
  }

  /** Fades the row out. The caller then takes it out of `items` and calls `closeGap`. */
  async fadeOutRow(id: string): Promise<CleanupRowGap | undefined> {
    const row = this.#findRow(id);
    if (!row || !hasMotion()) {
      return undefined;
    }

    const animation = row.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "translateX(28px)" },
      ],
      { duration: FADE_DURATION, easing: "cubic-bezier(0.2, 0, 1, 0.9)", fill: "forwards" },
    );

    // An animation stands still while the browser tab is hidden, the timer does not.
    await Promise.race([animation.finished.catch(() => undefined), wait(FADE_DURATION * 2)]);

    const rowsBelow: Array<HTMLElement> = [];
    let next = row.nextElementSibling;
    while (next) {
      rowsBelow.push(next as HTMLElement);
      next = next.nextElementSibling;
    }

    return { height: row.offsetHeight, rowsBelow };
  }

  closeGap(gap: CleanupRowGap) {
    if (!hasMotion()) {
      return;
    }

    for (const row of gap.rowsBelow) {
      row.animate([{ transform: `translateY(${gap.height}px)` }, { transform: "translateY(0)" }], {
        duration: CLOSE_DURATION,
        easing: EASE,
        composite: "add",
      });
    }
  }

  static override styles = [
    ...UmbTableElement.styles,
    css`
      uui-table {
        box-shadow: none;
      }

      /* The header sticks to the page. The page has a padding at the top, without the offset the rows would show above the header */
      uui-table-head {
        top: calc(-1 * var(--uui-size-layout-1));
        background-color: var(--uui-color-surface-alt);
      }

      uui-table-head-cell:not(:first-child),
      uui-table-cell:not(:first-child) {
        padding-inline: var(--cleanup-cell-padding, 10px);
      }

      /* Names that editors write. Without the break a long one with no spaces widens its column. */
      uui-table-cell :is([dir="auto"], bdi) {
        overflow-wrap: anywhere;
      }

      uui-table-head-cell,
      uui-table-head-cell button {
        color: var(--uui-color-text-alt);
        font-family: inherit;
      }

      /* As text the header and its sort arrow stay together on the side that the column is aligned to */
      uui-table-head-cell button {
        display: block;
        text-align: inherit;
        white-space: var(--cleanup-header-wrap, nowrap);
        word-spacing: -0.3em;
      }

      /* Umbraco before 17.6 sets the side of the column only on the text */
      uui-table-head-cell button:has(> span[style*="text-align:right"]) {
        text-align: right;
      }

      /*
       * The text has the room for the arrow in its padding, and the space between them has no width (word-spacing above).
       * So the arrow never goes to a line of its own. With "clone" every line of a header has that padding, so the lines end
       * at the same edge.
       */
      uui-table-head-cell button > span {
        padding-inline-end: calc(1.2em + var(--uui-size-space-1));
        -webkit-box-decoration-break: clone;
        box-decoration-break: clone;
        word-spacing: normal;
      }

      uui-table-head-cell uui-symbol-sort {
        margin-inline-start: -0.9em;
        vertical-align: middle;
      }

      uui-table-head-cell button:focus-visible {
        outline: 2px solid var(--uui-color-focus);
        outline-offset: -2px;
      }

      uui-table-cell {
        padding-block: 6px;
        border-top-color: var(--uui-color-divider-standalone);
        font-variant-numeric: tabular-nums;
        transition: background-color 120ms;
      }

      uui-table-row:hover uui-table-cell {
        background-color: var(--uui-color-surface-alt);
      }

      uui-table-row[selected] {
        outline: none;
      }

      uui-table-row[selected] uui-table-cell {
        background-color: var(--cleanup-tint);
      }

      uui-table-row[selected] uui-table-cell:first-child {
        box-shadow: inset 3px 0 var(--uui-color-selected);
      }

      uui-table-row:focus-visible {
        outline: 2px solid var(--uui-color-focus);
      }

      uui-table-cell a {
        font-weight: 700;
        text-decoration: none;
      }

      uui-table-cell a:hover,
      uui-table-cell a:focus-visible {
        text-decoration: underline;
      }

      .reason {
        color: var(--cleanup-danger-text);
        font-size: var(--uui-type-small-size);
      }

      @media (forced-colors: active) {
        uui-table-row[selected] {
          outline: 2px solid Highlight;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        uui-table-cell {
          transition: none;
        }
      }
    `,
  ];
}

export default UmbracoCommunityCleanupTableElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-table": UmbracoCommunityCleanupTableElement;
  }
}
