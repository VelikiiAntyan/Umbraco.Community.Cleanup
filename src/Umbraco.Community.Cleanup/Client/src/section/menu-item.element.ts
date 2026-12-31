import { css, customElement, html, property, state } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { ManifestMenuItem, UmbMenuItemElement } from "@umbraco-cms/backoffice/menu";
import { ensureSlash } from "@umbraco-cms/backoffice/router";
import { CLEANUP_SECTION_PATHNAME } from "../constants.js";
import { overviewIcon } from "./overview-icons.js";
import { OVERVIEW_TABS } from "./overview-tabs.js";
import "./tab-icon.element.js";

const SECTION_HREF = `section/${CLEANUP_SECTION_PATHNAME}`;

/**
 * A tab, or the Overview when the manifest has no entity type.
 *
 * The default menu item of Umbraco shows only icons of its icon registry, not the drawings on a tile. Before Umbraco
 * 17.11.0 it also doesn't mark the open tab after a page refresh, and the Overview is not a workspace.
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
    const { label, entityType } = this.manifest.meta;
    const href = entityType ? `${SECTION_HREF}/workspace/${entityType}` : SECTION_HREF;
    const icon = entityType ? OVERVIEW_TABS[entityType]?.icon : overviewIcon;
    const isActive = this.#isActive(entityType);

    return html`
      <uui-menu-item label=${this.localize.string(label)} href=${href} ?active=${isActive}>
        <umbraco-community-cleanup-tab-icon slot="icon" .icon=${icon}></umbraco-community-cleanup-tab-icon>
      </uui-menu-item>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
        container-type: inline-size;
      }

      /* No room for the arrow of an item with children: the tile stands there */
      uui-menu-item {
        --uui-menu-item-flat-structure: 1;
        font-size: 16px;
      }

      /* The tile and its margins make the item 46px high */
      umbraco-community-cleanup-tab-icon {
        --drawing-size: 23px;
        width: 32px;
        height: 32px;
        margin: 7px 4px 7px 0;
      }

      /* A side menu that the user made narrow: with the large font it cuts the longest name */
      @container (max-width: 235px) {
        uui-menu-item {
          font-size: 14px;
        }

        umbraco-community-cleanup-tab-icon {
          margin-right: 0;
        }
      }

      /* In the light theme the open item is as pink as the tile */
      uui-menu-item[active] umbraco-community-cleanup-tab-icon {
        --tile-color: #fff;
      }
    `,
  ];
}

export default UmbracoCommunityCleanupMenuItemElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-menu-item": UmbracoCommunityCleanupMenuItemElement;
  }
}
