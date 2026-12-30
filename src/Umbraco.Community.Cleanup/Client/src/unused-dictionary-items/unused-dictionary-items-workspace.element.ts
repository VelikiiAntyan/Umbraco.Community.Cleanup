import { customElement, html, state } from "@umbraco-cms/backoffice/external/lit";
import type { TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UmbTableColumn, UmbTableItem } from "@umbraco-cms/backoffice/components";
import { UMB_EDIT_DICTIONARY_WORKSPACE_PATH_PATTERN } from "@umbraco-cms/backoffice/dictionary";
import { blobDownload } from "@umbraco-cms/backoffice/utils";
import {
  getUnusedDictionaryItems,
  postUnusedDictionaryItemsDelete,
  postUnusedDictionaryItemsExport,
} from "../api/index.js";
import type {
  DeleteUnusedDictionaryItemResultModel,
  UnusedDictionaryItemLanguageResponseModel,
  UnusedDictionaryItemResponseModel,
  UnusedDictionaryItemsOrderBy,
  UnusedDictionaryItemsPageResponseModel,
} from "../api/index.js";
import { CleanupListWorkspaceBase, cleanupListStyles, splitIds } from "../components/list-workspace-base.js";
import type { CleanupDialogItem, CleanupNotice, CleanupSection } from "../components/list-workspace-base.js";
import type { CleanupFilter, CleanupOption } from "../components/filter-chip.element.js";
import { dictionaryIcon } from "../section/overview-icons.js";

const COLUMN_KEY: UnusedDictionaryItemsOrderBy = "Key";
const COLUMN_VALUE: UnusedDictionaryItemsOrderBy = "Value";
const COLUMN_PARENT: UnusedDictionaryItemsOrderBy = "Parent";
const COLUMN_ITEMS_BELOW: UnusedDictionaryItemsOrderBy = "ItemsBelow";
const VALUE_COLUMN_PREFIX = `${COLUMN_VALUE}:`;

const KEY_MIN_WIDTH = 180;
const TEXT_MIN_WIDTH = 110;
// Parts of the table in percent, so the columns are narrow on a laptop and wide on a large screen
const VALUES_SHARE = 45;
const PARENT_SHARE = 12;
const ITEMS_BELOW_WIDTH = 100;

const ICON = "icon-book-alt";
const MAX_IDS_PER_REQUEST = 500;
const ZIP_MIME_TYPE = "application/zip";

const FILTER_YES = "true";
const FILTER_NO = "false";

const PARAM_KEY = "key";
const PARAM_HAS_ITEMS_BELOW = "hasItemsBelow";
const PARAM_HAS_VALUE = "hasValue";

@customElement("umbraco-community-cleanup-unused-dictionary-items-workspace")
export class UnusedDictionaryItemsWorkspaceElement extends CleanupListWorkspaceBase<UnusedDictionaryItemResponseModel> {
  protected readonly section: CleanupSection = "translation";

  @state()
  private _languages: Array<UnusedDictionaryItemLanguageResponseModel> = [];

  @state()
  private _key = "";

  @state()
  private _hasItemsBelow = "";

  @state()
  private _hasValue = "";

  @state()
  private _action?: "download" | "delete";

  constructor() {
    super();
    this._orderBy = COLUMN_KEY;
  }

  protected async fetchPage(skip: number, take: number) {
    const isValueOrder = this._orderBy.startsWith(VALUE_COLUMN_PREFIX);
    const orderBy = isValueOrder ? COLUMN_VALUE : (this._orderBy as UnusedDictionaryItemsOrderBy);
    const orderLanguage = isValueOrder ? this._orderBy.substring(VALUE_COLUMN_PREFIX.length) : undefined;

    const query = {
      skip,
      take,
      key: this._key.trim() || undefined,
      hasItemsBelow: this._hasItemsBelow ? this._hasItemsBelow === FILTER_YES : undefined,
      hasValue: this._hasValue ? this._hasValue === FILTER_YES : undefined,
      orderBy,
      orderLanguage,
      orderDescending: this._orderDescending,
    };

    return this.request(getUnusedDictionaryItems({ query }));
  }

  protected itemName(item: UnusedDictionaryItemResponseModel) {
    return item.key;
  }

  protected hasFilters() {
    const hasFilters = this._key !== "" || this._hasItemsBelow !== "" || this._hasValue !== "";

    return hasFilters;
  }

  protected writeFilterState(params: URLSearchParams) {
    const key = this._key.trim();
    if (key) {
      params.set(PARAM_KEY, key);
    }

    if (this._hasItemsBelow) {
      params.set(PARAM_HAS_ITEMS_BELOW, this._hasItemsBelow);
    }

    if (this._hasValue) {
      params.set(PARAM_HAS_VALUE, this._hasValue);
    }
  }

  protected readFilterState(params: URLSearchParams) {
    this._key = params.get(PARAM_KEY) ?? "";
    this._hasItemsBelow = this.#readYesNo(params.get(PARAM_HAS_ITEMS_BELOW));
    this._hasValue = this.#readYesNo(params.get(PARAM_HAS_VALUE));
  }

  #readYesNo(value: string | null) {
    const isYesOrNo = value === FILTER_YES || value === FILTER_NO;

    return isYesOrNo ? value : "";
  }

  protected override itemsLoaded(page: UnusedDictionaryItemsPageResponseModel) {
    this._languages = page.languages;
    this._isDeleteForbidden = page.isDeleteForbidden;
  }

  protected resetFilters() {
    this._key = "";
    this._hasItemsBelow = "";
    this._hasValue = "";
  }

  #downloadSelected() {
    this.runAction(async () => {
      this._action = "download";
      const ids = [...this._selection];

      const files: Array<Blob> = [];
      for (const part of splitIds(ids, MAX_IDS_PER_REQUEST)) {
        const { data } = await this.request(postUnusedDictionaryItemsExport({ body: { ids: part } }));
        if (!data) {
          this.notificationContext?.peek("danger", {
            data: {
              headline: this.localize.term("umbracoCommunityCleanup_dictionaryDownloadFailedHeadline"),
              message: this.localize.term("umbracoCommunityCleanup_dictionaryDownloadFailedMessage"),
            },
          });
          return;
        }

        files.push(data);
      }

      const fileName = this.#exportFileName();
      files.forEach((file, index) => {
        const suffix = files.length > 1 ? `-${index + 1}` : "";
        blobDownload(file, `${fileName}${suffix}.zip`, ZIP_MIME_TYPE);
      });
    });
  }

  #deleteSelected() {
    this.runAction(async () => {
      this._action = "delete";
      const ids = [...this._selection];

      const confirmed = await this.confirmItems({
        verb: "delete",
        headline: this.localize.term("umbracoCommunityCleanup_dictionaryDeleteHeadline"),
        text: this.countTerm("umbracoCommunityCleanup_dictionaryDeleteText", ids.length),
        warnings: [{ level: "info", text: this.localize.term("umbracoCommunityCleanup_dictionaryRestoreText") }],
        willProcess: ids.map((id) => this.#dialogItem(id)),
        willNotProcess: [],
        confirmLabel: this.localize.term("umbracoCommunityCleanup_deleteConfirm"),
      });
      if (!confirmed) {
        return;
      }

      await this.processItems<DeleteUnusedDictionaryItemResultModel>({
        verb: "delete",
        parts: splitIds(ids, MAX_IDS_PER_REQUEST),
        send: (part) => postUnusedDictionaryItemsDelete({ body: { ids: part } }),
        readResult: (result) => ({
          id: result.id,
          name: this.nameOf(result.id, result.key),
          reason: result.status === "Deleted" ? undefined : this.#statusText(result),
        }),
        doneHeadline: this.localize.term("umbracoCommunityCleanup_deletedHeadline"),
        doneMessage: (count) => this.countTerm("umbracoCommunityCleanup_dictionaryDeletedMessage", count),
        failedHeadline: (count) => this.countTerm("umbracoCommunityCleanup_dictionaryNotDeletedHeadline", count),
      });
    });
  }

  #dialogItem(id: string): CleanupDialogItem {
    const item = this.selectedItems.get(id);

    const notes: Array<CleanupNotice> = [];
    if (item && item.itemsBelow > 0) {
      notes.push({
        level: "warning",
        text: this.countTerm("umbracoCommunityCleanup_dictionaryItemsBelowNote", item.itemsBelow),
      });
    }

    const dialogItem = {
      id,
      name: this.nameOf(id),
      notes,
    };

    return dialogItem;
  }

  #statusText(result: DeleteUnusedDictionaryItemResultModel) {
    switch (result.status) {
      case "NotFound":
        return this.localize.term("umbracoCommunityCleanup_statusNotFound");
      case "InUse":
        return this.localize.term("umbracoCommunityCleanup_dictionaryStatusInUse");
      default:
        return this.failedText(result.message);
    }
  }

  #exportFileName() {
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, "0");
    const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
    const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

    return `dictionary-items-${date}-${time}`;
  }

  get #columns(): Array<UmbTableColumn> {
    const valueColumns: Array<UmbTableColumn> = this._languages.map((language) => ({
      name: language.name,
      alias: `${VALUE_COLUMN_PREFIX}${language.isoCode}`,
      allowSorting: true,
      width: `${VALUES_SHARE / this._languages.length}%`,
    }));

    return [
      {
        name: this.localize.term("umbracoCommunityCleanup_dictionaryColumnKey"),
        alias: COLUMN_KEY,
        allowSorting: true,
      },
      ...valueColumns,
      {
        name: this.localize.term("umbracoCommunityCleanup_dictionaryColumnParent"),
        alias: COLUMN_PARENT,
        allowSorting: true,
        width: `${PARENT_SHARE}%`,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_dictionaryColumnItemsBelow"),
        alias: COLUMN_ITEMS_BELOW,
        allowSorting: true,
        width: `${ITEMS_BELOW_WIDTH}px`,
        align: "right",
      },
    ];
  }

  protected buildRow(item: UnusedDictionaryItemResponseModel): UmbTableItem {
    const valueCells = item.values.map((value) => ({
      columnAlias: `${VALUE_COLUMN_PREFIX}${value.isoCode}`,
      value: this.#renderText(value.value),
    }));

    return {
      id: item.id,
      icon: ICON,
      data: [
        { columnAlias: COLUMN_KEY, value: this.#renderKey(item) },
        ...valueCells,
        { columnAlias: COLUMN_PARENT, value: this.#renderText(item.parentKey ?? "") },
        {
          columnAlias: COLUMN_ITEMS_BELOW,
          value: this.#renderFixedWidth(ITEMS_BELOW_WIDTH, this.localize.number(item.itemsBelow)),
        },
      ],
    };
  }

  #renderFixedWidth(width: number, content: unknown): TemplateResult {
    return html`<div style="min-width: ${width}px;">${content}</div>`;
  }

  // At most two lines, the full text is in the tooltip
  #renderText(text: string): TemplateResult {
    return html`<div
      dir="auto"
      style="min-width: ${TEXT_MIN_WIDTH}px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;"
      title=${text}
      >${text}</div
    >`;
  }

  #renderKey(item: UnusedDictionaryItemResponseModel): TemplateResult {
    const href = UMB_EDIT_DICTIONARY_WORKSPACE_PATH_PATTERN.generateAbsolute({ unique: item.id });

    return html`<div style="min-width: ${KEY_MIN_WIDTH}px; overflow-wrap: anywhere;">
      ${this.renderName(item.key, href)} ${this.renderReason(item.id)}
    </div>`;
  }

  get #yesNoOptions(): Array<CleanupOption> {
    return [
      { name: this.localize.term("umbracoCommunityCleanup_filterYes"), value: FILTER_YES },
      { name: this.localize.term("umbracoCommunityCleanup_filterNo"), value: FILTER_NO },
    ];
  }

  protected get filters(): Array<CleanupFilter> {
    return [
      {
        type: "text",
        key: PARAM_KEY,
        label: this.localize.term("umbracoCommunityCleanup_dictionaryFilterKey"),
        value: this._key,
        onChange: (value) => (this._key = value),
      },
      {
        type: "select",
        key: PARAM_HAS_ITEMS_BELOW,
        label: this.localize.term("umbracoCommunityCleanup_dictionaryFilterHasItemsBelow"),
        value: this._hasItemsBelow,
        options: this.#yesNoOptions,
        onChange: (value) => (this._hasItemsBelow = value),
      },
      {
        type: "select",
        key: PARAM_HAS_VALUE,
        label: this.localize.term("umbracoCommunityCleanup_dictionaryFilterHasValue"),
        value: this._hasValue,
        options: this.#yesNoOptions,
        onChange: (value) => (this._hasValue = value),
      },
    ];
  }

  #renderActions() {
    const count = this._selection.length;
    const isDownloading = this._busy && this._action === "download";
    const isDeleting = this._busy && this._action === "delete" && this._progress !== undefined;

    return html`
      <uui-button
        look="secondary"
        label=${this.localize.term("umbracoCommunityCleanup_dictionaryDownload")}
        ?disabled=${count === 0 || this._busy}
        .state=${isDownloading ? "waiting" : undefined}
        @click=${() => this.#downloadSelected()}></uui-button>
      <uui-button
        look="primary"
        color="danger"
        label=${this.localize.term("umbracoCommunityCleanup_deleteConfirm")}
        ?disabled=${count === 0 || this._busy || this._isDeleteForbidden}
        .state=${isDeleting ? "waiting" : undefined}
        @click=${() => this.#deleteSelected()}></uui-button>
    `;
  }

  override render() {
    return this.renderLayout({
      icon: dictionaryIcon,
      headline: this.localize.term("umbracoCommunityCleanup_unusedDictionaryItems"),
      description: this.localize.term("umbracoCommunityCleanup_dictionaryDescription"),
      unitText: (count) => this.localize.term("umbracoCommunityCleanup_dictionaryUnit", count),
      notices: this.renderDeleteForbidden(),
      actions: this.#renderActions(),
      columns: this.#columns,
      emptyText: this.localize.term("umbracoCommunityCleanup_dictionaryEmpty"),
      emptyFilteredText: this.localize.term("umbracoCommunityCleanup_dictionaryEmptyFiltered"),
    });
  }

  static override styles = cleanupListStyles;
}

export default UnusedDictionaryItemsWorkspaceElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-unused-dictionary-items-workspace": UnusedDictionaryItemsWorkspaceElement;
  }
}
