import { css, customElement, html } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { ManifestMenu } from "@umbraco-cms/backoffice/menu";
import type { ManifestSectionSidebarApp, UmbSectionSidebarAppElement } from "@umbraco-cms/backoffice/section";
import { CLEANUP_MENU_ALIAS } from "../constants.js";
import "@umbraco-cms/backoffice/menu";

/** The menu without the header of the "menu" kind of Umbraco: it would only repeat the name of the section. */
@customElement("umbraco-community-cleanup-sidebar-menu")
export class UmbracoCommunityCleanupSidebarMenuElement extends UmbLitElement implements UmbSectionSidebarAppElement {
  manifest?: ManifestSectionSidebarApp;

  #isCleanupMenu = (menu: ManifestMenu) => menu.alias === CLEANUP_MENU_ALIAS;

  override render() {
    return html`
      <umb-extension-slot type="menu" default-element="umb-menu" .filter=${this.#isCleanupMenu}></umb-extension-slot>
    `;
  }

  static override styles = [
    css`
      :host {
        display: block;
        padding-top: var(--uui-size-space-5);
      }
    `,
  ];
}

export default UmbracoCommunityCleanupSidebarMenuElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-sidebar-menu": UmbracoCommunityCleanupSidebarMenuElement;
  }
}
