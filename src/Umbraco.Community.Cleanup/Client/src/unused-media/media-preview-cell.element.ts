import { css, customElement, html, nothing, property, query, state } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { UmbTableColumn, UmbTableColumnLayoutElement, UmbTableItem } from "@umbraco-cms/backoffice/components";
import { formatBytes } from "@umbraco-cms/backoffice/utils";
import type { UnusedMediaItemResponseModel } from "../api/index.js";

const DEFAULT_ICON = "icon-picture";

const OPEN_DELAY = 200;
const MAX_WIDTH = 360;
const MAX_HEIGHT = 300;
const GAP = 12;
const SCREEN_EDGE = 8;

// The pointer and the keyboard focus can be on two rows, but only one preview is open
let closeOpenPreview = () => {};

@customElement("umbraco-community-cleanup-media-preview-cell")
export class UmbracoCommunityCleanupMediaPreviewCellElement extends UmbLitElement implements UmbTableColumnLayoutElement {
  @property({ attribute: false })
  column!: UmbTableColumn;

  @property({ attribute: false })
  item!: UmbTableItem;

  @property({ attribute: false })
  value!: UnusedMediaItemResponseModel | undefined;

  @state()
  private _failedThumbnailUrl?: string;

  @state()
  private _isOpen = false;

  @state()
  private _isLoaded = false;

  @query(".preview")
  private _preview?: HTMLElement;

  @query(".large")
  private _large?: HTMLElement;

  #timer?: number;

  #imageWidth = 0;

  #imageHeight = 0;

  override willUpdate(changedProperties: Map<PropertyKey, unknown>) {
    super.willUpdate(changedProperties);
    const previous = changedProperties.get("value") as UnusedMediaItemResponseModel | undefined;
    if (previous && previous.id !== this.value?.id) {
      this.#close();
    }
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this.#close();
  }

  #openSoon() {
    window.clearTimeout(this.#timer);
    this.#timer = window.setTimeout(() => this.#open(), OPEN_DELAY);
  }

  #onPointerEnter(event: PointerEvent) {
    if (event.pointerType !== "touch") {
      this.#openSoon();
    }
  }

  #onFocus() {
    if (this._preview?.matches(":focus-visible")) {
      this.#openSoon();
    }
  }

  async #open() {
    const thumbnail = this.shadowRoot?.querySelector<HTMLImageElement>(".preview img");
    if (!thumbnail?.complete || !this._preview) {
      return;
    }

    closeOpenPreview();
    closeOpenPreview = this.#close;

    // The thumbnail has the proportions of the large picture, so the frame has its size before the picture loads
    const width = thumbnail.naturalWidth || MAX_WIDTH;
    const height = thumbnail.naturalHeight || MAX_HEIGHT;
    const scale = Math.min(MAX_WIDTH / width, MAX_HEIGHT / height);
    this.#imageWidth = Math.round(width * scale);
    this.#imageHeight = Math.round(height * scale);
    this._isLoaded = false;
    this._isOpen = true;
    await this.updateComplete;
    if (!this._isOpen || !this._large) {
      return;
    }

    this._large.showPopover();
    this.#place(this._preview, this._large);
    window.addEventListener("scroll", this.#close, { capture: true, passive: true });
    window.addEventListener("keydown", this.#onKeydown, { capture: true });
  }

  #place(preview: HTMLElement, large: HTMLElement) {
    const anchor = preview.getBoundingClientRect();
    // Not getBoundingClientRect: the opening animation scales it
    const { offsetWidth: width, offsetHeight: height } = large;
    const fitsOnTheRight = anchor.right + GAP + width <= window.innerWidth - SCREEN_EDGE;
    const left = fitsOnTheRight ? anchor.right + GAP : anchor.left - GAP - width;
    const middle = anchor.top + anchor.height / 2 - height / 2;
    const top = Math.min(middle, window.innerHeight - height - SCREEN_EDGE);

    large.style.left = `${Math.max(SCREEN_EDGE, left)}px`;
    large.style.top = `${Math.max(SCREEN_EDGE, top)}px`;
  }

  #close = () => {
    window.clearTimeout(this.#timer);
    window.removeEventListener("scroll", this.#close, { capture: true });
    window.removeEventListener("keydown", this.#onKeydown, { capture: true });
    this._isOpen = false;
  };

  #onKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      this.#close();
    }
  };

  #renderThumbnail(media: UnusedMediaItemResponseModel) {
    if (!this.#hasThumbnail(media)) {
      return html`<umb-icon name=${media.icon || DEFAULT_ICON}></umb-icon>`;
    }

    const thumbnailUrl = media.thumbnailUrl ?? undefined;

    return html`<img src=${thumbnailUrl} alt="" loading="lazy" @error=${() => (this._failedThumbnailUrl = thumbnailUrl)} />`;
  }

  #hasThumbnail(media: UnusedMediaItemResponseModel) {
    const hasThumbnail = !!media.thumbnailUrl && this._failedThumbnailUrl !== media.thumbnailUrl;

    return hasThumbnail;
  }

  #renderLarge(media: UnusedMediaItemResponseModel) {
    if (!this._isOpen) {
      return nothing;
    }

    return html`
      <div class="large" popover="manual" aria-hidden="true">
        <div
          class="picture"
          ?data-loaded=${this._isLoaded}
          style="width: ${this.#imageWidth}px; height: ${this.#imageHeight}px">
          <img class="small" src=${media.thumbnailUrl ?? ""} alt="" />
          <img class="full" src=${media.previewUrl ?? ""} alt="" @load=${() => (this._isLoaded = true)} />
        </div>
        <div class="caption">
          <strong dir="auto">${media.name}</strong>
          ${media.fileSize ? html`<div>${formatBytes(media.fileSize, { culture: this.localize.lang() })}</div>` : nothing}
          <div>${this.localize.term("umbracoCommunityCleanup_mediaPreviewHint")}</div>
        </div>
      </div>
    `;
  }

  override render() {
    const media = this.value;
    if (!media) {
      return nothing;
    }

    const thumbnail = this.#renderThumbnail(media);
    if (!media.fileUrl) {
      return html`<div class="preview">${thumbnail}</div>`;
    }

    const label = this.localize.term("umbracoCommunityCleanup_mediaOpenFile", media.name);
    const hasLarge = this.#hasThumbnail(media) && !!media.previewUrl;
    if (!hasLarge) {
      return html`
        <a class="preview" href=${media.fileUrl} target="_blank" rel="noopener noreferrer" title=${label} aria-label=${label}>
          ${thumbnail}
        </a>
      `;
    }

    return html`
      <a
        class="preview"
        href=${media.fileUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label=${label}
        @pointerenter=${this.#onPointerEnter}
        @pointerleave=${this.#close}
        @focus=${this.#onFocus}
        @blur=${this.#close}
        @click=${this.#close}>
        ${thumbnail}
      </a>
      ${this.#renderLarge(media)}
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
      }

      .preview {
        box-sizing: border-box;
        display: flex;
        justify-content: center;
        align-items: center;
        width: 48px;
        height: 48px;
        border: 1px solid var(--uui-color-divider-standalone);
        border-radius: 5px;
        background-color: var(--uui-color-surface-alt);
        color: var(--uui-color-text-alt);
        overflow: hidden;
      }

      a.preview:hover,
      a.preview:focus-visible {
        border-color: var(--uui-color-interactive-emphasis);
      }

      .preview img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .large {
        position: fixed;
        inset: auto;
        box-sizing: border-box;
        min-width: 200px;
        max-width: ${MAX_WIDTH + 2}px;
        margin: 0;
        padding: 0;
        overflow: hidden;
        border: 1px solid var(--uui-color-border);
        border-radius: calc(var(--uui-border-radius) * 2);
        background-color: var(--uui-color-surface);
        color: var(--uui-color-text);
        box-shadow: var(--uui-shadow-depth-5);
        pointer-events: none;
        animation: open 150ms cubic-bezier(0.2, 0, 0.38, 0.9);
      }

      .picture {
        position: relative;
        margin: 0 auto;
      }

      .picture img {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .picture .full,
      .picture[data-loaded] .small {
        opacity: 0;
      }

      .picture[data-loaded] .full {
        opacity: 1;
      }

      .caption {
        width: 0;
        min-width: 100%;
        box-sizing: border-box;
        padding: var(--uui-size-space-3) var(--uui-size-space-4);
        border-top: 1px solid var(--uui-color-divider-standalone);
        background-color: var(--uui-color-surface);
        font-size: var(--uui-type-small-size);
        line-height: 1.5;
      }

      .caption strong {
        display: -webkit-box;
        text-align: left;
        overflow: hidden;
        overflow-wrap: anywhere;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }

      @keyframes open {
        from {
          opacity: 0;
          transform: scale(0.96);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .large {
          animation: none;
        }
      }
    `,
  ];
}

export default UmbracoCommunityCleanupMediaPreviewCellElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-media-preview-cell": UmbracoCommunityCleanupMediaPreviewCellElement;
  }
}
