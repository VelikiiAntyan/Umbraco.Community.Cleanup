import { css, customElement, html, nothing, property } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { UmbTextStyles } from "@umbraco-cms/backoffice/style";
import type { CleanupSettingResponseModel, CleanupSettingsResponseModel } from "../api/index.js";

type SettingValue = {
  /** The name in the answer of the server */
  name: string;
  label?: string;
  labelTerm?: string;
};

type SettingLine = {
  name: string;
  /** Empty for the setting of Umbraco, which is on or off */
  values: Array<SettingValue>;
  noteTerms: Array<string>;
  textTerms: Array<string>;
  example?: string;
};

const SETTING_LINES: Array<SettingLine> = [
  {
    name: "ExtraSources",
    values: [
      { name: "UnusedMedia:ExtraSources", labelTerm: "umbracoCommunityCleanup_unusedMedia" },
      { name: "UnpublishedPages:ExtraSources", labelTerm: "umbracoCommunityCleanup_unpublishedPages" },
    ],
    noteTerms: ["umbracoCommunityCleanup_unusedMedia", "umbracoCommunityCleanup_unpublishedPages"],
    textTerms: [
      "umbracoCommunityCleanup_overviewExtraSources1",
      "umbracoCommunityCleanup_overviewExtraSources2",
      "umbracoCommunityCleanup_overviewExtraSources3",
    ],
    example: '{ "Table": "MyTable", "Column": "ImageId", "Format": "Id" }',
  },
  {
    name: "SkipDocumentTypes",
    values: [{ name: "UnpublishedPages:SkipDocumentTypes" }],
    noteTerms: ["umbracoCommunityCleanup_unpublishedPages"],
    textTerms: ["umbracoCommunityCleanup_overviewSkipDocumentTypes"],
  },
  {
    name: "KeepPagesWithValueIn",
    values: [{ name: "UnpublishedPages:KeepPagesWithValueIn" }],
    noteTerms: ["umbracoCommunityCleanup_unpublishedPages"],
    textTerms: ["umbracoCommunityCleanup_overviewKeepPages"],
  },
  {
    name: "Assemblies",
    values: [{ name: "CodeScan:Assemblies" }],
    noteTerms: ["umbracoCommunityCleanup_unusedDictionaryItems", "umbracoCommunityCleanup_unusedProperties"],
    textTerms: ["umbracoCommunityCleanup_overviewAssemblies"],
  },
  {
    name: "SkipTabs / SkipTypes / SkipProperties",
    values: [
      { name: "UnusedProperties:SkipTabs", label: "SkipTabs" },
      { name: "UnusedProperties:SkipTypes", label: "SkipTypes" },
      { name: "UnusedProperties:SkipProperties", label: "SkipProperties" },
    ],
    noteTerms: ["umbracoCommunityCleanup_unusedProperties"],
    textTerms: [
      "umbracoCommunityCleanup_overviewSkipRules1",
      "umbracoCommunityCleanup_overviewSkipRules2",
      "umbracoCommunityCleanup_overviewSkipRules3",
      "umbracoCommunityCleanup_overviewSkipRules4",
    ],
  },
  {
    name: "Umbraco:CMS:Content:DisableDeleteWhenReferenced",
    values: [],
    noteTerms: [
      "umbracoCommunityCleanup_overviewUmbracoSetting",
      "umbracoCommunityCleanup_unusedMedia",
      "umbracoCommunityCleanup_unpublishedPages",
    ],
    textTerms: ["umbracoCommunityCleanup_overviewDisableDelete"],
  },
];

const SETTINGS_JSON = `"UmbracoCommunityCleanup": {
  "UnusedMedia": { "ExtraSources": [] },
  "UnpublishedPages": { "SkipDocumentTypes": [], "KeepPagesWithValueIn": [], "ExtraSources": [] },
  "CodeScan": { "Assemblies": [] },
  "UnusedProperties": { "SkipTabs": [], "SkipTypes": [], "SkipProperties": [] }
}`;

export function countSettingMistakes(settings?: CleanupSettingsResponseModel) {
  if (!settings) {
    return 0;
  }

  const wrongForms = settings.settings.filter((setting) => setting.hasWrongForm).length;
  const wrongValues = settings.settings.flatMap((setting) => setting.values).filter((value) => value.problem).length;

  return settings.unknownNames.length + wrongForms + wrongValues;
}

/** What each setting does, with its value on the server that shows the page. */
@customElement("umbraco-community-cleanup-overview-settings")
export class UmbracoCommunityCleanupOverviewSettingsElement extends UmbLitElement {
  @property({ attribute: false })
  settings?: CleanupSettingsResponseModel;

  @property({ type: Boolean })
  failed = false;

  #renderTexts(terms: Array<string>) {
    return terms.map((term) => html`<p>${this.localize.term(term)}</p>`);
  }

  #renderNotice(text: string) {
    return html`<p class="notice">${text}</p>`;
  }

  #renderNotSet() {
    return html`<p class="note">${this.localize.term("umbracoCommunityCleanup_overviewNotSet")}</p>`;
  }

  #renderProblems(setting: CleanupSettingResponseModel) {
    const wrongValues = setting.values.filter((value) => value.problem);

    return html`
      ${setting.hasWrongForm
        ? this.#renderNotice(this.localize.term("umbracoCommunityCleanup_overviewWrongForm"))
        : nothing}
      ${wrongValues.map((value) =>
        this.#renderNotice(this.localize.term(`umbracoCommunityCleanup_overviewProblem${value.problem}`, value.text)),
      )}
    `;
  }

  #renderValues(setting: CleanupSettingResponseModel) {
    const isNotSet = setting.values.length === 0 && !setting.hasWrongForm;
    if (isNotSet) {
      return this.#renderNotSet();
    }

    return html`
      ${setting.values.length > 0
        ? html`
            <ul>
              ${setting.values.map((value) => html`<li><code class=${value.problem ? "wrong" : ""}>${value.text}</code></li>`)}
            </ul>
          `
        : nothing}
      ${this.#renderProblems(setting)}
    `;
  }

  #renderValue(value: SettingValue) {
    const setting = this.settings?.settings.find((item) => item.name === value.name);
    if (!setting) {
      return nothing;
    }

    const label = value.labelTerm ? this.localize.term(value.labelTerm) : value.label;

    return html`
      <div class="value">${label ? html`<p class="note">${label}</p>` : nothing} ${this.#renderValues(setting)}</div>
    `;
  }

  #renderOnOff() {
    const term = this.settings?.disableDeleteWhenReferenced
      ? "umbracoCommunityCleanup_overviewOn"
      : "umbracoCommunityCleanup_overviewOff";

    return html`<ul><li><code>${this.localize.term(term)}</code></li></ul>`;
  }

  #renderCurrent(setting: SettingLine) {
    if (!this.settings) {
      return nothing;
    }

    return html`
      <dd class="current">
        <p class="title">${this.localize.term("umbracoCommunityCleanup_overviewCurrentValue")}</p>
        ${setting.values.length > 0 ? setting.values.map((value) => this.#renderValue(value)) : this.#renderOnOff()}
      </dd>
    `;
  }

  #renderSetting(setting: SettingLine) {
    const notes = setting.noteTerms.map((term) => this.localize.term(term)).join(", ");
    const [firstTerm, ...otherTerms] = setting.textTerms;

    return html`
      <div class="setting">
        <dt><code>${setting.name}</code> <span class="note">${notes}</span></dt>
        <dd class="text">
          ${this.#renderTexts([firstTerm])}
          ${setting.example ? html`<p><code>${setting.example}</code></p>` : nothing}
          ${this.#renderTexts(otherTerms)}
        </dd>
        ${this.#renderCurrent(setting)}
      </div>
    `;
  }

  #renderUnknownNames() {
    const names = this.settings?.unknownNames ?? [];

    return names.map((name) =>
      this.#renderNotice(this.localize.term("umbracoCommunityCleanup_overviewUnknownName", name)),
    );
  }

  override render() {
    return html`
      <p>${this.localize.term("umbracoCommunityCleanup_overviewSettingsIntro")}</p>
      <umb-code-block language="JSON" copy>${SETTINGS_JSON}</umb-code-block>
      ${this.failed
        ? this.#renderNotice(this.localize.term("umbracoCommunityCleanup_overviewSettingsFailed"))
        : nothing}
      ${this.#renderUnknownNames()}
      <dl>${SETTING_LINES.map((setting) => this.#renderSetting(setting))}</dl>
    `;
  }

  static override styles = [
    UmbTextStyles,
    css`
      :host {
        display: block;
        container-type: inline-size;
      }

      p,
      dl,
      dd,
      ul {
        margin: 0;
      }

      p + p {
        margin-top: var(--uui-size-space-1);
      }

      umb-code-block {
        margin: var(--uui-size-space-5) 0;
      }

      .setting {
        display: grid;
        grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
        grid-template-rows: auto 1fr;
        column-gap: var(--uui-size-space-6);
        padding: var(--uui-size-space-5) 0;
        border-top: 1px solid var(--uui-color-divider);
      }

      .setting:last-child {
        padding-bottom: 0;
      }

      dt {
        margin-bottom: var(--uui-size-space-1);
        font-weight: 700;
      }

      dt,
      .text {
        grid-column: 1;
      }

      .current {
        grid-column: 2;
        grid-row: 1 / span 2;
      }

      .title {
        font-weight: 700;
      }

      .value + .value {
        margin-top: var(--uui-size-space-3);
      }

      ul {
        display: flex;
        flex-wrap: wrap;
        gap: var(--uui-size-space-2);
        margin-top: var(--uui-size-space-1);
        padding: 0;
        list-style: none;
      }

      code {
        overflow-wrap: anywhere;
      }

      li code {
        padding: 2px var(--uui-size-space-2);
        border-radius: var(--uui-border-radius);
        background-color: var(--uui-color-surface-alt);
        box-decoration-break: clone;
      }

      code.wrong {
        text-decoration: underline wavy var(--uui-color-danger-standalone);
        text-underline-offset: 3px;
      }

      .note {
        color: var(--uui-color-text-alt);
        font-size: var(--uui-type-small-size);
        font-weight: 400;
      }

      .notice {
        margin-top: var(--uui-size-space-2);
        padding: var(--uui-size-space-2) var(--uui-size-space-4);
        border-left: 4px solid var(--uui-color-warning-standalone);
        background-color: var(--uui-color-surface-alt);
        overflow-wrap: anywhere;
      }

      dl {
        margin-top: var(--uui-size-space-5);
      }

      @container (max-width: 700px) {
        .setting {
          grid-template-columns: minmax(0, 1fr);
        }

        .current {
          grid-column: 1;
          grid-row: auto;
          margin-top: var(--uui-size-space-3);
        }
      }
    `,
  ];
}

export default UmbracoCommunityCleanupOverviewSettingsElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-overview-settings": UmbracoCommunityCleanupOverviewSettingsElement;
  }
}
