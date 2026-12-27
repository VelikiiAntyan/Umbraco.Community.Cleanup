import { css, customElement, html, nothing, property } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { UmbTableColumn, UmbTableColumnLayoutElement, UmbTableItem } from "@umbraco-cms/backoffice/components";
import { UMB_EDIT_MEDIA_WORKSPACE_PATH_PATTERN } from "@umbraco-cms/backoffice/media";
import type { UnusedMediaItemResponseModel } from "../api/index.js";

export interface MediaNameCellValue {
  media: UnusedMediaItemResponseModel;
  reason?: string;
}

@customElement("umbraco-community-cleanup-media-name-cell")
export class UmbracoCommunityCleanupMediaNameCellElement extends UmbLitElement implements UmbTableColumnLayoutElement {
  @property({ attribute: false })
  column!: UmbTableColumn;

  @property({ attribute: false })
  item!: UmbTableItem;

  @property({ attribute: false })
  value!: MediaNameCellValue | undefined;

  override render() {
    if (!this.value) {
      return nothing;
    }

    const { media, reason } = this.value;
    const href = UMB_EDIT_MEDIA_WORKSPACE_PATH_PATTERN.generateAbsolute({ unique: media.id });

    return html`
      <a href=${href} dir="auto">${media.name}</a>
      ${media.usedOnlyByTrashedItems
        ? html`<uui-tag look="primary" color="warning">${this.localize.term("umbracoCommunityCleanup_mediaUsedOnlyInRecycleBin")}</uui-tag>`
        : nothing}
      ${reason ? html`<div class="reason">${reason}</div>` : nothing}
    `;
  }

  static override styles = [
    css`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--uui-size-space-2);
      }

      a {
        color: var(--uui-color-interactive);
        font-weight: 700;
        text-decoration: none;
        overflow-wrap: anywhere;
      }

      a:hover,
      a:focus {
        color: var(--uui-color-interactive-emphasis);
        text-decoration: underline;
      }

      .reason {
        flex-basis: 100%;
        color: var(--cleanup-danger-text);
        font-size: var(--uui-type-small-size);
      }
    `,
  ];
}

export default UmbracoCommunityCleanupMediaNameCellElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-media-name-cell": UmbracoCommunityCleanupMediaNameCellElement;
  }
}
