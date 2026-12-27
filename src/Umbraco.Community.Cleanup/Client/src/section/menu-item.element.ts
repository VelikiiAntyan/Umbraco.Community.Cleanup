import { customElement, html, property, state } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { ManifestMenuItem, UmbMenuItemElement } from "@umbraco-cms/backoffice/menu";
import { ensureSlash } from "@umbraco-cms/backoffice/router";
import { CLEANUP_SECTION_PATHNAME } from "../constants.js";

const SECTION_HREF = `section/${CLEANUP_SECTION_PATHNAME}`;

/**
 * A tab, or the Overview when the manifest has no entity type.
 *
 * The default menu item of Umbraco 17.8 marks itself as active only when a navigation ends after it is on the page,
 * so after a page refresh the open tab is not marked. Fixed in Umbraco 17.11.0: when that is the lowest supported
 * version, the tabs don't need this element. The Overview does, because it is not a workspace.
 */
@customElement("umbraco-community-cleanup-menu-item")
export class UmbracoCommunityCleanupMenuItemElement extends UmbLitElement implements UmbMenuItemElement {
  @property({ type: Object, attribute: false })
  manifest!: ManifestMenuItem;

  @state()
  private _path = window.location.pathname;

  #onNavigationEnd = () => {
    this._path = window.location.pathname;
  };

  override connectedCallback() {
    super.connectedCallback();
    window.addEventListener("navigationend", this.#onNavigationEnd);
    this.#onNavigationEnd();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener("navigationend", this.#onNavigationEnd);
  }

  // The Overview is the dashboard of the section, so it opens at the root of the section and at its own path
  #isActive(entityType?: string) {
    const path = ensureSlash(this._path);
    if (entityType) {
      return path.includes(`/${SECTION_HREF}/workspace/${entityType}/`);
    }

    return path.endsWith(`/${SECTION_HREF}/`) || path.includes(`/${SECTION_HREF}/dashboard/`);
  }

  override render() {
    const { label, icon, entityType } = this.manifest.meta;
    const href = entityType ? `${SECTION_HREF}/workspace/${entityType}` : SECTION_HREF;
    const isActive = this.#isActive(entityType);

    return html`
      <uui-menu-item label=${this.localize.string(label)} href=${href} ?active=${isActive}>
        <umb-icon slot="icon" name=${icon ?? ""}></umb-icon>
      </uui-menu-item>
    `;
  }
}

export default UmbracoCommunityCleanupMenuItemElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-menu-item": UmbracoCommunityCleanupMenuItemElement;
  }
}
