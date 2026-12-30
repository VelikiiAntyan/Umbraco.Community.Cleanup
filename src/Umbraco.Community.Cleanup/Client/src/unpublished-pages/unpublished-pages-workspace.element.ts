import { css, customElement, html, nothing, state } from "@umbraco-cms/backoffice/external/lit";
import type { TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import type { UmbTableColumn, UmbTableItem } from "@umbraco-cms/backoffice/components";
import { UMB_EDIT_DOCUMENT_WORKSPACE_PATH_PATTERN } from "@umbraco-cms/backoffice/document";
import {
  getUnpublishedPages,
  getUnpublishedPagesAnalysis,
  getUnpublishedPagesAnalysisHistory,
  getUnpublishedPagesFilterOptions,
  postUnpublishedPagesAnalysis,
  postUnpublishedPagesDelete,
  postUnpublishedPagesUses,
} from "../api/index.js";
import type {
  DeleteUnpublishedPageResultModel,
  DeleteUnpublishedPageStatus,
  UnpublishedPageResponseModel,
  UnpublishedPageState,
  UnpublishedPageUseResponseModel,
  UnpublishedPageUsesItemResponseModel,
  UnpublishedPagesFilterOptionsResponseModel,
  UnpublishedPagesOrderBy,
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
import type { CleanupFilter, CleanupOption } from "../components/filter-chip.element.js";
import {
  browserTimeZone,
  readDateParam,
  startOfLocalDay,
  startOfNextLocalDay,
  writeDateParam,
  yearsAgo,
} from "../components/dates.js";
import { DEFAULT_PAGE_AGE_IN_YEARS } from "../constants.js";
import { pagesIcon } from "../section/overview-icons.js";

const COLUMN_NAME: UnpublishedPagesOrderBy = "Name";
const COLUMN_ROOT_PAGE: UnpublishedPagesOrderBy = "RootPage";
const COLUMN_TYPE: UnpublishedPagesOrderBy = "Type";
const COLUMN_STATE: UnpublishedPagesOrderBy = "State";
const COLUMN_CREATED: UnpublishedPagesOrderBy = "Created";
const COLUMN_LAST_EDITED: UnpublishedPagesOrderBy = "LastEdited";
const COLUMN_LAST_PUBLISHED: UnpublishedPagesOrderBy = "LastPublished";
const COLUMN_UNPUBLISHED: UnpublishedPagesOrderBy = "Unpublished";
const COLUMN_PAGES_BELOW: UnpublishedPagesOrderBy = "PagesBelow";

// The values are in the styles, for a wide and for a narrow table
const NAME_MIN_WIDTH = "var(--name-min-width)";
const ROOT_PAGE_WIDTH = "var(--root-page-width)";
const TYPE_WIDTH = "var(--type-width)";
const STATE_WIDTH = "var(--state-width)";
const DATE_WIDTH = "var(--date-width)";
const PAGES_BELOW_WIDTH = "var(--pages-below-width)";

const STATE_NEVER_PUBLISHED: UnpublishedPageState = "NeverPublished";
const STATE_UNPUBLISHED: UnpublishedPageState = "Unpublished";

const DEFAULT_ICON = "icon-document";
const MAX_IDS_PER_USES_REQUEST = 500;
const MAX_IDS_PER_MOVE_REQUEST = 5;

const PARAM_ROOT_PAGE = "root";
const PARAM_TYPE = "type";
const PARAM_STATE = "state";
const PARAM_CREATOR = "creator";
const PARAM_EDITED_FROM = "editedFrom";
const PARAM_EDITED_TO = "editedTo";
const PARAM_PUBLISHED_BELOW = "publishedBelow";
const PUBLISHED_BELOW_SHOWN = "show";

@customElement("umbraco-community-cleanup-unpublished-pages-workspace")
export class UnpublishedPagesWorkspaceElement extends CleanupListWorkspaceBase<UnpublishedPageResponseModel> {
  protected readonly section: CleanupSection = "content";

  @state()
  private _options?: UnpublishedPagesFilterOptionsResponseModel;

  @state()
  private _rootPageId = "";

  @state()
  private _documentTypeId = "";

  @state()
  private _state = "";

  @state()
  private _creatorId = "";

  @state()
  private _lastEditedFrom = "";

  @state()
  private _lastEditedTo = "";

  @state()
  private _hidePagesWithPublishedPagesBelow = true;

  #defaultLastEditedTo = yearsAgo(DEFAULT_PAGE_AGE_IN_YEARS);

  #loadAnalysis = () => getUnpublishedPagesAnalysis();

  #startAnalysis = () => postUnpublishedPagesAnalysis({ query: { timeZoneId: browserTimeZone() } });

  #loadHistory = () => getUnpublishedPagesAnalysisHistory();

  constructor() {
    super();
    this._orderBy = COLUMN_NAME;
  }

  get #filterQuery() {
    return {
      rootPageId: this._rootPageId ? Number(this._rootPageId) : undefined,
      documentTypeId: this._documentTypeId ? Number(this._documentTypeId) : undefined,
      state: this._state ? (this._state as UnpublishedPageState) : undefined,
      creatorId: this._creatorId ? Number(this._creatorId) : undefined,
      lastEditedFrom: this._lastEditedFrom ? startOfLocalDay(this._lastEditedFrom) : undefined,
      lastEditedTo: this._lastEditedTo ? startOfNextLocalDay(this._lastEditedTo) : undefined,
      hidePagesWithPublishedPagesBelow: this._hidePagesWithPublishedPagesBelow,
    };
  }

  protected override async loadFilterOptions() {
    const data = await this.requestFilterOptions(getUnpublishedPagesFilterOptions({ query: this.#filterQuery }));
    if (!data) {
      return;
    }

    this._options = data;
    this.onFilterOptionsLoaded();
  }

  protected override reconcileFilters() {
    const rootPages = (this._options?.rootPages ?? []).map((rootPage) => String(rootPage.id));
    const documentTypes = (this._options?.documentTypes ?? []).map((documentType) => String(documentType.id));
    const creators = (this._options?.creators ?? []).map((creator) => String(creator.id));

    const rootPageId = this.keepOption(this._rootPageId, rootPages);
    const documentTypeId = this.keepOption(this._documentTypeId, documentTypes);
    const creatorId = this.keepOption(this._creatorId, creators);
    const changed =
      rootPageId !== this._rootPageId || documentTypeId !== this._documentTypeId || creatorId !== this._creatorId;

    this._rootPageId = rootPageId;
    this._documentTypeId = documentTypeId;
    this._creatorId = creatorId;

    return changed;
  }

  protected fetchPage(skip: number, take: number): Promise<CleanupApiResult<CleanupListPage<UnpublishedPageResponseModel>>> {
    const query = {
      ...this.#filterQuery,
      skip,
      take,
      orderBy: this._orderBy as UnpublishedPagesOrderBy,
      orderDescending: this._orderDescending,
    };

    return this.request(getUnpublishedPages({ query }));
  }

  protected itemName(item: UnpublishedPageResponseModel) {
    return item.name;
  }

  protected buildRow(item: UnpublishedPageResponseModel): UmbTableItem {
    return {
      id: item.id,
      icon: item.icon || DEFAULT_ICON,
      selectable: !item.hasPublishedPagesBelow,
      data: [
        { columnAlias: COLUMN_NAME, value: this.#renderName(item) },
        {
          columnAlias: COLUMN_ROOT_PAGE,
          value: this.#renderFixedWidth(ROOT_PAGE_WIDTH, this.#renderText(item.rootPageName ?? "")),
        },
        { columnAlias: COLUMN_TYPE, value: this.#renderFixedWidth(TYPE_WIDTH, this.#renderText(item.typeName ?? "")) },
        { columnAlias: COLUMN_STATE, value: this.#renderFixedWidth(STATE_WIDTH, this.#stateText(item.state)) },
        {
          columnAlias: COLUMN_CREATED,
          value: this.#renderFixedWidth(DATE_WIDTH, this.renderDateAndUser(item.createDate, item.creatorName)),
        },
        {
          columnAlias: COLUMN_LAST_EDITED,
          value: this.#renderFixedWidth(DATE_WIDTH, this.renderDateAndUser(item.lastEditDate, item.lastEditUserName)),
        },
        {
          columnAlias: COLUMN_LAST_PUBLISHED,
          value: this.#renderFixedWidth(DATE_WIDTH, this.renderDateAndUser(item.lastPublishDate, item.lastPublishUserName)),
        },
        {
          columnAlias: COLUMN_UNPUBLISHED,
          value: this.#renderFixedWidth(DATE_WIDTH, this.renderDateAndUser(item.unpublishDate, item.unpublishUserName)),
        },
        {
          columnAlias: COLUMN_PAGES_BELOW,
          value: this.#renderFixedWidth(PAGES_BELOW_WIDTH, this.localize.number(item.pagesBelow)),
        },
      ],
    };
  }

  protected hasFilters() {
    const hasFilters =
      this._rootPageId !== "" ||
      this._documentTypeId !== "" ||
      this._state !== "" ||
      this._creatorId !== "" ||
      this._lastEditedFrom !== "" ||
      this._lastEditedTo !== this.#defaultLastEditedTo ||
      !this._hidePagesWithPublishedPagesBelow;

    return hasFilters;
  }

  protected override hasNarrowingFilters() {
    const hasOwnDate = this._lastEditedTo !== "" && this._lastEditedTo !== this.#defaultLastEditedTo;

    return (
      this._rootPageId !== "" ||
      this._documentTypeId !== "" ||
      this._state !== "" ||
      this._creatorId !== "" ||
      this._lastEditedFrom !== "" ||
      hasOwnDate
    );
  }

  get #hiddenItems(): CleanupHiddenItems {
    const names: Array<string> = [];
    if (this._lastEditedTo !== "") {
      names.push(this.localize.term("umbracoCommunityCleanup_pagesHiddenEditedLastYear"));
    }

    if (this._hidePagesWithPublishedPagesBelow) {
      names.push(this.localize.term("umbracoCommunityCleanup_pagesHiddenPublishedPagesBelow"));
    }

    return {
      names,
      showLabel: this.localize.term("umbracoCommunityCleanup_pagesShowHidden"),
      show: () => {
        this._lastEditedTo = "";
        this._hidePagesWithPublishedPagesBelow = false;
      },
    };
  }

  protected writeFilterState(params: URLSearchParams) {
    if (this._rootPageId) {
      params.set(PARAM_ROOT_PAGE, this._rootPageId);
    }

    if (this._documentTypeId) {
      params.set(PARAM_TYPE, this._documentTypeId);
    }

    if (this._state) {
      params.set(PARAM_STATE, this._state);
    }

    if (this._creatorId) {
      params.set(PARAM_CREATOR, this._creatorId);
    }

    writeDateParam(params, PARAM_EDITED_FROM, this._lastEditedFrom);
    writeDateParam(params, PARAM_EDITED_TO, this._lastEditedTo, this.#defaultLastEditedTo);

    if (!this._hidePagesWithPublishedPagesBelow) {
      params.set(PARAM_PUBLISHED_BELOW, PUBLISHED_BELOW_SHOWN);
    }
  }

  protected readFilterState(params: URLSearchParams) {
    this._rootPageId = this.readNumberParam(params, PARAM_ROOT_PAGE);
    this._documentTypeId = this.readNumberParam(params, PARAM_TYPE);
    this._creatorId = this.readNumberParam(params, PARAM_CREATOR);

    const state = params.get(PARAM_STATE);
    const isKnownState = state === STATE_NEVER_PUBLISHED || state === STATE_UNPUBLISHED;
    this._state = isKnownState ? state : "";

    this._lastEditedFrom = readDateParam(params, PARAM_EDITED_FROM);
    this._lastEditedTo = readDateParam(params, PARAM_EDITED_TO, this.#defaultLastEditedTo);
    this._hidePagesWithPublishedPagesBelow = params.get(PARAM_PUBLISHED_BELOW) !== PUBLISHED_BELOW_SHOWN;
  }

  protected resetFilters() {
    this._rootPageId = "";
    this._documentTypeId = "";
    this._state = "";
    this._creatorId = "";
    this._lastEditedFrom = "";
    this._lastEditedTo = this.#defaultLastEditedTo;
    this._hidePagesWithPublishedPagesBelow = true;
  }

  #moveSelected() {
    return this.runAction(async () => {
      const ids = [...this._selection];
      const usesById = await this.#loadUses(ids);
      if (!usesById) {
        this.notifyCheckFailed();
        return;
      }

      const willProcess: Array<CleanupDialogItem> = [];
      const willNotProcess: Array<CleanupDialogSkippedItem> = [];
      for (const id of ids) {
        const usesItem = usesById.get(id);
        const name = this.nameOf(id, usesItem?.name);
        if (!usesItem) {
          willNotProcess.push({ id, name, reason: this.localize.term("umbracoCommunityCleanup_pagesNotFoundOrNotAllowed") });
          continue;
        }

        const reason = this.#notMovedReason(usesItem);
        if (reason) {
          willNotProcess.push({ id, name, reason, shortReason: this.#shortNotMovedReason(usesItem) });
          continue;
        }

        willProcess.push({ id, name, notes: this.#moveNotes(usesItem) });
      }

      const text =
        willProcess.length > 0
          ? this.countTerm("umbracoCommunityCleanup_pagesMoveText", willProcess.length)
          : this.localize.term("umbracoCommunityCleanup_pagesNothingToMove");

      const confirmed = await this.confirmItems({
        verb: "move",
        headline: this.localize.term("umbracoCommunityCleanup_pagesMoveHeadline"),
        text,
        willProcess,
        willNotProcess,
        confirmLabel: this.localize.term("umbracoCommunityCleanup_moveToRecycleBin"),
      });

      if (!confirmed) {
        return;
      }

      const moveIds = willProcess.map((item) => item.id);
      await this.processItems<DeleteUnpublishedPageResultModel>({
        verb: "move",
        parts: splitIds(moveIds, partSizeFor(moveIds.length, MAX_IDS_PER_MOVE_REQUEST)),
        skipped: willNotProcess,
        send: (part) => postUnpublishedPagesDelete({ body: { ids: part } }),
        readResult: (result) => ({
          id: result.id,
          name: this.nameOf(result.id, result.name),
          reason: result.status === "MovedToRecycleBin" ? undefined : this.#statusText(result.status, result.message),
        }),
        doneHeadline: this.localize.term("umbracoCommunityCleanup_movedHeadline"),
        doneMessage: (count) => this.countTerm("umbracoCommunityCleanup_pagesMovedMessage", count),
        failedHeadline: (count) => this.countTerm("umbracoCommunityCleanup_pagesNotMovedHeadline", count),
      });
    });
  }

  async #loadUses(ids: Array<string>) {
    const usesById = new Map<string, UnpublishedPageUsesItemResponseModel>();
    const term = "umbracoCommunityCleanup_progressChecking";
    let done = 0;
    this._progress = { term, done, total: ids.length, needsOpenPage: false };

    for (const part of splitIds(ids, MAX_IDS_PER_USES_REQUEST)) {
      if (this.hasLeft) {
        return undefined;
      }

      const { data } = await this.request(postUnpublishedPagesUses({ body: { ids: part } }));
      if (!data) {
        return undefined;
      }

      for (const item of data.items) {
        usesById.set(item.id, item);
      }

      done += part.length;
      this._progress = { term, done, total: ids.length, needsOpenPage: false };
    }

    this._progress = undefined;

    return usesById;
  }

  #shortNotMovedReason(usesItem: UnpublishedPageUsesItemResponseModel) {
    const status = usesItem.notMovedStatus;
    if (!status) {
      return undefined;
    }

    if (status === "HasPublishedPagesBelow") {
      return this.countTerm("umbracoCommunityCleanup_pagesStatusPublishedPagesBelowCount", usesItem.publishedPagesBelow);
    }

    return this.#statusText(status);
  }

  #notMovedReason(usesItem: UnpublishedPageUsesItemResponseModel): TemplateResult | string | undefined {
    const status = usesItem.notMovedStatus;
    const statusText = this.#shortNotMovedReason(usesItem);
    const showsUses = (status === "InUse" || status === "MoveRefused") && usesItem.totalUses > 0;

    return showsUses ? html`${statusText} ${this.#renderUses(usesItem)}` : statusText;
  }

  #moveNotes(usesItem: UnpublishedPageUsesItemResponseModel) {
    const notes: Array<CleanupNotice> = [];
    if (usesItem.pagesBelow > 0) {
      notes.push({
        level: "info",
        text: this.countTerm("umbracoCommunityCleanup_pagesBelowNote", usesItem.pagesBelow),
      });
    }

    if (usesItem.totalUses > 0) {
      notes.push({
        level: "warning",
        text: html`${this.localize.term("umbracoCommunityCleanup_pagesTrashedOnlyNote")} ${this.#renderUses(usesItem)}`,
      });
    }

    return notes;
  }

  #renderUses(usesItem: UnpublishedPageUsesItemResponseModel) {
    const moreUses = usesItem.totalUses - usesItem.uses.length;

    return html`
      <ul>
        ${usesItem.uses.map((use) => html`<li>${this.#renderUse(use)}</li>`)}
        ${moreUses > 0
          ? html`<li>${this.localize.term("umbracoCommunityCleanup_moreUses", this.localize.number(moreUses))}</li>`
          : nothing}
      </ul>
    `;
  }

  #renderUse(use: UnpublishedPageUseResponseModel) {
    const kind = this.localize.term(`umbracoCommunityCleanup_useKind${use.kind}`);
    const details = use.isTrashed ? `${kind}, ${this.localize.term("umbracoCommunityCleanup_inRecycleBin")}` : kind;

    return html`<span dir="auto">${use.name}</span> (${details})`;
  }

  #statusText(status: DeleteUnpublishedPageStatus, message?: string | null) {
    switch (status) {
      case "NotFound":
        return this.localize.term("umbracoCommunityCleanup_statusNotFound");
      case "NotAnalyzed":
        return this.localize.term("umbracoCommunityCleanup_pagesStatusNotAnalyzed");
      case "NotAllowed":
        return this.localize.term("umbracoCommunityCleanup_statusNotAllowed");
      case "Skipped":
        return this.localize.term("umbracoCommunityCleanup_pagesStatusSkipped");
      case "Published":
        return this.localize.term("umbracoCommunityCleanup_pagesStatusPublished");
      case "HasPublishedPagesBelow":
        return this.localize.term("umbracoCommunityCleanup_pagesStatusHasPublishedPagesBelow");
      case "InUse":
        return this.localize.term("umbracoCommunityCleanup_pagesStatusInUse");
      case "HasUsedPagesBelow":
        return this.localize.term("umbracoCommunityCleanup_pagesStatusHasUsedPagesBelow");
      case "Kept":
        return this.localize.term("umbracoCommunityCleanup_pagesStatusKept");
      case "HasKeptPagesBelow":
        return this.localize.term("umbracoCommunityCleanup_pagesStatusHasKeptPagesBelow");
      case "Scheduled":
        return this.localize.term("umbracoCommunityCleanup_pagesStatusScheduled");
      case "HasScheduledPagesBelow":
        return this.localize.term("umbracoCommunityCleanup_pagesStatusHasScheduledPagesBelow");
      case "MoveRefused":
        return this.localize.term("umbracoCommunityCleanup_pagesStatusMoveRefused");
      case "ReferencedByTrashedItem":
        return this.localize.term("umbracoCommunityCleanup_statusReferencedByTrashedItem");
      default:
        return this.failedText(message);
    }
  }

  get #columns(): Array<UmbTableColumn> {
    return [
      { name: this.localize.term("umbracoCommunityCleanup_columnName"), alias: COLUMN_NAME, allowSorting: true },
      {
        name: this.localize.term("umbracoCommunityCleanup_pagesColumnRootPage"),
        alias: COLUMN_ROOT_PAGE,
        allowSorting: true,
        width: ROOT_PAGE_WIDTH,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_columnType"),
        alias: COLUMN_TYPE,
        allowSorting: true,
        width: TYPE_WIDTH,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_pagesColumnState"),
        alias: COLUMN_STATE,
        allowSorting: true,
        width: STATE_WIDTH,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_columnCreated"),
        alias: COLUMN_CREATED,
        allowSorting: true,
        width: DATE_WIDTH,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_pagesColumnLastEdited"),
        alias: COLUMN_LAST_EDITED,
        allowSorting: true,
        width: DATE_WIDTH,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_pagesColumnLastPublished"),
        alias: COLUMN_LAST_PUBLISHED,
        allowSorting: true,
        width: DATE_WIDTH,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_pagesColumnUnpublished"),
        alias: COLUMN_UNPUBLISHED,
        allowSorting: true,
        width: DATE_WIDTH,
      },
      {
        name: this.localize.term("umbracoCommunityCleanup_pagesColumnPagesBelow"),
        alias: COLUMN_PAGES_BELOW,
        allowSorting: true,
        width: PAGES_BELOW_WIDTH,
        align: "right",
      },
    ];
  }

  #renderFixedWidth(width: string, content: unknown): TemplateResult {
    return html`<div style="min-width: ${width};">${content}</div>`;
  }

  #renderText(text: string) {
    return html`<span dir="auto">${text}</span>`;
  }

  #renderName(item: UnpublishedPageResponseModel): TemplateResult {
    const href = UMB_EDIT_DOCUMENT_WORKSPACE_PATH_PATTERN.generateAbsolute({ unique: item.id });

    return html`
      <div
        style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--uui-size-space-2); min-width: ${NAME_MIN_WIDTH};">
        ${this.renderName(item.name, href)}
        ${item.hasPublishedPagesBelow
          ? html`<uui-tag look="primary" color="warning">
              ${this.localize.term("umbracoCommunityCleanup_pagesHasPublishedPagesBelow")}
            </uui-tag>`
          : nothing}
      </div>
      ${this.renderReason(item.id)}
    `;
  }

  #stateText(state: UnpublishedPageState) {
    if (state === STATE_UNPUBLISHED) {
      return this.localize.term("umbracoCommunityCleanup_pagesStateUnpublished");
    }

    return this.localize.term("umbracoCommunityCleanup_pagesStateNeverPublished");
  }

  get #stateOptions(): Array<CleanupOption> {
    const counts = new Map(this._options?.states.map((option) => [option.state, option.count]));
    const options = [STATE_NEVER_PUBLISHED, STATE_UNPUBLISHED].map((state) => ({
      name: this.#stateText(state),
      value: state,
      count: counts.get(state),
    }));

    return options.sort((a, b) => (b.count ?? 0) - (a.count ?? 0));
  }

  protected get filters(): Array<CleanupFilter> {
    return [
      {
        type: "select",
        key: PARAM_ROOT_PAGE,
        label: this.localize.term("umbracoCommunityCleanup_pagesFilterRootPage"),
        value: this._rootPageId,
        options: this.buildOptions(
          this._options?.rootPages,
          (rootPage) => String(rootPage.id),
          (rootPage) => rootPage.name,
          undefined,
          (rootPage) => rootPage.count,
        ),
        onChange: (value) => (this._rootPageId = value),
      },
      {
        type: "select",
        key: PARAM_TYPE,
        label: this.localize.term("umbracoCommunityCleanup_filterType"),
        value: this._documentTypeId,
        options: this.buildOptions(
          this._options?.documentTypes,
          (documentType) => String(documentType.id),
          (documentType) => documentType.name,
          (documentType) => documentType.alias,
          (documentType) => documentType.count,
        ),
        onChange: (value) => (this._documentTypeId = value),
      },
      {
        type: "select",
        key: PARAM_STATE,
        label: this.localize.term("umbracoCommunityCleanup_pagesFilterState"),
        value: this._state,
        options: this.#stateOptions,
        onChange: (value) => (this._state = value),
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
        key: PARAM_EDITED_FROM,
        label: this.localize.term("umbracoCommunityCleanup_pagesFilterLastEditedFrom"),
        value: this._lastEditedFrom,
        max: this._lastEditedTo,
        onChange: (value) => (this._lastEditedFrom = value),
      },
      {
        type: "date",
        key: PARAM_EDITED_TO,
        label: this.localize.term("umbracoCommunityCleanup_pagesFilterLastEditedTo"),
        value: this._lastEditedTo,
        min: this._lastEditedFrom,
        onChange: (value) => (this._lastEditedTo = value),
      },
      {
        type: "toggle",
        key: PARAM_PUBLISHED_BELOW,
        label: this.localize.term("umbracoCommunityCleanup_pagesHidePublishedPagesBelow"),
        value: this._hidePagesWithPublishedPagesBelow,
        onChange: (value) => (this._hidePagesWithPublishedPagesBelow = value),
      },
    ];
  }

  override render() {
    return this.renderLayout({
      icon: pagesIcon,
      headline: this.localize.term("umbracoCommunityCleanup_unpublishedPages"),
      description: this.localize.term("umbracoCommunityCleanup_pagesDescription"),
      unitText: (count) => this.localize.term("umbracoCommunityCleanup_pagesUnit", count),
      analysis: {
        load: this.#loadAnalysis,
        start: this.#startAnalysis,
        loadHistory: this.#loadHistory,
        changeUnitTerm: "umbracoCommunityCleanup_pagesUnit",
        firstRunText: this.localize.term("umbracoCommunityCleanup_pagesFirstRun"),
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
      emptyText: this.localize.term("umbracoCommunityCleanup_pagesEmpty"),
      emptyFilteredText: this.localize.term("umbracoCommunityCleanup_pagesEmptyFiltered"),
      hiddenItems: this.#hiddenItems,
    });
  }

  static override styles = [
    cleanupListStyles,
    css`
      .table-scroll umbraco-community-cleanup-table {
        --name-min-width: 200px;
        --root-page-width: 110px;
        --type-width: 120px;
        --state-width: 105px;
        --date-width: 155px;
        --pages-below-width: 100px;
      }

      @container ${narrowTable} {
        .table-scroll umbraco-community-cleanup-table {
          --name-min-width: 120px;
          --root-page-width: 92px;
          --type-width: 97px;
          --state-width: 64px;
          --date-width: 128px;
          --pages-below-width: 88px;
        }
      }
    `,
  ];
}

export default UnpublishedPagesWorkspaceElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-unpublished-pages-workspace": UnpublishedPagesWorkspaceElement;
  }
}
