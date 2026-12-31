import { css, customElement, html, nothing, repeat, state } from "@umbraco-cms/backoffice/external/lit";
import type { TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { UmbExtensionsManifestInitializer } from "@umbraco-cms/backoffice/extension-api";
import { umbExtensionsRegistry } from "@umbraco-cms/backoffice/extension-registry";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { ManifestMenuItem } from "@umbraco-cms/backoffice/menu";
import { tryExecute } from "@umbraco-cms/backoffice/resources";
import { UmbTextStyles } from "@umbraco-cms/backoffice/style";
import { getSettings } from "../api/index.js";
import type { CleanupSettingsResponseModel } from "../api/index.js";
import { CLEANUP_MENU_ALIAS, CLEANUP_SECTION_PATHNAME, NEW_ISSUE_URL } from "../constants.js";
import { OVERVIEW_TABS } from "./overview-tabs.js";
import { countSettingMistakes } from "./overview-settings.element.js";
import "./overview-card.element.js";

type TabBlock = {
  titleTerm: string;
  sectionTerm: string;
  listsTerms: Array<string>;
  buttonNameTerm: string;
  buttonTerms: Array<string>;
  carefulTerms: Array<string>;
};

const TAB_BLOCKS: Array<TabBlock> = [
  {
    titleTerm: "umbracoCommunityCleanup_unusedMedia",
    sectionTerm: "sections_media",
    listsTerms: ["umbracoCommunityCleanup_overviewMediaLists1", "umbracoCommunityCleanup_overviewMediaLists2"],
    buttonNameTerm: "umbracoCommunityCleanup_moveToRecycleBin",
    buttonTerms: ["umbracoCommunityCleanup_overviewMediaButton"],
    carefulTerms: ["umbracoCommunityCleanup_overviewMediaCareful1", "umbracoCommunityCleanup_overviewCarefulOwnTables"],
  },
  {
    titleTerm: "umbracoCommunityCleanup_unpublishedPages",
    sectionTerm: "sections_content",
    listsTerms: ["umbracoCommunityCleanup_overviewPagesLists1", "umbracoCommunityCleanup_overviewPagesLists2"],
    buttonNameTerm: "umbracoCommunityCleanup_moveToRecycleBin",
    buttonTerms: ["umbracoCommunityCleanup_overviewPagesButton1", "umbracoCommunityCleanup_overviewPagesButton2"],
    carefulTerms: [
      "umbracoCommunityCleanup_overviewPagesCareful1",
      "umbracoCommunityCleanup_overviewPagesCareful2",
      "umbracoCommunityCleanup_overviewCarefulOwnTables",
    ],
  },
  {
    titleTerm: "umbracoCommunityCleanup_unusedDictionaryItems",
    sectionTerm: "sections_translation",
    listsTerms: [
      "umbracoCommunityCleanup_overviewDictionaryLists1",
      "umbracoCommunityCleanup_overviewDictionaryLists2",
    ],
    buttonNameTerm: "umbracoCommunityCleanup_deleteConfirm",
    buttonTerms: [
      "umbracoCommunityCleanup_overviewDictionaryButton1",
      "umbracoCommunityCleanup_overviewDictionaryButton2",
    ],
    carefulTerms: ["umbracoCommunityCleanup_overviewDictionaryCareful"],
  },
  {
    titleTerm: "umbracoCommunityCleanup_unusedProperties",
    sectionTerm: "sections_settings",
    listsTerms: [
      "umbracoCommunityCleanup_overviewUnusedPropertiesLists1",
      "umbracoCommunityCleanup_overviewUnusedPropertiesLists2",
    ],
    buttonNameTerm: "umbracoCommunityCleanup_propertiesRemoveConfirm",
    buttonTerms: [
      "umbracoCommunityCleanup_overviewUnusedPropertiesButton1",
      "umbracoCommunityCleanup_overviewUnusedPropertiesButton2",
    ],
    carefulTerms: [
      "umbracoCommunityCleanup_overviewUnusedPropertiesCareful1",
      "umbracoCommunityCleanup_overviewUnusedPropertiesCareful2",
    ],
  },
  {
    titleTerm: "umbracoCommunityCleanup_unusedDataTypes",
    sectionTerm: "sections_settings",
    listsTerms: ["umbracoCommunityCleanup_overviewDataTypesLists"],
    buttonNameTerm: "umbracoCommunityCleanup_deleteConfirm",
    buttonTerms: ["umbracoCommunityCleanup_overviewDataTypesButton"],
    carefulTerms: ["umbracoCommunityCleanup_overviewDataTypesCareful"],
  },
];

@customElement("umbraco-community-cleanup-overview")
export class UmbracoCommunityCleanupOverviewElement extends UmbLitElement {
  @state()
  private _menuItems: Array<ManifestMenuItem> = [];

  @state()
  private _openBoxes: Array<string> = ["umbracoCommunityCleanup_section"];

  @state()
  private _settings?: CleanupSettingsResponseModel;

  @state()
  private _settingsFailed = false;

  constructor() {
    super();

    // The same tabs, order and access rules as in the menu. The menu also has the Overview itself, which has no card
    new UmbExtensionsManifestInitializer(
      this,
      umbExtensionsRegistry,
      "menuItem",
      (manifest) =>
        manifest.meta.menus.includes(CLEANUP_MENU_ALIAS) && OVERVIEW_TABS[manifest.meta.entityType ?? ""] !== undefined,
      (menuItems) => (this._menuItems = menuItems.map((menuItem) => menuItem.manifest as ManifestMenuItem)),
    );
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#loadSettings();
  }

  async #loadSettings() {
    const { data } = await tryExecute(this, getSettings(), { disableNotifications: true });
    this._settings = data;
    this._settingsFailed = !data;
  }

  #onToggle(event: Event, titleTerm: string) {
    const details = event.target as HTMLDetailsElement;
    const others = this._openBoxes.filter((openTerm) => openTerm !== titleTerm);
    this._openBoxes = details.open ? [...others, titleTerm] : others;
  }

  #renderBox(titleTerm: string, content: TemplateResult, mark: TemplateResult | typeof nothing = nothing) {
    const isOpen = this._openBoxes.includes(titleTerm);

    return html`
      <details ?open=${isOpen} @toggle=${(event: Event) => this.#onToggle(event, titleTerm)}>
        <summary>
          <uui-symbol-expand ?open=${isOpen}></uui-symbol-expand>
          <h5>${this.localize.term(titleTerm)}</h5>
          ${mark}
        </summary>
        <div class="content">${content}</div>
      </details>
    `;
  }

  #renderTexts(terms: Array<string>) {
    return terms.map((term) => html`<p>${this.localize.term(term)}</p>`);
  }

  #renderTabBlock(block: TabBlock) {
    const section = this.localize.term(block.sectionTerm);
    const buttonName = this.localize.term(block.buttonNameTerm);

    return html`
      <section>
        <h6>
          ${this.localize.term(block.titleTerm)}
          <span class="note">${this.localize.term("umbracoCommunityCleanup_overviewNeeds", section)}</span>
        </h6>
        <dl class="tab">
          <div>
            <dt>${this.localize.term("umbracoCommunityCleanup_overviewLists")}</dt>
            <dd>${this.#renderTexts(block.listsTerms)}</dd>
          </div>
          <div>
            <dt>${this.localize.term("umbracoCommunityCleanup_overviewButton", buttonName)}</dt>
            <dd>${this.#renderTexts(block.buttonTerms)}</dd>
          </div>
          <div class="careful">
            <dt>${this.localize.term("umbracoCommunityCleanup_overviewCareful")}</dt>
            <dd>${this.#renderTexts(block.carefulTerms)}</dd>
          </div>
        </dl>
      </section>
    `;
  }

  #renderCard(menuItem: ManifestMenuItem) {
    const { label, entityType } = menuItem.meta;
    const tab = OVERVIEW_TABS[entityType ?? ""];

    return html`
      <umbraco-community-cleanup-overview-card
        .tab=${tab}
        .label=${this.localize.string(label)}
        .href=${`section/${CLEANUP_SECTION_PATHNAME}/workspace/${entityType}`}></umbraco-community-cleanup-overview-card>
    `;
  }

  #renderCards() {
    if (this._menuItems.length === 0) {
      return nothing;
    }

    return html`
      <div class="cards">
        ${repeat(
          this._menuItems,
          (menuItem) => menuItem.alias,
          (menuItem) => this.#renderCard(menuItem),
        )}
      </div>
    `;
  }

  #renderIntro() {
    return html`
      <p>${this.localize.term("umbracoCommunityCleanup_overviewIntro")}</p>
      <dl class="intro">
        <div class="careful">
          <dt>${this.localize.term("umbracoCommunityCleanup_overviewBefore")}</dt>
          <dd>
            ${this.#renderTexts(["umbracoCommunityCleanup_overviewBefore1", "umbracoCommunityCleanup_overviewBefore2"])}
          </dd>
        </div>
        <div>
          <dt>${this.localize.term("umbracoCommunityCleanup_overviewAccess")}</dt>
          <dd>${this.#renderTexts(["umbracoCommunityCleanup_overviewAccess1"])}</dd>
        </div>
      </dl>
    `;
  }

  #renderTabs() {
    return html`
      ${TAB_BLOCKS.map((block) => this.#renderTabBlock(block))}
      ${this.#renderTexts(["umbracoCommunityCleanup_overviewAllTabs1", "umbracoCommunityCleanup_overviewAllTabs2"])}
    `;
  }

  #renderSettings() {
    return html`
      <umbraco-community-cleanup-overview-settings
        .settings=${this._settings}
        ?failed=${this._settingsFailed}></umbraco-community-cleanup-overview-settings>
    `;
  }

  #renderMistakes() {
    const count = countSettingMistakes(this._settings);
    if (count === 0) {
      return nothing;
    }

    const text = this.localize.term("umbracoCommunityCleanup_overviewMistakes", count, this.localize.number(count));

    return html`<uui-tag color="warning">${text}</uui-tag>`;
  }

  override render() {
    return html`
      <div class="layout">
        ${this.#renderCards()} ${this.#renderBox("umbracoCommunityCleanup_section", this.#renderIntro())}
        ${this.#renderBox("umbracoCommunityCleanup_overviewTabs", this.#renderTabs())}
        ${this.#renderBox("umbracoCommunityCleanup_overviewSettings", this.#renderSettings(), this.#renderMistakes())}
      </div>
      <a class="report" href=${NEW_ISSUE_URL} target="_blank" rel="noopener noreferrer">
        ${this.localize.term("umbracoCommunityCleanup_overviewReport")}
      </a>
    `;
  }

  static override styles = [
    UmbTextStyles,
    css`
      :host {
        display: block;
        padding: var(--uui-size-layout-1);
        container-type: inline-size;
      }

      .layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: start;
        gap: var(--uui-size-layout-1);
      }

      /* One row for all the cards when there is room for it */
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
        gap: var(--uui-size-space-5);
      }

      /* On a wide screen the boxes also use the place on the right, so the cards keep their size and nothing is stretched */
      @container (min-width: 1760px) {
        .layout:has(.cards) {
          grid-template-columns: minmax(0, 8fr) minmax(0, 5fr);
        }

        .cards,
        .cards + details[open] {
          align-self: stretch;
        }

        /* The first box is closed: the last one moves up to it, next to the cards */
        .layout:has(.cards + details:not([open])) {
          grid-template-rows: minmax(min-content, 0) auto 1fr;

          .cards {
            grid-row: 1 / span 2;
          }

          details:nth-of-type(2) {
            grid-area: 3 / 1;
          }

          details:nth-of-type(3) {
            grid-area: 2 / 2 / span 2;
          }
        }
      }

      @container (max-width: 1060px) {
        .cards {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }
      }

      @container (max-width: 640px) {
        .cards {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @container (max-width: 420px) {
        .cards {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      umbraco-community-cleanup-overview-card {
        animation: appear 260ms cubic-bezier(0, 0, 0.38, 0.9) both;
      }

      umbraco-community-cleanup-overview-card:nth-child(2) {
        animation-delay: 40ms;
      }

      umbraco-community-cleanup-overview-card:nth-child(3) {
        animation-delay: 80ms;
      }

      umbraco-community-cleanup-overview-card:nth-child(4) {
        animation-delay: 120ms;
      }

      umbraco-community-cleanup-overview-card:nth-child(5) {
        animation-delay: 160ms;
      }

      @keyframes appear {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
      }

      @media (prefers-reduced-motion: reduce) {
        umbraco-community-cleanup-overview-card {
          animation: none;
        }
      }

      details {
        container-type: inline-size;
        border: 1px solid var(--uui-color-divider-standalone);
        border-radius: var(--uui-border-radius-3);
        background-color: var(--uui-color-surface);
      }

      summary {
        display: flex;
        align-items: center;
        gap: var(--uui-size-space-3);
        padding: var(--uui-size-space-4) var(--uui-size-space-5);
        border-radius: inherit;
        cursor: pointer;
        list-style: none;
        user-select: none;
      }

      summary::-webkit-details-marker {
        display: none;
      }

      summary:hover {
        background-color: var(--uui-color-surface-emphasis);
      }

      summary:focus-visible {
        outline: 2px solid var(--uui-color-focus);
        outline-offset: -2px;
      }

      .content {
        padding: var(--uui-size-space-5);
        border-top: 1px solid var(--uui-color-divider-standalone);
      }

      h5,
      p,
      dl,
      dd {
        margin: 0;
      }

      p + p {
        margin-top: var(--uui-size-space-1);
      }

      h5 {
        font-size: var(--uui-type-h5-size);
        font-weight: 400;
        line-height: 1.5;
      }

      h6 {
        margin: 0 0 var(--uui-size-space-4);
        font-size: var(--uui-type-h5-size);
        line-height: 1.4;
      }

      dt {
        margin-bottom: var(--uui-size-space-1);
        font-weight: 700;
      }

      section {
        margin-bottom: var(--uui-size-space-5);
        padding-bottom: var(--uui-size-space-5);
        border-bottom: 1px solid var(--uui-color-divider);
      }

      .intro,
      .tab {
        display: grid;
        gap: var(--uui-size-space-5) var(--uui-size-space-6);
      }

      .intro {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        margin-top: var(--uui-size-space-5);
      }

      .tab {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }

      @container (max-width: 860px) {
        .tab {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .tab .careful {
          grid-column: 1 / -1;
        }
      }

      @container (max-width: 560px) {
        .intro,
        .tab {
          grid-template-columns: minmax(0, 1fr);
        }
      }

      .careful {
        padding-left: var(--uui-size-space-4);
        border-left: 4px solid var(--uui-color-warning-standalone);
      }

      .note {
        color: var(--uui-color-text-alt);
        font-size: var(--uui-type-small-size);
        font-weight: 400;
      }

      .report {
        display: block;
        width: fit-content;
        margin-top: var(--uui-size-space-5);
        color: var(--uui-color-text-alt);
        font-size: var(--uui-type-small-size);
        text-decoration: none;
      }

      .report:hover,
      .report:focus-visible {
        color: var(--uui-color-interactive-emphasis);
        text-decoration: underline;
      }
    `,
  ];
}

export default UmbracoCommunityCleanupOverviewElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-overview": UmbracoCommunityCleanupOverviewElement;
  }
}
