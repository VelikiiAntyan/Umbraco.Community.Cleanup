import { css, customElement, html, nothing, state } from "@umbraco-cms/backoffice/external/lit";
import type { TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UmbTableColumn, UmbTableItem } from "@umbraco-cms/backoffice/components";
import { UMB_EDIT_DOCUMENT_TYPE_WORKSPACE_PATH_PATTERN } from "@umbraco-cms/backoffice/document-type";
import { UMB_EDIT_MEDIA_TYPE_WORKSPACE_PATH_PATTERN } from "@umbraco-cms/backoffice/media-type";
import { UMB_EDIT_MEMBER_TYPE_WORKSPACE_PATH_PATTERN } from "@umbraco-cms/backoffice/member-type";
import {
  getUnusedProperties,
  getUnusedPropertiesAnalysis,
  getUnusedPropertiesAnalysisHistory,
  getUnusedPropertiesFilterOptions,
  postUnusedPropertiesAnalysis,
  postUnusedPropertiesDelete,
  postUnusedPropertiesUses,
} from "../api/index.js";
import type {
  DeleteUnusedPropertyResultModel,
  UnusedPropertiesAnalysisResponseModel,
  UnusedPropertiesFilterOptionsResponseModel,
  UnusedPropertiesOrderBy,
  UnusedPropertyKind,
  UnusedPropertyResponseModel,
  UnusedPropertyUsesItemResponseModel,
  UnusedPropertyUsesResponseModel,
} from "../api/index.js";
import {
  CleanupListWorkspaceBase,
  cleanupListStyles,
  isolate,
  narrowTable,
  splitIds,
} from "../components/list-workspace-base.js";
import type {
  CleanupApiResult,
  CleanupDialogItem,
  CleanupDialogSkippedItem,
  CleanupHiddenItems,
  CleanupListPage,
  CleanupNotice,
  CleanupSection,
} from "../components/list-workspace-base.js";
import type { CleanupFilter, CleanupOption } from "../components/filter-chip.element.js";
import { propertiesIcon } from "../section/overview-icons.js";

const COLUMN_NAME: UnusedPropertiesOrderBy = "Name";
const COLUMN_TYPE: UnusedPropertiesOrderBy = "Type";
const COLUMN_KIND: UnusedPropertiesOrderBy = "Kind";
const COLUMN_TAB_GROUP: UnusedPropertiesOrderBy = "TabGroup";
const COLUMN_DATA_TYPE: UnusedPropertiesOrderBy = "DataType";
const COLUMN_ITEMS: UnusedPropertiesOrderBy = "Items";
const COLUMN_LAST_VALUE: UnusedPropertiesOrderBy = "LastValue";

const VALUE_COLUMNS: Array<string> = [COLUMN_ITEMS, COLUMN_LAST_VALUE];
const KINDS: Array<string> = ["Document", "Element", "Media", "Member"];

const GUID_PATTERN = /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i;

// The values are in the styles, for a wide and for a narrow table
const NAME_MIN_WIDTH = "var(--name-min-width)";
const TYPE_WIDTH = "var(--type-width)";
const KIND_WIDTH = "var(--kind-width)";
const TAB_GROUP_WIDTH = "var(--tab-group-width)";
const DATA_TYPE_WIDTH = "var(--data-type-width)";
const ITEMS_WIDTH = "var(--items-width)";
const DATE_WIDTH = "var(--date-width)";

const DEFAULT_ICON = "icon-document";
const MAX_IDS_PER_REMOVE_REQUEST = 50;

const PARAM_KIND = "kind";
const PARAM_TYPE = "type";
const PARAM_EDITOR = "editor";
const PARAM_HAS_VALUES = "hasValues";
const PARAM_CUSTOM_EDITOR = "customEditor";
const SHOW = "show";
const FILTER_YES = "true";
const FILTER_NO = "false";

@customElement("umbraco-community-cleanup-unused-properties-workspace")
export class UnusedPropertiesWorkspaceElement extends CleanupListWorkspaceBase<UnusedPropertyResponseModel> {
  protected readonly section: CleanupSection = "settings";

  @state()
  private _options?: UnusedPropertiesFilterOptionsResponseModel;

  @state()
  private _kind = "";

  @state()
  private _typeId = "";

  @state()
  private _editorAlias = "";

  @state()
  private _hasValues = FILTER_NO;

  @state()
  private _hideCustomEditor = true;

  constructor() {
    super();
    this._orderBy = COLUMN_NAME;
  }

  get #analysis() {
    return this._analysisStatus as UnusedPropertiesAnalysisResponseModel | undefined;
  }

  get #filterQuery() {
    return {
      kind: this._kind ? (this._kind as UnusedPropertyKind) : undefined,
      typeId: this._typeId || undefined,
      editorAlias: this._editorAlias || undefined,
      hasValues: this._hasValues ? this._hasValues === FILTER_YES : undefined,
      hideCustomEditor: this._hideCustomEditor,
    };
  }

  protected override async loadFilterOptions() {
    const data = await this.requestFilterOptions(getUnusedPropertiesFilterOptions({ query: this.#filterQuery }));
    if (!data) {
      return;
    }

    this._options = data;
    this.onFilterOptionsLoaded();
  }

  protected override reconcileFilters() {
    const kinds: Array<string> = (this._options?.kinds ?? []).map((option) => option.kind);
    const typeIds = (this._options?.types ?? []).map((type) => type.id);
    const editors = (this._options?.editors ?? []).map((editor) => editor.alias);

    const kind = this.keepOption(this._kind, kinds);
    const typeId = this.keepOption(this._typeId, typeIds);
    const editorAlias = this.keepOption(this._editorAlias, editors);
    const changed = kind !== this._kind || typeId !== this._typeId || editorAlias !== this._editorAlias;

    this._kind = kind;
    this._typeId = typeId;
    this._editorAlias = editorAlias;

    return changed;
  }

  protected fetchPage(skip: number, take: number): Promise<CleanupApiResult<CleanupListPage<UnusedPropertyResponseModel>>> {
    const query = {
      ...this.#filterQuery,
      skip,
      take,
      orderBy: this._orderBy as UnusedPropertiesOrderBy,
      orderDescending: this._orderDescending,
    };

    return this.request(getUnusedProperties({ query }));
  }

  protected itemName(item: Pick<UnusedPropertyResponseModel, "typeName" | "name" | "alias">) {
    return `${isolate(item.typeName)}: ${isolate(item.name)} (${item.alias})`;
  }

  #loadAnalysis = () => getUnusedPropertiesAnalysis();

  #startAnalysis = () => postUnusedPropertiesAnalysis();

  #loadHistory = () => getUnusedPropertiesAnalysisHistory();

  protected buildRow(item: UnusedPropertyResponseModel): UmbTableItem {
    return {
      id: item.id,
      icon: item.typeIcon || DEFAULT_ICON,
      data: [
        { columnAlias: COLUMN_NAME, value: this.#renderNameCell(item) },
        { columnAlias: COLUMN_ITEMS, value: this.#renderFixedWidth(ITEMS_WIDTH, this.#renderItemsCell(item)) },
        {
          columnAlias: COLUMN_LAST_VALUE,
          value: this.#renderFixedWidth(DATE_WIDTH, item.lastValueDate ? this.#formatDate(item.lastValueDate) : ""),
        },
        { columnAlias: COLUMN_TYPE, value: this.#renderFixedWidth(TYPE_WIDTH, this.#renderTypeCell(item)) },
        { columnAlias: COLUMN_KIND, value: this.#renderFixedWidth(KIND_WIDTH, this.#kindText(item.kind)) },
        {
          columnAlias: COLUMN_TAB_GROUP,
          value: this.#renderFixedWidth(TAB_GROUP_WIDTH, this.renderName(this.#tabGroupText(item))),
        },
        { columnAlias: COLUMN_DATA_TYPE, value: this.#renderFixedWidth(DATA_TYPE_WIDTH, this.#renderDataTypeCell(item)) },
      ],
    };
  }

  protected hasFilters() {
    const hasFilters =
      this._kind !== "" ||
      this._typeId !== "" ||
      this._editorAlias !== "" ||
      this._hasValues !== FILTER_NO ||
      !this._hideCustomEditor;

    return hasFilters;
  }

  protected override hasNarrowingFilters() {
    return this._kind !== "" || this._typeId !== "" || this._editorAlias !== "" || this._hasValues === FILTER_YES;
  }

  get #hiddenItems(): CleanupHiddenItems {
    const names: Array<string> = [];
    if (this._hasValues === FILTER_NO) {
      names.push(this.localize.term("umbracoCommunityCleanup_propertiesHiddenWithValues"));
    }

    if (this._hideCustomEditor) {
      names.push(this.localize.term("umbracoCommunityCleanup_propertiesHiddenCustomEditor"));
    }

    return {
      names,
      showLabel: this.localize.term("umbracoCommunityCleanup_propertiesShowHidden"),
      show: () => {
        this._hideCustomEditor = false;
        this.#setHasValues("");
      },
    };
  }

  protected writeFilterState(params: URLSearchParams) {
    if (this._kind) {
      params.set(PARAM_KIND, this._kind);
    }

    if (this._typeId) {
      params.set(PARAM_TYPE, this._typeId);
    }

    if (this._editorAlias) {
      params.set(PARAM_EDITOR, this._editorAlias);
    }

    if (this._hasValues !== FILTER_NO) {
      params.set(PARAM_HAS_VALUES, this._hasValues);
    }

    if (!this._hideCustomEditor) {
      params.set(PARAM_CUSTOM_EDITOR, SHOW);
    }
  }

  protected readFilterState(params: URLSearchParams) {
    const kind = params.get(PARAM_KIND) ?? "";
    this._kind = KINDS.includes(kind) ? kind : "";
    const typeId = params.get(PARAM_TYPE) ?? "";
    this._typeId = GUID_PATTERN.test(typeId) ? typeId.toLowerCase() : "";
    this._editorAlias = params.get(PARAM_EDITOR) ?? "";
    this._hideCustomEditor = params.get(PARAM_CUSTOM_EDITOR) !== SHOW;
    const hasValues = params.get(PARAM_HAS_VALUES);
    this.#setHasValues(hasValues === FILTER_YES || hasValues === "" ? hasValues : FILTER_NO);
  }

  #setHasValues(value: string) {
    this._hasValues = value;
    if (value === FILTER_NO && VALUE_COLUMNS.includes(this._orderBy)) {
      this._orderBy = COLUMN_NAME;
      this._orderDescending = false;
    }
  }

  protected resetFilters() {
    this._kind = "";
    this._typeId = "";
    this._editorAlias = "";
    this._hideCustomEditor = true;
    this.#setHasValues(FILTER_NO);
  }

  #removeSelected() {
    return this.runAction(async () => {
      const ids = [...this._selection];
      const { data } = await this.request(postUnusedPropertiesUses({ body: { ids } }));
      if (!data) {
        this.notifyCheckFailed();
        return;
      }

      const removable = data.items
        .filter((item) => !item.isInUse && !item.isSkipped && !item.isForbidden)
        .sort((first, second) => this.#compareByTypeAndName(first, second));

      const skipped = this.#dialogSkippedItems(ids, data);

      const confirmed = await this.confirmItems({
        verb: "remove",
        headline: this.localize.term("umbracoCommunityCleanup_propertiesRemoveHeadline"),
        text:
          removable.length > 0
            ? this.countTerm("umbracoCommunityCleanup_propertiesRemoveText", removable.length)
            : this.localize.term("umbracoCommunityCleanup_propertiesNoneRemovable"),
        warnings: this.#dialogWarnings(removable),
        willProcess: this.#dialogItems(removable, data),
        willNotProcess: skipped,
        confirmLabel: this.localize.term("umbracoCommunityCleanup_propertiesRemoveConfirm"),
      });

      if (!confirmed) {
        return;
      }

      await this.processItems<DeleteUnusedPropertyResultModel>({
        verb: "remove",
        parts: this.#splitByType(removable),
        skipped,
        send: (part) => postUnusedPropertiesDelete({ body: { ids: part } }),
        readResult: (result) => ({
          id: result.id,
          name: this.nameOf(result.id, this.#resultName(result)),
          reason: result.status === "Removed" ? undefined : this.#statusText(result),
        }),
        doneHeadline: this.localize.term("umbracoCommunityCleanup_removedHeadline"),
        doneMessage: (count) => this.countTerm("umbracoCommunityCleanup_propertiesRemovedMessage", count),
        failedHeadline: (count) => this.countTerm("umbracoCommunityCleanup_propertiesNotRemovedHeadline", count),
      });
    });
  }

  #compareByTypeAndName(first: UnusedPropertyUsesItemResponseModel, second: UnusedPropertyUsesItemResponseModel) {
    const byType = first.typeName.localeCompare(second.typeName);
    if (byType !== 0) {
      return byType;
    }

    return first.name.localeCompare(second.name);
  }

  #dialogWarnings(removable: Array<UnusedPropertyUsesItemResponseModel>) {
    const warnings: Array<CleanupNotice> = [];
    if (this.#analysis?.isDeliveryApiEnabled) {
      warnings.push({ level: "warning", text: this.localize.term("umbracoCommunityCleanup_propertiesDeliveryApiNotice") });
    }

    const withValuesCount = removable.filter((item) => item.hasValues).length;
    if (withValuesCount > 0) {
      warnings.push({
        level: "danger",
        text: this.countTerm("umbracoCommunityCleanup_propertiesWithValuesWarning", withValuesCount),
      });
    }

    const customEditorCount = removable.filter((item) => item.hasCustomEditor).length;
    if (customEditorCount > 0) {
      warnings.push({
        level: "warning",
        text: this.countTerm("umbracoCommunityCleanup_propertiesCustomEditorWarning", customEditorCount),
      });
    }

    return warnings;
  }

  #dialogItems(removable: Array<UnusedPropertyUsesItemResponseModel>, uses: UnusedPropertyUsesResponseModel) {
    const typeItems = new Map<string, number>();
    for (const type of uses.types) {
      typeItems.set(type.id, type.items);
    }

    const notedTypeIds = new Set<string>();
    const items: Array<CleanupDialogItem> = [];
    for (const item of removable) {
      const notes = this.#dialogNotes(item, uses.changedSince);
      const reindexItems = typeItems.get(item.typeId) ?? 0;
      if (!notedTypeIds.has(item.typeId) && reindexItems > 0) {
        notes.unshift({
          level: "info",
          text: this.localize.term(
            "umbracoCommunityCleanup_propertiesReindexNote",
            reindexItems,
            this.localize.number(reindexItems),
            isolate(item.typeName),
          ),
        });
      }

      notedTypeIds.add(item.typeId);
      items.push({ id: item.id, name: this.itemName(item), notes });
    }

    return items;
  }

  #dialogNotes(item: UnusedPropertyUsesItemResponseModel, changedSince?: string | null) {
    const notes: Array<CleanupNotice> = [];
    if (item.directItems > 0) {
      notes.push({ level: "danger", text: this.countTerm("umbracoCommunityCleanup_propertiesValuesDirect", item.directItems) });
    }

    if (item.analysisBlockItems > 0) {
      notes.push({
        level: "danger",
        text: this.countTerm("umbracoCommunityCleanup_propertiesValuesInBlocks", item.analysisBlockItems),
      });
    }

    if (item.changedBlockItems > 0 && changedSince) {
      notes.push({
        level: "danger",
        text: this.localize.term(
          "umbracoCommunityCleanup_propertiesValuesInBlocksSince",
          item.changedBlockItems,
          this.localize.number(item.changedBlockItems),
          this.#formatDate(changedSince),
        ),
      });
    }

    if (item.hasCustomEditor) {
      notes.push({ level: "warning", text: this.localize.term("umbracoCommunityCleanup_propertiesCustomEditorNote") });
    }

    if (item.totalComposingTypes > 0) {
      const typeNames = item.composingTypes.map((typeName) => isolate(typeName)).join(", ");
      const moreTypes = item.totalComposingTypes - item.composingTypes.length;
      const moreText =
        moreTypes > 0
          ? ` ${this.localize.term("umbracoCommunityCleanup_propertiesMoreTypes", this.localize.number(moreTypes))}`
          : "";

      notes.push({
        level: "info",
        text: `${this.localize.term("umbracoCommunityCleanup_propertiesComposingTypesNote")} ${typeNames}${moreText}`,
      });
    }

    return notes;
  }

  #dialogSkippedItems(ids: Array<string>, uses: UnusedPropertyUsesResponseModel) {
    const usesById = new Map<string, UnusedPropertyUsesItemResponseModel>();
    for (const item of uses.items) {
      usesById.set(item.id, item);
    }

    const skippedItems: Array<CleanupDialogSkippedItem> = [];
    for (const id of ids) {
      const item = usesById.get(id);
      if (!item) {
        skippedItems.push({
          id,
          name: this.nameOf(id),
          reason: this.localize.term("umbracoCommunityCleanup_statusNotFound"),
        });
      } else if (item.isInUse) {
        skippedItems.push({
          id,
          name: this.itemName(item),
          reason: this.localize.term("umbracoCommunityCleanup_propertiesStatusInUse"),
        });
      } else if (item.isSkipped) {
        skippedItems.push({
          id,
          name: this.itemName(item),
          reason: this.localize.term("umbracoCommunityCleanup_propertiesStatusSkipped"),
        });
      } else if (item.isForbidden) {
        skippedItems.push({
          id,
          name: this.itemName(item),
          reason: this.localize.term("umbracoCommunityCleanup_statusForbidden"),
        });
      }
    }

    return skippedItems;
  }

  #splitByType(items: Array<UnusedPropertyUsesItemResponseModel>) {
    const idsByType = new Map<string, Array<string>>();
    for (const item of items) {
      const typeIds = idsByType.get(item.typeId) ?? [];
      typeIds.push(item.id);
      idsByType.set(item.typeId, typeIds);
    }

    const parts: Array<Array<string>> = [];
    for (const typeIds of idsByType.values()) {
      parts.push(...splitIds(typeIds, MAX_IDS_PER_REMOVE_REQUEST));
    }

    return parts;
  }

  #resultName(result: DeleteUnusedPropertyResultModel) {
    if (!result.alias || !result.typeName) {
      return undefined;
    }

    return `${isolate(result.typeName)}: ${result.alias}`;
  }

  #statusText(result: DeleteUnusedPropertyResultModel) {
    switch (result.status) {
      case "NotFound":
        return this.localize.term("umbracoCommunityCleanup_statusNotFound");
      case "InUse":
        return this.localize.term("umbracoCommunityCleanup_propertiesStatusInUse");
      case "Skipped":
        return this.localize.term("umbracoCommunityCleanup_propertiesStatusSkipped");
      case "Forbidden":
        return this.localize.term("umbracoCommunityCleanup_statusForbidden");
      default:
        return this.failedText(result.message);
    }
  }

  get #showsValueColumns() {
    return this._hasValues !== FILTER_NO;
  }

  override willUpdate(changedProperties: Map<PropertyKey, unknown>) {
    super.willUpdate(changedProperties);
    this.toggleAttribute("data-value-columns", this.#showsValueColumns);
  }

  get #valueColumns(): Array<UmbTableColumn> {
    if (!this.#showsValueColumns) {
      return [];
    }

    return [
      {
        name: this.localize.term("umbracoCommunityCleanup_propertiesColumnSavedValues"),
        alias: COLUMN_ITEMS,
        allowSorting: true,
        width: ITEMS_WIDTH,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_propertiesColumnLastValue"),
        alias: COLUMN_LAST_VALUE,
        allowSorting: true,
        width: DATE_WIDTH,
      },
    ];
  }

  get #columns(): Array<UmbTableColumn> {
    return [
      { name: this.localize.term("umbracoCommunityCleanup_columnName"), alias: COLUMN_NAME, allowSorting: true },
      ...this.#valueColumns,
      {
        name: this.localize.term("umbracoCommunityCleanup_columnType"),
        alias: COLUMN_TYPE,
        allowSorting: true,
        width: TYPE_WIDTH,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_propertiesColumnKind"),
        alias: COLUMN_KIND,
        allowSorting: true,
        width: KIND_WIDTH,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_propertiesColumnTabGroup"),
        alias: COLUMN_TAB_GROUP,
        allowSorting: true,
        width: TAB_GROUP_WIDTH,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_propertiesColumnDataType"),
        alias: COLUMN_DATA_TYPE,
        allowSorting: true,
        width: DATA_TYPE_WIDTH,
      },
    ];
  }

  #renderFixedWidth(width: string, content: unknown): TemplateResult {
    return html`<div style="min-width: ${width}; max-width: ${width}; overflow-wrap: anywhere;">${content}</div>`;
  }

  #renderSmall(text: string): TemplateResult {
    return html`<div style="color: var(--uui-color-text-alt); font-size: var(--uui-type-small-size);">${text}</div>`;
  }

  #typeEditorHref(item: UnusedPropertyResponseModel) {
    switch (item.kind) {
      case "Media":
        return UMB_EDIT_MEDIA_TYPE_WORKSPACE_PATH_PATTERN.generateAbsolute({ unique: item.typeId });
      case "Member":
        return UMB_EDIT_MEMBER_TYPE_WORKSPACE_PATH_PATTERN.generateAbsolute({ unique: item.typeId });
      default:
        return UMB_EDIT_DOCUMENT_TYPE_WORKSPACE_PATH_PATTERN.generateAbsolute({ unique: item.typeId });
    }
  }

  #renderNameCell(item: UnusedPropertyResponseModel): TemplateResult {
    return html`
      <div style="min-width: ${NAME_MIN_WIDTH}; overflow-wrap: anywhere;">
        ${this.renderName(item.name, this.#typeEditorHref(item))} ${this.#renderSmall(item.alias)}
        ${item.hasCustomEditor
          ? html`<div style="display: flex; margin-top: var(--uui-size-space-1);">
              <uui-tag look="primary" color="warning">
                ${this.localize.term("umbracoCommunityCleanup_propertiesCustomEditor")}
              </uui-tag>
            </div>`
          : nothing}
        ${this.renderReason(item.id)}
      </div>
    `;
  }

  #renderTypeCell(item: UnusedPropertyResponseModel): TemplateResult {
    return html`
      <div>${this.renderName(item.typeName)}</div>
      ${this.#renderSmall(item.typeAlias)}
      ${item.composingTypes > 0
        ? this.#renderSmall(this.countTerm("umbracoCommunityCleanup_propertiesCompositionOf", item.composingTypes))
        : nothing}
    `;
  }

  #tabGroupText(item: UnusedPropertyResponseModel) {
    const names: Array<string> = [];
    if (item.tabName) {
      names.push(item.tabName);
    }

    if (item.groupName) {
      names.push(item.groupName);
    }

    return names.join(" / ");
  }

  #renderDataTypeCell(item: UnusedPropertyResponseModel): TemplateResult {
    return html`
      <div>${this.renderName(item.dataTypeName)}</div>
      ${this.#renderSmall(item.editorAlias)}
    `;
  }

  #renderItemsCell(item: UnusedPropertyResponseModel): TemplateResult {
    if (!item.hasValues) {
      return html`<span style="opacity: 0.75;">${this.localize.term("umbracoCommunityCleanup_propertiesNoSavedValues")}</span>`;
    }

    return html`
      ${item.directItems > 0
        ? html`<div>${this.countTerm("umbracoCommunityCleanup_propertiesItems", item.directItems)}</div>`
        : nothing}
      ${item.blockItems > 0
        ? html`<div>${this.countTerm("umbracoCommunityCleanup_propertiesItemsInBlocks", item.blockItems)}</div>`
        : nothing}
    `;
  }

  #kindText(kind: string) {
    return this.localize.term(`umbracoCommunityCleanup_propertiesKind${kind}`);
  }

  #formatDate(date: string) {
    return this.localize.date(date, { dateStyle: "medium", timeStyle: "short" });
  }

  get #hasValuesOptions(): Array<CleanupOption> {
    const counts = new Map(this._options?.hasValues.map((option) => [String(option.hasValues), option.count]));
    const options = [
      { name: this.localize.term("umbracoCommunityCleanup_filterYes"), value: FILTER_YES, count: counts.get(FILTER_YES) },
      { name: this.localize.term("umbracoCommunityCleanup_filterNo"), value: FILTER_NO, count: counts.get(FILTER_NO) },
    ];

    return options.sort((a, b) => (b.count ?? 0) - (a.count ?? 0));
  }

  protected get filters(): Array<CleanupFilter> {
    return [
      {
        type: "select",
        key: PARAM_KIND,
        label: this.localize.term("umbracoCommunityCleanup_propertiesFilterKind"),
        value: this._kind,
        options: this.buildOptions(
          this._options?.kinds,
          (option) => option.kind,
          (option) => this.#kindText(option.kind),
          undefined,
          (option) => option.count,
        ),
        onChange: (value) => (this._kind = value),
      },
      {
        type: "select",
        key: PARAM_TYPE,
        label: this.localize.term("umbracoCommunityCleanup_filterType"),
        value: this._typeId,
        options: this.buildOptions(
          this._options?.types,
          (type) => type.id,
          (type) => type.name,
          (type) => type.alias,
          (type) => type.count,
        ),
        onChange: (value) => (this._typeId = value),
      },
      {
        type: "select",
        key: PARAM_EDITOR,
        label: this.localize.term("umbracoCommunityCleanup_propertiesFilterEditor"),
        value: this._editorAlias,
        options: this.buildOptions(
          this._options?.editors,
          (editor) => editor.alias,
          (editor) => editor.alias,
          undefined,
          (editor) => editor.count,
        ),
        onChange: (value) => (this._editorAlias = value),
      },
      {
        type: "select",
        key: PARAM_HAS_VALUES,
        label: this.localize.term("umbracoCommunityCleanup_propertiesFilterHasSavedValues"),
        value: this._hasValues,
        options: this.#hasValuesOptions,
        onChange: (value) => this.#setHasValues(value),
      },
      {
        type: "toggle",
        key: PARAM_CUSTOM_EDITOR,
        label: this.localize.term("umbracoCommunityCleanup_propertiesHideCustomEditor"),
        value: this._hideCustomEditor,
        onChange: (value) => (this._hideCustomEditor = value),
      },
    ];
  }

  #renderNotices() {
    const notices: Array<CleanupNotice> = [];
    if (this.#analysis?.hasInMemoryModels) {
      notices.push({ level: "danger", text: this.localize.term("umbracoCommunityCleanup_propertiesInMemoryModelsNotice") });
    }

    const forbiddenKinds = this.#analysis?.forbiddenKinds ?? [];
    if (forbiddenKinds.length > 0) {
      const kinds = forbiddenKinds.map((kind) => this.#kindText(kind)).join(", ");
      notices.push({ level: "warning", text: this.localize.term("umbracoCommunityCleanup_propertiesForbiddenNotice", kinds) });
    }

    if (this.#analysis?.hasSourceCodeModels) {
      notices.push({ level: "warning", text: this.localize.term("umbracoCommunityCleanup_propertiesSourceCodeModelsNotice") });
    }

    if (this.#analysis?.isDeliveryApiEnabled) {
      notices.push({ level: "warning", text: this.localize.term("umbracoCommunityCleanup_propertiesDeliveryApiNotice") });
    }

    return html`${notices.map((notice) => this.renderNotice(notice))}`;
  }

  override render() {
    const isRemoveOff = this.#analysis?.hasInMemoryModels === true;
    const hasSourceCodeModels = this.#analysis?.hasSourceCodeModels === true;
    const sourceCodeEmptyText = this.localize.term("umbracoCommunityCleanup_propertiesEmptySourceCodeModels");

    return this.renderLayout({
      icon: propertiesIcon,
      headline: this.localize.term("umbracoCommunityCleanup_unusedProperties"),
      description: this.localize.term("umbracoCommunityCleanup_propertiesDescription"),
      unitText: (count) => this.localize.term("umbracoCommunityCleanup_propertiesUnit", count),
      analysis: {
        load: this.#loadAnalysis,
        start: this.#startAnalysis,
        loadHistory: this.#loadHistory,
        changeUnitTerm: "umbracoCommunityCleanup_propertiesUnit",
        firstRunText: this.localize.term("umbracoCommunityCleanup_propertiesFirstRun"),
      },
      notices: this.#renderNotices(),
      actions: html`
        <uui-button
          look="primary"
          color="danger"
          label=${this.localize.term("umbracoCommunityCleanup_propertiesRemoveConfirm")}
          ?disabled=${this._selection.length === 0 || this._busy || isRemoveOff}
          .state=${this._busy ? "waiting" : undefined}
          @click=${this.#removeSelected}></uui-button>
      `,
      columns: this.#columns,
      emptyText: hasSourceCodeModels ? sourceCodeEmptyText : this.localize.term("umbracoCommunityCleanup_propertiesEmpty"),
      emptyFilteredText: hasSourceCodeModels
        ? sourceCodeEmptyText
        : this.localize.term("umbracoCommunityCleanup_propertiesEmptyFiltered"),
      hiddenItems: this.#hiddenItems,
    });
  }

  static override styles = [
    cleanupListStyles,
    css`
      .table-scroll umbraco-community-cleanup-table {
        --name-min-width: 200px;
        --type-width: 180px;
        --kind-width: 100px;
        --tab-group-width: 160px;
        --data-type-width: 200px;
        --items-width: 130px;
        --date-width: 160px;
      }

      /* Without the two columns of the values the table has enough room */
      @container ${narrowTable} {
        :host([data-value-columns]) .table-scroll umbraco-community-cleanup-table {
          --name-min-width: 180px;
          --type-width: 155px;
          --kind-width: 80px;
          --tab-group-width: 125px;
          --data-type-width: 180px;
          --items-width: 115px;
          --date-width: 128px;
        }
      }
    `,
  ];
}

export default UnusedPropertiesWorkspaceElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-unused-properties-workspace": UnusedPropertiesWorkspaceElement;
  }
}
