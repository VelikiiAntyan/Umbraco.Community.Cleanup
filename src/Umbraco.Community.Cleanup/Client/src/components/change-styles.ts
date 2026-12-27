import { css } from "@umbraco-cms/backoffice/external/lit";

// The lightness follows the text, so both colours can be read in the light and in the dark theme
export const changeStyles = css`
  .change {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .change.more {
    color: oklch(from var(--uui-color-text) calc(0.48 + l * 0.28) 0.2 20);
  }

  .change.less {
    color: oklch(from var(--uui-color-text) calc(0.48 + l * 0.28) 0.15 152);
  }

  .change.same,
  .none {
    color: color-mix(in srgb, var(--uui-color-text) 70%, var(--uui-color-surface));
  }
`;
