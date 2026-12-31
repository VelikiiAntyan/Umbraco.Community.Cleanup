import { css, customElement, html, state } from "@umbraco-cms/backoffice/external/lit";
import type { UmbTableColumn, UmbTableItem } from "@umbraco-cms/backoffice/components";
import { formatBytes } from "@umbraco-cms/backoffice/utils";
import {
  getUnusedMedia,
  getUnusedMediaAnalysis,
  getUnusedMediaAnalysisHistory,
  getUnusedMediaFilterOptions,
  postUnusedMediaAnalysis,
  postUnusedMediaDelete,
  postUnusedMediaUses,
} from "../api/index.js";
import type {
  DeleteUnusedMediaResultModel,
  DeleteUnusedMediaStatus,
  MediaUseResponseModel,
  MediaUsesItemResponseModel,
  MediaUsesStatus,
  UnusedMediaFilterOptionsResponseModel,
  UnusedMediaItemResponseModel,
  UnusedMediaOrderBy,
  UnusedMediaPageResponseModel,
} from "../api/index.js";
import {
  CleanupListWorkspaceBase,
  cleanupListStyles,
  narrowTable,
  partSizeFor,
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
import type { CleanupFilter } from "../components/filter-chip.element.js";
import {
  browserTimeZone,
  daysAgo,
  readDateParam,
  startOfLocalDay,
  startOfNextLocalDay,
  writeDateParam,
} from "../components/dates.js";
import { isolate } from "../components/names.js";
import { DEFAULT_MEDIA_AGE_IN_DAYS } from "../constants.js";
import { mediaIcon } from "../section/overview-icons.js";
import "./media-name-cell.element.js";
import "./media-preview-cell.element.js";

const COLUMN_PREVIEW = "Preview";
const COLUMN_NAME: UnusedMediaOrderBy = "Name";
const COLUMN_FILE_TYPE: UnusedMediaOrderBy = "FileType";
const COLUMN_FILE_SIZE: UnusedMediaOrderBy = "FileSize";
const COLUMN_DATE_ADDED: UnusedMediaOrderBy = "DateAdded";
const COLUMN_ADDED_BY: UnusedMediaOrderBy = "AddedBy";

const DEFAULT_ICON = "icon-picture";
const MAX_IDS_PER_MOVE_REQUEST = 5;
const ROOT_FOLDER_ID = -1;

const PARAM_FOLDER = "folder";
const PARAM_FILE_TYPE = "fileType";
const PARAM_ADDED_FROM = "addedFrom";
const PARAM_ADDED_TO = "addedTo";
const PARAM_ADDED_BY = "addedBy";
const PARAM_SHOW_USED_ONLY_IN_RECYCLE_BIN = "showUsedOnlyInRecycleBin";

@customElement("umbraco-community-cleanup-unused-media-workspace")
export class UnusedMediaWorkspaceElement extends CleanupListWorkspaceBase<UnusedMediaItemResponseModel> {
  protected readonly section: CleanupSection = "media";

  @state()
  private _options?: UnusedMediaFilterOptionsResponseModel;

  @state()
  private _folderId = "";

  @state()
  private _fileType = "";

  @state()
  private _addedById = "";

  @state()
  private _addedFrom = "";

  @state()
  private _addedTo = "";

  @state()
  private _hideUsedOnlyByTrashedItems = true;

  #defaultAddedTo = daysAgo(DEFAULT_MEDIA_AGE_IN_DAYS);

  #loadAnalysis = () => getUnusedMediaAnalysis();

  #startAnalysis = () => postUnusedMediaAnalysis({ query: { timeZoneId: browserTimeZone() } });

  #loadHistory = () => getUnusedMediaAnalysisHistory();

  constructor() {
    super();
    this._orderBy = COLUMN_NAME;
  }

  get #filterQuery() {
    return {
      folderId: this._folderId ? Number(this._folderId) : undefined,
      fileType: this._fileType || undefined,
      addedFrom: this._addedFrom ? startOfLocalDay(this._addedFrom) : undefined,
      addedTo: this._addedTo ? startOfNextLocalDay(this._addedTo) : undefined,
      addedById: this._addedById ? Number(this._addedById) : undefined,
      hideUsedOnlyByTrashedItems: this._hideUsedOnlyByTrashedItems,
    };
  }

  protected override async loadFilterOptions() {
    const data = await this.requestFilterOptions(getUnusedMediaFilterOptions({ query: this.#filterQuery }));
    if (!data) {
      return;
    }

    this._options = data;
    this.onFilterOptionsLoaded();
  }

  protected override reconcileFilters() {
    const folders = (this._options?.folders ?? []).map((folder) => String(folder.id));
    const fileTypes = (this._options?.fileTypes ?? []).map((fileType) => fileType.name);
    const users = (this._options?.addedBy ?? []).map((user) => String(user.id));

    const folderId = this.keepOption(this._folderId, folders);
    const fileType = this.keepOption(this._fileType, fileTypes);
    const addedById = this.keepOption(this._addedById, users);
    const changed =
      folderId !== this._folderId || fileType !== this._fileType || addedById !== this._addedById;

    this._folderId = folderId;
    this._fileType = fileType;
    this._addedById = addedById;

    return changed;
  }

  protected fetchPage(
    skip: number,
    take: number,
  ): Promise<CleanupApiResult<CleanupListPage<UnusedMediaItemResponseModel>>> {
    const query = {
      ...this.#filterQuery,
      skip,
      take,
      orderBy: this._orderBy as UnusedMediaOrderBy,
      orderDescending: this._orderDescending,
    };

    return this.request(getUnusedMedia({ query }));
  }

  protected itemName(item: UnusedMediaItemResponseModel) {
    return item.name;
  }

  protected override itemBytes(item: UnusedMediaItemResponseModel) {
    return item.fileSize ?? 0;
  }

  protected override totalBytes(page: UnusedMediaPageResponseModel) {
    return page.totalFileSize;
  }

  protected buildRow(item: UnusedMediaItemResponseModel): UmbTableItem {
    return {
      id: item.id,
      icon: item.icon || DEFAULT_ICON,
      data: [
        { columnAlias: COLUMN_PREVIEW, value: item },
        { columnAlias: COLUMN_NAME, value: { media: item, reason: this.reasonOf(item.id) } },
        { columnAlias: COLUMN_FILE_TYPE, value: item.fileType },
        { columnAlias: COLUMN_FILE_SIZE, value: this.#fileSizeText(item.fileSize) },
        { columnAlias: COLUMN_DATE_ADDED, value: this.renderDateAndUser(item.createDate) },
        { columnAlias: COLUMN_ADDED_BY, value: item.creatorName ? this.renderName(item.creatorName) : "" },
      ],
    };
  }

  #fileSizeText(fileSize?: number | null) {
    if (fileSize === undefined || fileSize === null) {
      return "";
    }

    return formatBytes(fileSize, { culture: this.localize.lang() });
  }

  protected hasFilters() {
    const hasFilters =
      this._folderId !== "" ||
      this._fileType !== "" ||
      this._addedById !== "" ||
      this._addedFrom !== "" ||
      this._addedTo !== this.#defaultAddedTo ||
      !this._hideUsedOnlyByTrashedItems;

    return hasFilters;
  }

  protected override hasNarrowingFilters() {
    const hasOption = this._folderId !== "" || this._fileType !== "" || this._addedById !== "";
    const hasOwnDate = this._addedTo !== "" && this._addedTo !== this.#defaultAddedTo;

    return hasOption || this._addedFrom !== "" || hasOwnDate;
  }

  get #hiddenItems(): CleanupHiddenItems {
    const names: Array<string> = [];
    if (this._addedTo !== "") {
      names.push(this.localize.term("umbracoCommunityCleanup_mediaHiddenNew", DEFAULT_MEDIA_AGE_IN_DAYS));
    }

    if (this._hideUsedOnlyByTrashedItems) {
      names.push(this.localize.term("umbracoCommunityCleanup_mediaHiddenUsedOnlyInRecycleBin"));
    }

    return {
      names,
      showLabel: this.localize.term("umbracoCommunityCleanup_mediaShowHidden"),
      show: () => {
        this._addedTo = "";
        this._hideUsedOnlyByTrashedItems = false;
      },
    };
  }

  protected writeFilterState(params: URLSearchParams) {
    if (this._folderId) {
      params.set(PARAM_FOLDER, this._folderId);
    }

    if (this._fileType) {
      params.set(PARAM_FILE_TYPE, this._fileType);
    }

    writeDateParam(params, PARAM_ADDED_FROM, this._addedFrom);
    writeDateParam(params, PARAM_ADDED_TO, this._addedTo, this.#defaultAddedTo);

    if (this._addedById) {
      params.set(PARAM_ADDED_BY, this._addedById);
    }

    if (!this._hideUsedOnlyByTrashedItems) {
      params.set(PARAM_SHOW_USED_ONLY_IN_RECYCLE_BIN, "true");
    }
  }

  protected readFilterState(params: URLSearchParams) {
    this._folderId = this.readNumberParam(params, PARAM_FOLDER);
    this._fileType = params.get(PARAM_FILE_TYPE) ?? "";

    this._addedFrom = readDateParam(params, PARAM_ADDED_FROM);
    this._addedTo = readDateParam(params, PARAM_ADDED_TO, this.#defaultAddedTo);

    this._addedById = this.readNumberParam(params, PARAM_ADDED_BY);

    this._hideUsedOnlyByTrashedItems = params.get(PARAM_SHOW_USED_ONLY_IN_RECYCLE_BIN) !== "true";
  }

  protected resetFilters() {
    this._folderId = "";
    this._fileType = "";
    this._addedById = "";
    this._addedFrom = "";
    this._addedTo = this.#defaultAddedTo;
    this._hideUsedOnlyByTrashedItems = true;
  }

  #moveSelected() {
    return this.runAction(async () => {
      const ids = [...this._selection];
      const { data } = await this.request(postUnusedMediaUses({ body: { ids } }));
      if (!data) {
        this.notifyCheckFailed();
        return;
      }

      const checks = new Map(data.items.map((item) => [item.id, item]));
      const willProcess: Array<CleanupDialogItem> = [];
      const willNotProcess: Array<CleanupDialogSkippedItem> = [];
      let usedOnlyInRecycleBinCount = 0;
      let moveRefusedCount = 0;

      for (const id of ids) {
        const check = checks.get(id);
        const name = this.nameOf(id, check?.name);
        if (!check) {
          willNotProcess.push({ id, name, reason: this.#statusText("NotFound") });
          continue;
        }

        if (check.status !== "CanMove") {
          willNotProcess.push({
            id,
            name,
            reason: this.#checkReason(check),
            shortReason: this.#statusText(check.status),
          });
          continue;
        }

        if (check.isMoveBlocked) {
          moveRefusedCount++;
          willNotProcess.push({
            id,
            name,
            reason: this.#moveBlockedReason(check),
            shortReason: this.localize.term("umbracoCommunityCleanup_moveBlocked"),
          });
          continue;
        }

        const notes: Array<CleanupNotice> = [];
        if (check.totalUses > 0) {
          usedOnlyInRecycleBinCount++;
          notes.push({ level: "warning", text: this.#usedByText(check) });
        }

        willProcess.push({ id, name, notes });
      }

      const warnings: Array<CleanupNotice> = [];
      if (usedOnlyInRecycleBinCount > 0) {
        warnings.push({
          level: "warning",
          text: this.countTerm("umbracoCommunityCleanup_mediaUsedOnlyInRecycleBinWarning", usedOnlyInRecycleBinCount),
        });
      }

      if (moveRefusedCount > 0) {
        warnings.push({
          level: "warning",
          text: this.countTerm("umbracoCommunityCleanup_mediaMoveRefusedWarning", moveRefusedCount),
        });
      }

      const text =
        willProcess.length > 0
          ? this.countTerm("umbracoCommunityCleanup_mediaMoveText", willProcess.length)
          : this.localize.term("umbracoCommunityCleanup_mediaNothingToMove");

      const confirmed = await this.confirmItems({
        verb: "move",
        headline: this.localize.term("umbracoCommunityCleanup_mediaMoveHeadline"),
        text,
        warnings,
        willProcess,
        willNotProcess,
        confirmLabel: this.localize.term("umbracoCommunityCleanup_moveToRecycleBin"),
      });

      if (!confirmed) {
        return;
      }

      const moveIds = willProcess.map((item) => item.id);
      await this.processItems<DeleteUnusedMediaResultModel>({
        verb: "move",
        parts: splitIds(moveIds, partSizeFor(moveIds.length, MAX_IDS_PER_MOVE_REQUEST)),
        skipped: willNotProcess,
        send: (part) => postUnusedMediaDelete({ body: { ids: part } }),
        readResult: (result) => ({
          id: result.id,
          name: this.nameOf(result.id, result.name),
          reason: result.status === "MovedToRecycleBin" ? undefined : this.#statusText(result.status, result.message),
        }),
        doneHeadline: this.localize.term("umbracoCommunityCleanup_movedHeadline"),
        doneMessage: (count) => this.countTerm("umbracoCommunityCleanup_mediaMovedMessage", count),
        failedHeadline: (count) => this.countTerm("umbracoCommunityCleanup_mediaNotMovedHeadline", count),
      });
    });
  }

  #checkReason(check: MediaUsesItemResponseModel) {
    if (check.status !== "InUse" || check.uses.length === 0) {
      return this.#statusText(check.status);
    }

    return `${this.localize.term("umbracoCommunityCleanup_mediaStatusInUseBy")} ${this.#usesText(check)}`;
  }

  #moveBlockedReason(check: MediaUsesItemResponseModel) {
    const reason = this.localize.term("umbracoCommunityCleanup_moveBlocked");
    if (check.uses.length === 0) {
      return reason;
    }

    return `${reason}. ${this.#usedByText(check)}`;
  }

  #usedByText(check: MediaUsesItemResponseModel) {
    return `${this.localize.term("umbracoCommunityCleanup_usedBy")} ${this.#usesText(check)}`;
  }

  #usesText(check: MediaUsesItemResponseModel) {
    const texts = check.uses.map((use) => this.#useText(use));
    const moreUses = check.totalUses - check.uses.length;
    if (moreUses > 0) {
      texts.push(this.localize.term("umbracoCommunityCleanup_moreUses", this.localize.number(moreUses)));
    }

    return texts.join(", ");
  }

  #useText(use: MediaUseResponseModel) {
    const kind = this.localize.term(`umbracoCommunityCleanup_useKind${use.kind}`);
    const details = use.isTrashed ? `${kind}, ${this.localize.term("umbracoCommunityCleanup_inRecycleBin")}` : kind;

    return `${isolate(use.name)} (${details})`;
  }

  #statusText(status: DeleteUnusedMediaStatus | MediaUsesStatus, message?: string | null) {
    switch (status) {
      case "NotFound":
        return this.localize.term("umbracoCommunityCleanup_statusNotFound");
      case "NotAllowed":
        return this.localize.term("umbracoCommunityCleanup_statusNotAllowed");
      case "NotListed":
        return this.localize.term("umbracoCommunityCleanup_mediaStatusNotListed");
      case "HasItemsBelow":
        return this.localize.term("umbracoCommunityCleanup_mediaStatusHasItemsBelow");
      case "InUse":
        return this.localize.term("umbracoCommunityCleanup_mediaStatusInUse");
      case "MoveRefused":
        return this.localize.term("umbracoCommunityCleanup_mediaStatusMoveRefused");
      case "ReferencedByTrashedItem":
        return this.localize.term("umbracoCommunityCleanup_statusReferencedByTrashedItem");
      default:
        return this.failedText(message);
    }
  }

  get #columns(): Array<UmbTableColumn> {
    return [
      {
        name: this.localize.term("umbracoCommunityCleanup_mediaColumnPreview"),
        alias: COLUMN_PREVIEW,
        elementName: "umbraco-community-cleanup-media-preview-cell",
        width: "80px",
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_columnName"),
        alias: COLUMN_NAME,
        elementName: "umbraco-community-cleanup-media-name-cell",
        allowSorting: true,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_mediaColumnFileType"),
        alias: COLUMN_FILE_TYPE,
        allowSorting: true,
        width: "130px",
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_mediaColumnFileSize"),
        alias: COLUMN_FILE_SIZE,
        allowSorting: true,
        width: "120px",
        align: "right",
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_mediaColumnDateAdded"),
        alias: COLUMN_DATE_ADDED,
        allowSorting: true,
        width: "175px",
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_mediaColumnAddedBy"),
        alias: COLUMN_ADDED_BY,
        allowSorting: true,
        width: "200px",
      },
    ];
  }

  protected get filters(): Array<CleanupFilter> {
    const folderNote = this._options?.hasMoreFolders
      ? this.localize.term("umbracoCommunityCleanup_mediaFilterFolderNote")
      : undefined;

    return [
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
        note: folderNote,
        hasPaths: true,
        onChange: (value) => (this._folderId = value),
      },
      {
        type: "select",
        key: PARAM_FILE_TYPE,
        label: this.localize.term("umbracoCommunityCleanup_mediaFilterFileType"),
        value: this._fileType,
        options: this.buildOptions(
          this._options?.fileTypes,
          (fileType) => fileType.name,
          (fileType) => fileType.name,
          undefined,
          (fileType) => fileType.count,
        ),
        onChange: (value) => (this._fileType = value),
      },
      {
        type: "date",
        key: PARAM_ADDED_FROM,
        label: this.localize.term("umbracoCommunityCleanup_mediaFilterAddedFrom"),
        value: this._addedFrom,
        max: this._addedTo,
        onChange: (value) => (this._addedFrom = value),
      },
      {
        type: "date",
        key: PARAM_ADDED_TO,
        label: this.localize.term("umbracoCommunityCleanup_mediaFilterAddedTo"),
        value: this._addedTo,
        min: this._addedFrom,
        onChange: (value) => (this._addedTo = value),
      },
      {
        type: "select",
        key: PARAM_ADDED_BY,
        label: this.localize.term("umbracoCommunityCleanup_mediaFilterAddedBy"),
        value: this._addedById,
        options: this.buildOptions(
          this._options?.addedBy,
          (user) => String(user.id),
          (user) => user.name,
          (user) => user.email,
          (user) => user.count,
        ),
        onChange: (value) => (this._addedById = value),
      },
      {
        type: "toggle",
        key: PARAM_SHOW_USED_ONLY_IN_RECYCLE_BIN,
        label: this.localize.term("umbracoCommunityCleanup_mediaFilterHideUsedOnlyInRecycleBin"),
        value: this._hideUsedOnlyByTrashedItems,
        onChange: (value) => (this._hideUsedOnlyByTrashedItems = value),
      },
    ];
  }

  override render() {
    return this.renderLayout({
      icon: mediaIcon,
      headline: this.localize.term("umbracoCommunityCleanup_unusedMedia"),
      description: this.localize.term("umbracoCommunityCleanup_unusedMediaDescription"),
      unitText: (count, bytes) =>
        this.localize.term("umbracoCommunityCleanup_mediaUnit", count, this.#fileSizeText(Math.round(bytes))),
      analysis: {
        load: this.#loadAnalysis,
        start: this.#startAnalysis,
        loadHistory: this.#loadHistory,
        changeUnitTerm: "umbracoCommunityCleanup_mediaFileUnit",
        firstRunText: this.localize.term("umbracoCommunityCleanup_mediaFirstRun"),
      },
      actions: html`
        <uui-button
          look="primary"
          color="danger"
          label=${this.localize.term("umbracoCommunityCleanup_moveToRecycleBin")}
          ?disabled=${this._selection.length === 0 || this._busy}
          .state=${this._busy ? "waiting" : undefined}
          @click=${this.#moveSelected}></uui-button>
      `,
      columns: this.#columns,
      emptyText: this.localize.term("umbracoCommunityCleanup_mediaEmpty"),
      emptyFilteredText: this.localize.term("umbracoCommunityCleanup_mediaEmptyFiltered"),
      hiddenItems: this.#hiddenItems,
    });
  }

  static override styles = [
    cleanupListStyles,
    css`
      .table-scroll umbraco-community-cleanup-table {
        min-width: max(100%, 1140px);
      }

      @container ${narrowTable} {
        .table-scroll umbraco-community-cleanup-table {
          min-width: max(100%, 1000px);
        }
      }
    `,
  ];
}

export default UnusedMediaWorkspaceElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-unused-media-workspace": UnusedMediaWorkspaceElement;
  }
}
