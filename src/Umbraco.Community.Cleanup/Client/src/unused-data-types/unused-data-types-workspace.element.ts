import { css, customElement, html, state } from "@umbraco-cms/backoffice/external/lit";
import type { UmbTableColumn, UmbTableItem } from "@umbraco-cms/backoffice/components";
import { UMB_EDIT_DATA_TYPE_WORKSPACE_PATH_PATTERN } from "@umbraco-cms/backoffice/data-type";
import {
  getUnusedDataTypes,
  getUnusedDataTypesFilterOptions,
  postUnusedDataTypesDelete,
} from "../api/index.js";
import type {
  DeleteUnusedDataTypeResultModel,
  UnusedDataTypeResponseModel,
  UnusedDataTypesFilterOptionsResponseModel,
  UnusedDataTypesPageResponseModel,
  UnusedDataTypesOrderBy,
} from "../api/index.js";
import { CleanupListWorkspaceBase, cleanupListStyles, narrowTable, splitIds } from "../components/list-workspace-base.js";
import type { CleanupApiResult, CleanupListPage, CleanupSection } from "../components/list-workspace-base.js";
import type { CleanupFilter } from "../components/filter-chip.element.js";
import { readDateParam, startOfLocalDay, startOfNextLocalDay, writeDateParam } from "../components/dates.js";
import { renderPath, splitPath } from "../components/names.js";
import { dataTypesIcon } from "../section/overview-icons.js";

const ROOT_FOLDER_ID = -1;
const MAX_IDS_PER_REQUEST = 500;

const COLUMN_NAME: UnusedDataTypesOrderBy = "Name";
const COLUMN_EDITOR: UnusedDataTypesOrderBy = "Editor";
const COLUMN_EDITOR_UI: UnusedDataTypesOrderBy = "EditorUi";
const COLUMN_FOLDER: UnusedDataTypesOrderBy = "Folder";
const COLUMN_CREATED: UnusedDataTypesOrderBy = "Created";
const COLUMN_LAST_SAVED: UnusedDataTypesOrderBy = "LastSaved";

const PARAM_EDITOR = "editor";
const PARAM_FOLDER = "folder";
const PARAM_CREATOR = "creator";
const PARAM_CREATED_FROM = "createdFrom";
const PARAM_CREATED_TO = "createdTo";

@customElement("umbraco-community-cleanup-unused-data-types-workspace")
export class UnusedDataTypesWorkspaceElement extends CleanupListWorkspaceBase<UnusedDataTypeResponseModel> {
  protected readonly section: CleanupSection = "settings";

  @state()
  private _options?: UnusedDataTypesFilterOptionsResponseModel;

  @state()
  private _editorAlias = "";

  @state()
  private _folderId = "";

  @state()
  private _creatorId = "";

  @state()
  private _createdFrom = "";

  @state()
  private _createdTo = "";

  constructor() {
    super();
    this._orderBy = COLUMN_NAME;
  }

  protected override firstLoad() {
    this.loadFilterOptions();
    this.loadPage();
  }

  get #filterQuery() {
    return {
      editorAlias: this._editorAlias || undefined,
      folderId: this._folderId ? Number(this._folderId) : undefined,
      creatorId: this._creatorId ? Number(this._creatorId) : undefined,
      createdFrom: this._createdFrom ? startOfLocalDay(this._createdFrom) : undefined,
      createdTo: this._createdTo ? startOfNextLocalDay(this._createdTo) : undefined,
    };
  }

  protected override async loadFilterOptions() {
    const data = await this.requestFilterOptions(getUnusedDataTypesFilterOptions({ query: this.#filterQuery }));
    if (!data) {
      return;
    }

    this._options = data;
    this.onFilterOptionsLoaded();
  }

  protected override reconcileFilters() {
    const editors = (this._options?.editors ?? []).map((editor) => editor.alias);
    const folders = (this._options?.folders ?? []).map((folder) => String(folder.id));
    const creators = (this._options?.creators ?? []).map((creator) => String(creator.id));

    const editorAlias = this.keepOption(this._editorAlias, editors);
    const folderId = this.keepOption(this._folderId, folders);
    const creatorId = this.keepOption(this._creatorId, creators);
    const changed = editorAlias !== this._editorAlias || folderId !== this._folderId || creatorId !== this._creatorId;

    this._editorAlias = editorAlias;
    this._folderId = folderId;
    this._creatorId = creatorId;

    return changed;
  }

  protected fetchPage(skip: number, take: number): Promise<CleanupApiResult<CleanupListPage<UnusedDataTypeResponseModel>>> {
    const query = {
      ...this.#filterQuery,
      skip,
      take,
      orderBy: this._orderBy as UnusedDataTypesOrderBy,
      orderDescending: this._orderDescending,
    };

    return this.request(getUnusedDataTypes({ query }));
  }

  protected override itemsLoaded(page: UnusedDataTypesPageResponseModel) {
    this._isDeleteForbidden = page.isDeleteForbidden;
  }

  protected itemName(item: UnusedDataTypeResponseModel) {
    return item.name;
  }

  protected buildRow(item: UnusedDataTypeResponseModel): UmbTableItem {
    return {
      id: item.id,
      icon: "icon-autofill",
      data: [
        { columnAlias: COLUMN_NAME, value: this.#renderName(item) },
        { columnAlias: COLUMN_EDITOR, value: item.editorAlias },
        { columnAlias: COLUMN_EDITOR_UI, value: item.editorUiAlias ?? "" },
        {
          columnAlias: COLUMN_FOLDER,
          value: renderPath(splitPath(item.folderPath ?? this.localize.term("umbracoCommunityCleanup_rootFolder"))),
        },
        { columnAlias: COLUMN_CREATED, value: this.renderDateAndUser(item.createDate, item.creatorName) },
        { columnAlias: COLUMN_LAST_SAVED, value: this.renderDateAndUser(item.lastSaveDate, item.lastSaveUserName) },
      ],
    };
  }

  protected hasFilters() {
    const hasFilters =
      this._editorAlias !== "" ||
      this._folderId !== "" ||
      this._creatorId !== "" ||
      this._createdFrom !== "" ||
      this._createdTo !== "";

    return hasFilters;
  }

  protected writeFilterState(params: URLSearchParams) {
    if (this._editorAlias) {
      params.set(PARAM_EDITOR, this._editorAlias);
    }

    if (this._folderId) {
      params.set(PARAM_FOLDER, this._folderId);
    }

    if (this._creatorId) {
      params.set(PARAM_CREATOR, this._creatorId);
    }

    writeDateParam(params, PARAM_CREATED_FROM, this._createdFrom);
    writeDateParam(params, PARAM_CREATED_TO, this._createdTo);
  }

  protected readFilterState(params: URLSearchParams) {
    this._editorAlias = params.get(PARAM_EDITOR) ?? "";
    this._folderId = this.readNumberParam(params, PARAM_FOLDER);
    this._creatorId = this.readNumberParam(params, PARAM_CREATOR);
    this._createdFrom = readDateParam(params, PARAM_CREATED_FROM);
    this._createdTo = readDateParam(params, PARAM_CREATED_TO);
  }

  protected resetFilters() {
    this._editorAlias = "";
    this._folderId = "";
    this._creatorId = "";
    this._createdFrom = "";
    this._createdTo = "";
  }

  #deleteSelected() {
    return this.runAction(async () => {
      const ids = [...this._selection];
      const confirmed = await this.confirmItems({
        verb: "delete",
        headline: this.localize.term("umbracoCommunityCleanup_deleteDataTypesHeadline"),
        text: this.countTerm("umbracoCommunityCleanup_deleteDataTypesText", ids.length),
        willProcess: ids.map((id) => ({ id, name: this.nameOf(id) })),
        willNotProcess: [],
        confirmLabel: this.localize.term("umbracoCommunityCleanup_deleteConfirm"),
      });

      if (!confirmed) {
        return;
      }

      await this.processItems<DeleteUnusedDataTypeResultModel>({
        verb: "delete",
        parts: splitIds(ids, MAX_IDS_PER_REQUEST),
        send: (part) => postUnusedDataTypesDelete({ body: { ids: part } }),
        readResult: (result) => ({
          id: result.id,
          name: this.nameOf(result.id, result.name),
          reason: result.status === "Deleted" ? undefined : this.#statusText(result),
        }),
        doneHeadline: this.localize.term("umbracoCommunityCleanup_deletedHeadline"),
        doneMessage: (count) => this.countTerm("umbracoCommunityCleanup_dataTypesDeletedMessage", count),
        failedHeadline: (count) => this.countTerm("umbracoCommunityCleanup_notDeletedDataTypesHeadline", count),
      });
    });
  }

  #statusText(result: DeleteUnusedDataTypeResultModel) {
    switch (result.status) {
      case "NotFound":
        return this.localize.term("umbracoCommunityCleanup_statusNotFound");
      case "InUse":
        return this.localize.term("umbracoCommunityCleanup_statusInUse");
      case "Protected":
        return this.localize.term("umbracoCommunityCleanup_statusProtected");
      default:
        return this.failedText(result.message);
    }
  }

  get #columns(): Array<UmbTableColumn> {
    return [
      {
        name: this.localize.term("umbracoCommunityCleanup_columnName"),
        alias: COLUMN_NAME,
        allowSorting: true,
        width: "22%",
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_columnEditor"),
        alias: COLUMN_EDITOR,
        allowSorting: true,
        width: "16%",
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_columnEditorUi"),
        alias: COLUMN_EDITOR_UI,
        allowSorting: true,
        width: "18%",
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_columnFolder"),
        alias: COLUMN_FOLDER,
        allowSorting: true,
        width: "16%",
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_columnCreated"),
        alias: COLUMN_CREATED,
        allowSorting: true,
        width: "14%",
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_columnLastSaved"),
        alias: COLUMN_LAST_SAVED,
        allowSorting: true,
        width: "14%",
      },
    ];
  }

  #renderName(item: UnusedDataTypeResponseModel) {
    const href = UMB_EDIT_DATA_TYPE_WORKSPACE_PATH_PATTERN.generateAbsolute({ unique: item.id });

    return html`${this.renderName(item.name, href)} ${this.renderReason(item.id)}`;
  }

  protected get filters(): Array<CleanupFilter> {
    return [
      {
        type: "select",
        key: PARAM_EDITOR,
        label: this.localize.term("umbracoCommunityCleanup_filterEditor"),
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
        key: PARAM_FOLDER,
        label: this.localize.term("umbracoCommunityCleanup_filterFolder"),
        value: this._folderId,
        options: this.buildOptions(
          this._options?.folders,
          (folder) => String(folder.id),
          (folder) =>
            folder.id === ROOT_FOLDER_ID ? this.localize.term("umbracoCommunityCleanup_rootFolder") : folder.path,
          undefined,
          (folder) => folder.count,
        ),
        hasPaths: true,
        onChange: (value) => (this._folderId = value),
      },
      {
        type: "select",
        key: PARAM_CREATOR,
        label: this.localize.term("umbracoCommunityCleanup_filterCreator"),
        value: this._creatorId,
        options: this.buildOptions(
          this._options?.creators,
          (creator) => String(creator.id),
          (creator) => creator.name,
          (creator) => creator.email,
          (creator) => creator.count,
        ),
        onChange: (value) => (this._creatorId = value),
      },
      {
        type: "date",
        key: PARAM_CREATED_FROM,
        label: this.localize.term("umbracoCommunityCleanup_filterCreatedFrom"),
        value: this._createdFrom,
        max: this._createdTo,
        onChange: (value) => (this._createdFrom = value),
      },
      {
        type: "date",
        key: PARAM_CREATED_TO,
        label: this.localize.term("umbracoCommunityCleanup_filterCreatedTo"),
        value: this._createdTo,
        min: this._createdFrom,
        onChange: (value) => (this._createdTo = value),
      },
    ];
  }

  override render() {
    return this.renderLayout({
      icon: dataTypesIcon,
      headline: this.localize.term("umbracoCommunityCleanup_unusedDataTypes"),
      description: this.localize.term("umbracoCommunityCleanup_unusedDataTypesDescription"),
      unitText: (count) => this.localize.term("umbracoCommunityCleanup_dataTypesUnit", count),
      notices: this.renderDeleteForbidden(),
      actions: html`
        <uui-button
          look="primary"
          color="danger"
          label=${this.localize.term("umbracoCommunityCleanup_deleteConfirm")}
          ?disabled=${this._selection.length === 0 || this._busy || this._isDeleteForbidden}
          .state=${this._busy ? "waiting" : undefined}
          @click=${this.#deleteSelected}></uui-button>
      `,
      columns: this.#columns,
      emptyText: this.localize.term("umbracoCommunityCleanup_dataTypesEmpty"),
      emptyFilteredText: this.localize.term("umbracoCommunityCleanup_dataTypesEmptyFiltered"),
    });
  }

  static override styles = [
    cleanupListStyles,
    css`
      .table-scroll umbraco-community-cleanup-table {
        min-width: max(100%, 1100px);
      }

      @container ${narrowTable} {
        .table-scroll umbraco-community-cleanup-table {
          min-width: max(100%, 1050px);
        }
      }
    `,
  ];
}

export default UnusedDataTypesWorkspaceElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-unused-data-types-workspace": UnusedDataTypesWorkspaceElement;
  }
}
