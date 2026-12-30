import { css, html, nothing, query, repeat, state } from "@umbraco-cms/backoffice/external/lit";
import type { TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import type { UmbTableColumn, UmbTableConfig, UmbTableItem } from "@umbraco-cms/backoffice/components";
import { umbConfirmModal, umbInfoModal } from "@umbraco-cms/backoffice/modal";
import { UMB_NOTIFICATION_CONTEXT } from "@umbraco-cms/backoffice/notification";
import { tryExecute, UmbApiError, UmbCancelError } from "@umbraco-cms/backoffice/resources";
import { UmbTextStyles } from "@umbraco-cms/backoffice/style";
import { CLEANUP_SECTION_PATHNAME, DEFAULT_PAGE_SIZE, PAGE_SIZES } from "../constants.js";
import type {
  CleanupAnalysisChangeDetail,
  CleanupAnalysisStatus,
  UmbracoCommunityCleanupAnalysisStatusElement,
} from "./analysis-status.element.js";
import type { CleanupFilter, CleanupOption } from "./filter-chip.element.js";
import type { CleanupHistoryLoader } from "./history.element.js";
import { hasMotion, wait } from "./motion.js";
import type { UmbracoCommunityCleanupPagerElement } from "./pager.element.js";
import type { CleanupProgress } from "./selection-bar.element.js";
import type { UmbracoCommunityCleanupTableElement } from "./table.element.js";
import "./analysis-status.element.js";
import "./change.element.js";
import "./empty-state.element.js";
import "./filter-chip.element.js";
import "./pager.element.js";
import "./selection-bar.element.js";
import "./summary.element.js";
import "./table.element.js";
import "../section/tab-icon.element.js";

export type CleanupApiResult<T> = { data?: T; error?: unknown };

export type CleanupListPage<TItem> = { items: Array<TItem>; total: number };

export type CleanupSection = "content" | "media" | "settings" | "translation";

export type CleanupVerb = "delete" | "move" | "remove";

export interface CleanupNotice {
  text: TemplateResult | string;
  level: "danger" | "warning" | "info";
}

export interface CleanupDialogItem {
  id: string;
  name: string;
  notes?: Array<CleanupNotice>;
}

export interface CleanupDialogSkippedItem {
  id: string;
  name: string;
  reason: TemplateResult | string;
  shortReason?: string;
}

export interface CleanupDialogOptions {
  verb: CleanupVerb;
  headline: string;
  text: TemplateResult | string;
  warnings?: Array<CleanupNotice>;
  willProcess: Array<CleanupDialogItem>;
  willNotProcess: Array<CleanupDialogSkippedItem>;
  confirmLabel: string;
}

export interface CleanupItemResult {
  id: string;
  name: string;
  reason?: string;
}

export interface CleanupProcessOptions<TResult> {
  verb: CleanupVerb;
  parts: Array<Array<string>>;
  skipped?: Array<CleanupDialogSkippedItem>;
  send: (part: Array<string>) => Promise<CleanupApiResult<{ results: Array<TResult> }>>;
  readResult: (result: TResult) => CleanupItemResult;
  doneHeadline: string;
  doneMessage: (count: number) => string;
  failedHeadline: (count: number) => string;
}

interface CleanupPartsCounts {
  notProcessedCount: number;
  serverErrorCount: number;
  noAnswerCount: number;
  hasLeft: boolean;
}

export interface CleanupAnalysisOptions {
  load: () => Promise<{ data?: CleanupAnalysisStatus }>;
  start: () => Promise<{ data?: CleanupAnalysisStatus }>;
  loadHistory: CleanupHistoryLoader;
  /** The dictionary key of the unit of the change since the previous analysis */
  changeUnitTerm: string;
  /** What the first analysis does, shown while it runs */
  firstRunText: string;
}

/** What the default filters of a tab hide */
export interface CleanupHiddenItems {
  names: Array<string>;
  showLabel: string;
  show: () => void;
}

export interface CleanupLayoutOptions {
  /** The icon of the overview card of the tab */
  icon: TemplateResult;
  headline: string;
  description: string;
  unitText: (count: number, bytes: number) => string;
  /** Undefined for a tab without an analysis */
  analysis?: CleanupAnalysisOptions;
  notices?: TemplateResult | typeof nothing;
  actions: TemplateResult;
  columns: Array<UmbTableColumn>;
  emptyText: string;
  emptyFilteredText: string;
  hiddenItems?: CleanupHiddenItems;
}

const MAX_TOAST_LINES = 10;

const TEXT_FILTER_DELAY = 300;

const SMALL_SELECTION = 20;

const MAX_LEAVE_DELAY = 90;
const MAX_LEAVE_TIME = 1500;

const STATUS_BAD_REQUEST = 400;
const STATUS_FORBIDDEN = 403;
const STATUS_SERVER_ERROR = 500;
const NOT_PROCESSED_STATUSES = [400, 401, 403, 404, 405, 409, 411, 413, 415, 429, 521, 522, 523, 525, 526, 530];

const SECTION_TERMS: Record<CleanupSection, string> = {
  content: "sections_content",
  media: "sections_media",
  settings: "sections_settings",
  translation: "sections_translation",
};

const VERB_TERMS: Record<CleanupVerb, { will: string; willNot: string; progress: string; notDone: string }> = {
  delete: {
    will: "umbracoCommunityCleanup_willBeDeleted",
    willNot: "umbracoCommunityCleanup_willNotBeDeleted",
    progress: "umbracoCommunityCleanup_progressDeleting",
    notDone: "umbracoCommunityCleanup_notDeletedBecause",
  },
  move: {
    will: "umbracoCommunityCleanup_willBeMoved",
    willNot: "umbracoCommunityCleanup_willNotBeMoved",
    progress: "umbracoCommunityCleanup_progressMoving",
    notDone: "umbracoCommunityCleanup_notMovedBecause",
  },
  remove: {
    will: "umbracoCommunityCleanup_willBeRemoved",
    willNot: "umbracoCommunityCleanup_willNotBeRemoved",
    progress: "umbracoCommunityCleanup_progressRemoving",
    notDone: "umbracoCommunityCleanup_notRemovedBecause",
  },
};

const PARAM_PAGE = "page";
const PARAM_PAGE_SIZE = "pageSize";
const PARAM_ORDER_BY = "orderBy";
const PARAM_ORDER_DESCENDING = "desc";

export function isolate(text: string) {
  return `\u2068${text}\u2069`;
}

/** A small selection goes to the server item by item, so its rows leave one by one. */
export function partSizeFor(count: number, maxPartSize: number) {
  return count <= SMALL_SELECTION ? 1 : maxPartSize;
}

export function splitIds(ids: Array<string>, partSize: number) {
  const parts: Array<Array<string>> = [];
  for (let index = 0; index < ids.length; index += partSize) {
    parts.push(ids.slice(index, index + partSize));
  }

  return parts;
}

export abstract class CleanupListWorkspaceBase<TItem extends { id: string }> extends UmbLitElement {
  @state()
  protected _items: Array<TItem> = [];

  @state()
  protected _total = 0;

  @state()
  protected _page = 1;

  @state()
  protected _pageSize = DEFAULT_PAGE_SIZE;

  @state()
  protected _orderBy = "";

  @state()
  protected _orderDescending = false;

  @state()
  protected _loading = false;

  @state()
  protected _loaded = false;

  @state()
  protected _loadError?: "forbidden" | "failed";

  @state()
  protected _optionsFailed = false;

  @state()
  protected _selection: Array<string> = [];

  @state()
  protected _busy = false;

  @state()
  protected _progress?: CleanupProgress;

  @state()
  protected _isDeleteForbidden = false;

  @state()
  protected _analysisStatus?: CleanupAnalysisStatus;

  @state()
  private _startingAnalysis = false;

  @state()
  private _tableItems: Array<UmbTableItem> = [];

  @state()
  private _totalBytes = 0;

  // The history has the numbers with the default filters, so only such a total can be compared with it
  @state()
  private _isComparable = false;

  @query("umbraco-community-cleanup-table")
  private _table?: UmbracoCommunityCleanupTableElement;

  @query("umbraco-community-cleanup-analysis-status")
  private _statusElement?: UmbracoCommunityCleanupAnalysisStatusElement;

  // Kept over pages, so the selection bar knows the sizes and the messages know the names
  protected selectedItems = new Map<string, TItem>();

  // Why an item of the last action is still in the list
  #reasons = new Map<string, string>();

  protected notificationContext?: typeof UMB_NOTIFICATION_CONTEXT.TYPE;

  protected tableConfig: UmbTableConfig = {
    allowSelection: true,
  };

  #pageRequest = 0;

  #defaultOrderBy = "";

  #defaultOrderDescending = false;

  #urlStateRead = false;

  #nextUrlReset?: "order" | "filters";

  #optionsRequest = 0;

  #hasLeft = false;

  #textFilterTimeout?: number;

  protected abstract readonly section: CleanupSection;

  protected abstract fetchPage(skip: number, take: number): Promise<CleanupApiResult<CleanupListPage<TItem>>>;

  protected abstract itemName(item: TItem): string;

  protected abstract buildRow(item: TItem): UmbTableItem;

  protected abstract readonly filters: Array<CleanupFilter>;

  protected abstract hasFilters(): boolean;

  protected abstract resetFilters(): void;

  protected abstract writeFilterState(params: URLSearchParams): void;

  protected abstract readFilterState(params: URLSearchParams): void;

  constructor() {
    super();

    this.consumeContext(UMB_NOTIFICATION_CONTEXT, (context) => {
      this.notificationContext = context ?? this.notificationContext;
    });
  }

  override connectedCallback() {
    super.connectedCallback();
    this.#readUrlState();
    this.firstLoad();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    window.clearTimeout(this.#textFilterTimeout);
    this.#hasLeft = true;
  }

  protected get hasLeft() {
    return this.#hasLeft;
  }

  protected firstLoad() {
    this.loadPage();
  }

  protected itemsLoaded(_page: CleanupListPage<TItem>) {}

  protected itemBytes(_item: TItem) {
    return 0;
  }

  protected totalBytes(_page: CleanupListPage<TItem>) {
    return 0;
  }

  protected request<T>(promise: Promise<T>) {
    return tryExecute(this, promise, { disableNotifications: true });
  }

  protected async requestFilterOptions<T>(promise: Promise<CleanupApiResult<T>>) {
    this.#optionsRequest++;
    const optionsRequest = this.#optionsRequest;

    const { data, error } = await this.request(promise);
    if (optionsRequest !== this.#optionsRequest) {
      return undefined;
    }

    if (data) {
      this._optionsFailed = false;
      return data;
    }

    this._optionsFailed = !UmbCancelError.isUmbCancelError(error);

    return undefined;
  }

  protected countTerm(key: string, count: number) {
    const text = this.localize.term(key, count, this.localize.number(count));

    return text;
  }

  protected nameOf(id: string, name?: string | null) {
    const knownItem = this.selectedItems.get(id) ?? this._items.find((item) => item.id === id);
    const itemName = knownItem ? this.itemName(knownItem) : "";
    const shownName = name || itemName || this.localize.term("umbracoCommunityCleanup_unknownName");

    return shownName;
  }

  #readUrlState() {
    if (this.#urlStateRead) {
      return;
    }

    this.#urlStateRead = true;
    this.#defaultOrderBy = this._orderBy;
    this.#defaultOrderDescending = this._orderDescending;

    const params = new URLSearchParams(window.location.search);
    this.#nextUrlReset = params.toString() ? "order" : undefined;

    const page = Number(params.get(PARAM_PAGE));
    if (Number.isInteger(page) && page > 1) {
      this._page = page;
    }

    const pageSize = Number(params.get(PARAM_PAGE_SIZE));
    if (PAGE_SIZES.includes(pageSize)) {
      this._pageSize = pageSize;
    }

    const orderBy = params.get(PARAM_ORDER_BY);
    if (orderBy) {
      this._orderBy = orderBy;
      this._orderDescending = params.get(PARAM_ORDER_DESCENDING) === "true";
    }

    this.readFilterState(params);
  }

  #writeUrlState() {
    if (!this.isConnected) {
      return;
    }

    const params = new URLSearchParams();
    if (this._page > 1) {
      params.set(PARAM_PAGE, String(this._page));
    }

    if (this._pageSize !== DEFAULT_PAGE_SIZE) {
      params.set(PARAM_PAGE_SIZE, String(this._pageSize));
    }

    const isDefaultOrder = this._orderBy === this.#defaultOrderBy && this._orderDescending === this.#defaultOrderDescending;
    if (!isDefaultOrder) {
      params.set(PARAM_ORDER_BY, this._orderBy);
      params.set(PARAM_ORDER_DESCENDING, String(this._orderDescending));
    }

    this.writeFilterState(params);

    const query = params.toString();
    const url = window.location.pathname + (query ? `?${query}` : "");
    if (url !== window.location.pathname + window.location.search) {
      window.history.replaceState(window.history.state, "", url);
    }
  }

  protected async loadPage() {
    this.#pageRequest++;
    const pageRequest = this.#pageRequest;
    const hasFilters = this.hasFilters();
    this._loading = true;
    this.#writeUrlState();

    const { data, error } = await this.fetchPage((this._page - 1) * this._pageSize, this._pageSize);
    if (pageRequest !== this.#pageRequest) {
      return;
    }

    this._loading = false;
    if (!data) {
      if (UmbCancelError.isUmbCancelError(error)) {
        return;
      }

      const status = this.#statusOf(error);
      if (status === STATUS_BAD_REQUEST && this.#nextUrlReset) {
        this.#resetUrlState();
        this.loadPage();
        this.loadFilterOptions();
        return;
      }

      this._loadError = status === STATUS_FORBIDDEN ? "forbidden" : "failed";
      return;
    }

    this.#nextUrlReset = undefined;
    this._loadError = undefined;
    const lastPage = Math.max(1, Math.ceil(data.total / this._pageSize));
    if (data.items.length === 0 && this._page > lastPage) {
      this._page = lastPage;
      this.loadPage();
      return;
    }

    this.itemsLoaded(data);
    this._items = data.items;
    this._total = data.total;
    this._totalBytes = this.totalBytes(data);
    this._isComparable = !hasFilters;
    this._tableItems = data.items.map((item) => this.buildRow(item));
    this._loaded = true;
  }

  #resetUrlState() {
    if (this.#nextUrlReset === "order") {
      this._page = 1;
      this._orderBy = this.#defaultOrderBy;
      this._orderDescending = this.#defaultOrderDescending;
      this.#nextUrlReset = "filters";
      return;
    }

    this.readFilterState(new URLSearchParams());
    this.#nextUrlReset = undefined;
  }

  #statusOf(error: unknown) {
    if (UmbApiError.isUmbApiError(error)) {
      return error.status;
    }

    return (error as { status?: number } | undefined)?.status;
  }

  protected applyFilters() {
    window.clearTimeout(this.#textFilterTimeout);
    this._page = 1;
    this.clearSelection();
    this.#reasons.clear();
    this.loadPage();
    // The numbers next to the options follow the other filters
    this.loadFilterOptions();
  }

  #onFilterChange(filter: CleanupFilter) {
    window.clearTimeout(this.#textFilterTimeout);
    if (filter.type === "text") {
      this.#textFilterTimeout = window.setTimeout(() => this.applyFilters(), TEXT_FILTER_DELAY);
      return;
    }

    this.applyFilters();
  }

  #clearFilters() {
    this.resetFilters();
    this.applyFilters();
  }

  protected onFilterOptionsLoaded() {
    const changed = this.reconcileFilters();
    if (changed) {
      this.applyFilters();
    }
  }

  protected reconcileFilters() {
    return false;
  }

  // A value that is not a number would make every request of the tab fail
  protected readNumberParam(params: URLSearchParams, name: string) {
    const value = params.get(name) ?? "";
    const number = /^-?\d+$/.test(value) ? value : "";

    return number;
  }

  protected keepOption(value: string, values: Array<string>) {
    const kept = value === "" || values.includes(value) ? value : "";

    return kept;
  }

  protected clearSelection() {
    this._selection = [];
    this.selectedItems.clear();
  }

  #onSelectionChange(event: Event) {
    const table = event.target as UmbracoCommunityCleanupTableElement;
    this._selection = [...table.selection];

    for (const item of this._items) {
      if (this._selection.includes(item.id)) {
        this.selectedItems.set(item.id, item);
      }
    }

    for (const id of [...this.selectedItems.keys()]) {
      if (!this._selection.includes(id)) {
        this.selectedItems.delete(id);
      }
    }
  }

  #onOrderingChange(event: Event) {
    const table = event.target as UmbracoCommunityCleanupTableElement;
    this._orderBy = table.orderingColumn;
    this._orderDescending = table.orderingDesc;
    this._page = 1;
    this.loadPage();
  }

  async #onPagerChange(event: Event) {
    const pager = event.target as UmbracoCommunityCleanupPagerElement;
    this._page = pager.page;
    this._pageSize = pager.pageSize;
    await this.loadPage();

    // New rows get their height a moment after the table. Reading a position before that moves the page to its top.
    requestAnimationFrame(() => this.#showTableStart());
  }

  // The pager is below the table, so a long page would open at its end. A short page stays in place, for quick clicks on "Next".
  #showTableStart() {
    if (!this._table || this._pageSize === DEFAULT_PAGE_SIZE) {
      return;
    }

    const isStartAboveWindow = this._table.getBoundingClientRect().top < 0;
    if (isStartAboveWindow) {
      this._table.scrollIntoView({ block: "start" });
    }
  }

  protected async runAction(action: () => Promise<void>) {
    if (this._busy || this._selection.length === 0) {
      return;
    }

    this._busy = true;
    this.#hasLeft = false;
    try {
      await action();
    } finally {
      this._busy = false;
      this._progress = undefined;
    }
  }

  /** Sends the items in parts. After each part the processed rows leave the list, the others show why they stay. */
  protected async processItems<TResult>(options: CleanupProcessOptions<TResult>) {
    const counts: CleanupPartsCounts = {
      notProcessedCount: 0,
      serverErrorCount: 0,
      noAnswerCount: 0,
      hasLeft: false,
    };

    const term = VERB_TERMS[options.verb].progress;
    const total = options.parts.flat().length;
    const failedResults: Array<CleanupItemResult> = [];
    let done = 0;
    let doneCount = 0;
    let rowsLeaving = Promise.resolve();

    this.#clearReasons();
    for (const item of options.skipped ?? []) {
      this.#setReason(options.verb, item.id, item.shortReason ?? String(item.reason));
    }

    this._progress = { term, done, total, needsOpenPage: true };

    for (const part of options.parts) {
      if (this.#hasLeft) {
        counts.hasLeft = true;
        break;
      }

      const { data, error } = await this.request(options.send(part));
      done += part.length;
      if (!data) {
        this.#countFailedPart(counts, part.length, this.#statusOf(error));
        break;
      }

      const results = data.results.map((result) => options.readResult(result));
      const doneIds = results.filter((result) => !result.reason).map((result) => result.id);
      const partFailedResults = results.filter((result) => result.reason);
      doneCount += doneIds.length;
      failedResults.push(...partFailedResults);

      this._progress = { term, done, total, needsOpenPage: true };
      for (const result of partFailedResults) {
        this.#setReason(options.verb, result.id, result.reason ?? "");
      }

      const pageRequest = this.#pageRequest;
      rowsLeaving = rowsLeaving.then(() => this.#removeRows(doneIds, pageRequest));
    }

    await rowsLeaving;
    counts.notProcessedCount += total - done;
    this._progress = undefined;
    if (doneCount > 0 && !this.#hasLeft) {
      this._statusElement?.reload();
    }

    await this.#showResults(options, doneCount, failedResults, counts);
  }

  #setReason(verb: CleanupVerb, id: string, reason: string) {
    this.#reasons.set(id, this.localize.term(VERB_TERMS[verb].notDone, reason));
    this._selection = this._selection.filter((selectedId) => selectedId !== id);

    this.#rebuildRow(id);
  }

  #clearReasons() {
    const ids = [...this.#reasons.keys()];
    this.#reasons.clear();
    for (const id of ids) {
      this.#rebuildRow(id);
    }
  }

  #rebuildRow(id: string) {
    const item = this._items.find((x) => x.id === id);
    if (item) {
      this._tableItems = this._tableItems.map((row) => (row.id === id ? this.buildRow(item) : row));
    }
  }

  protected reasonOf(id: string) {
    return this.#reasons.get(id);
  }

  protected renderReason(id: string) {
    const reason = this.reasonOf(id);

    return reason ? html`<div class="reason">${reason}</div>` : nothing;
  }

  async #removeRows(ids: Array<string>, pageRequest: number) {
    if (this.#hasLeft) {
      return;
    }

    const shownIds = this._items.map((item) => item.id).filter((id) => ids.includes(id));
    const otherIds = ids.filter((id) => !shownIds.includes(id));
    for (const id of otherIds) {
      this.#removeItem(id, pageRequest);
    }

    const delay = Math.min(MAX_LEAVE_DELAY, MAX_LEAVE_TIME / Math.max(1, shownIds.length));
    await Promise.all(
      shownIds.map(async (id, index) => {
        if (hasMotion()) {
          await wait(index * delay);
        }

        const gap = await this._table?.fadeOutRow(id);
        this.#removeItem(id, pageRequest);
        await this.updateComplete;
        await this._table?.updateComplete;
        if (gap) {
          this._table?.closeGap(gap);
        }
      }),
    );
  }

  #removeItem(id: string, pageRequest: number) {
    const item = this.selectedItems.get(id) ?? this._items.find((x) => x.id === id);
    this._items = this._items.filter((x) => x.id !== id);
    this._tableItems = this._tableItems.filter((row) => row.id !== id);
    this._selection = this._selection.filter((selectedId) => selectedId !== id);

    // A list loaded in the meantime already has the new total
    if (pageRequest === this.#pageRequest) {
      this._total = Math.max(0, this._total - 1);
      this._totalBytes = Math.max(0, this._totalBytes - (item ? this.itemBytes(item) : 0));
    }
  }

  #countFailedPart(counts: CleanupPartsCounts, partLength: number, status?: number) {
    if (status !== undefined && NOT_PROCESSED_STATUSES.includes(status)) {
      counts.notProcessedCount += partLength;
      return;
    }

    if (status === STATUS_SERVER_ERROR) {
      counts.serverErrorCount += partLength;
      return;
    }

    counts.noAnswerCount += partLength;
  }

  protected notifyCheckFailed() {
    if (this.#hasLeft) {
      return;
    }

    this.notificationContext?.peek("danger", {
      data: {
        headline: this.localize.term("umbracoCommunityCleanup_checkFailedHeadline"),
        message: this.localize.term("umbracoCommunityCleanup_checkFailed"),
      },
    });
  }

  protected async afterChange() {
    this.clearSelection();
    if (!this.isConnected) {
      return;
    }

    this.loadFilterOptions();
    await this.loadPage();
  }

  protected loadFilterOptions() {}

  get #isFirstRun() {
    const isFirstRun = this._analysisStatus !== undefined && !this._analysisStatus.lastAnalysisFinished;

    return isFirstRun;
  }

  #onAnalysisChange(event: CustomEvent<CleanupAnalysisChangeDetail>) {
    const { status, isFirst, hasFinished } = event.detail;
    const wasFirstRun = this.#isFirstRun;
    this._analysisStatus = status;
    if (!status.lastAnalysisFinished) {
      return;
    }

    if (hasFinished) {
      this._isComparable = false;
      // The total of 0 from before the first analysis must not show while the list loads
      this._loaded = this._loaded && !wasFirstRun;
      this.afterChange();
      return;
    }

    if (isFirst) {
      this.loadFilterOptions();
    }
  }

  async #startFirstAnalysis() {
    this._startingAnalysis = true;
    await this._statusElement?.runAnalysis();
    this._startingAnalysis = false;
  }

  protected renderNotice(notice: CleanupNotice) {
    return html`<div class="notice ${notice.level}">${notice.text}</div>`;
  }

  protected renderDeleteForbidden() {
    if (!this._isDeleteForbidden) {
      return nothing;
    }

    return this.renderNotice({ level: "warning", text: this.localize.term("umbracoCommunityCleanup_deleteForbiddenNotice") });
  }

  protected async confirmItems(options: CleanupDialogOptions) {
    if (this.#hasLeft) {
      return false;
    }

    const terms = VERB_TERMS[options.verb];
    const willCount = options.willProcess.length;
    const willNotCount = options.willNotProcess.length;
    const willLabel = this.localize.term(terms.will, this.localize.number(willCount));
    const willNotLabel = this.localize.term(terms.willNot, this.localize.number(willNotCount));

    const hasBothGroups = willCount > 0 && willNotCount > 0;
    const content = html`
      <style>
        /* With many warnings only the list gets smaller, so the headline and the buttons stay in a low window */
        .cleanup-dialog {
          display: flex;
          flex-direction: column;
          max-width: 640px;
          max-height: max(440px, calc(100vh - 200px));
        }

        .cleanup-dialog .texts {
          flex: none;
        }

        .cleanup-dialog .texts > p:first-child {
          margin-top: 0;
        }

        .cleanup-dialog .summary {
          font-weight: bold;
        }

        .cleanup-dialog .list {
          max-height: 40vh;
          overflow: auto;
          overflow-wrap: anywhere;
          border: 1px solid var(--uui-color-border);
          border-radius: var(--uui-border-radius);
          padding: var(--uui-size-space-4);
        }

        .cleanup-dialog .list h5 {
          margin: 0 0 var(--uui-size-space-2);
        }

        .cleanup-dialog .list ul {
          margin-block: 0;
        }

        .cleanup-dialog .list > ul + h5 {
          margin-top: var(--uui-size-space-5);
        }

        .cleanup-dialog .notice {
          margin: var(--uui-size-space-3) 0;
          padding-left: var(--uui-size-space-3);
          border-left: 4px solid var(--uui-color-border-emphasis);
        }

        .cleanup-dialog .notice.danger {
          border-left-color: var(--uui-color-danger-standalone);
        }

        .cleanup-dialog .notice.warning {
          border-left-color: var(--uui-color-warning-standalone);
        }

        .cleanup-dialog li .notice {
          margin: var(--uui-size-space-1) 0;
        }
      </style>
      <div class="cleanup-dialog">
        <div class="texts">
          <p>${options.text}</p>
          ${(options.warnings ?? []).map((warning) => this.renderNotice(warning))}
          <p class="summary">
            ${willLabel}${willNotCount > 0 ? html` · ${willNotLabel}` : nothing}
          </p>
        </div>
        <div class="list">
          ${willCount > 0
            ? html`
                ${hasBothGroups ? html`<h5>${willLabel}</h5>` : nothing}
                <ul>
                  ${options.willProcess.map(
                    (item) => html`<li>
                      <span dir="auto">${item.name}</span>
                      ${(item.notes ?? []).map((note) => this.renderNotice(note))}
                    </li>`,
                  )}
                </ul>
              `
            : nothing}
          ${willNotCount > 0
            ? html`
                ${hasBothGroups ? html`<h5>${willNotLabel}</h5>` : nothing}
                <ul>
                  ${options.willNotProcess.map(
                    (item) => html`<li><span dir="auto">${item.name}</span>: ${item.reason}</li>`,
                  )}
                </ul>
              `
            : nothing}
        </div>
      </div>
    `;

    if (willCount === 0) {
      try {
        await umbInfoModal(this, { headline: options.headline, content });
      } catch {
        return false;
      }

      return false;
    }

    try {
      await umbConfirmModal(this, {
        headline: options.headline,
        content,
        color: "danger",
        confirmLabel: options.confirmLabel,
      });
    } catch {
      return false;
    }

    return true;
  }

  async #showResults<TResult>(
    options: CleanupProcessOptions<TResult>,
    doneCount: number,
    failedResults: Array<CleanupItemResult>,
    counts: CleanupPartsCounts,
  ) {
    if (doneCount > 0) {
      this.notificationContext?.peek("positive", {
        data: {
          headline: options.doneHeadline,
          message: options.doneMessage(doneCount),
        },
      });
    }

    await this.afterChange();

    // A row that is still on the page has the reason under its name. The others need a message.
    const hiddenResults = failedResults.filter((result) => !this.#showsReason(result.id));
    const lines = hiddenResults
      .slice(0, MAX_TOAST_LINES)
      .map((result) => `${isolate(result.name)}: ${result.reason}`);
    const hiddenLines = hiddenResults.length - lines.length;
    if (hiddenLines > 0) {
      lines.push(this.localize.term("umbracoCommunityCleanup_moreLines", this.localize.number(hiddenLines)));
    }

    const { notProcessedCount, serverErrorCount, noAnswerCount, hasLeft } = counts;
    if (notProcessedCount > 0) {
      const key = hasLeft ? "umbracoCommunityCleanup_notSentAfterLeaving" : "umbracoCommunityCleanup_notSent";
      lines.push(this.countTerm(key, notProcessedCount));
    }

    const headline = options.failedHeadline(failedResults.length + notProcessedCount);
    const hasReasonsInList = failedResults.length > hiddenResults.length;
    if (hasReasonsInList) {
      lines.push(this.localize.term("umbracoCommunityCleanup_reasonsInList"));
    }

    if (hiddenResults.length > 0 || notProcessedCount > 0) {
      this.notificationContext?.stay("danger", { data: { headline, message: lines.join("\n") } });
    } else if (hasReasonsInList) {
      this.notificationContext?.peek("danger", { data: { headline, message: lines.join("\n") } });
    }

    if (serverErrorCount > 0) {
      this.#notifyUnknownResult("umbracoCommunityCleanup_serverErrorHeadline", "umbracoCommunityCleanup_serverError", serverErrorCount);
    }

    if (noAnswerCount > 0) {
      this.#notifyUnknownResult("umbracoCommunityCleanup_noAnswerHeadline", "umbracoCommunityCleanup_noAnswer", noAnswerCount);
    }
  }

  #showsReason(id: string) {
    if (!this.isConnected || this._loadError) {
      return false;
    }

    return this.#reasons.has(id) && this._items.some((item) => item.id === id);
  }

  #notifyUnknownResult(headlineKey: string, messageKey: string, count: number) {
    this.notificationContext?.stay("warning", {
      data: {
        headline: this.localize.term(headlineKey),
        message: this.countTerm(messageKey, count),
      },
    });
  }

  protected failedText(message?: string | null) {
    if (!message) {
      return this.localize.term("umbracoCommunityCleanup_statusFailedSeeLog");
    }

    return `${this.localize.term("umbracoCommunityCleanup_statusFailed")} (${message})`;
  }

  protected buildOptions<T>(
    items: Array<T> | undefined,
    value: (item: T) => string,
    name: (item: T) => string,
    detail?: (item: T) => string | null | undefined,
    count?: (item: T) => number,
  ): Array<CleanupOption> | undefined {
    if (!items) {
      return undefined;
    }

    const nameCounts = new Map<string, number>();
    for (const item of items) {
      const itemName = name(item);
      nameCounts.set(itemName, (nameCounts.get(itemName) ?? 0) + 1);
    }

    const options = items.map((item) => {
      const itemName = name(item);
      const itemDetail = detail?.(item);
      const isDuplicate = (nameCounts.get(itemName) ?? 0) > 1;
      const shownName = isDuplicate && itemDetail ? `${itemName} (${itemDetail})` : itemName;

      return { name: shownName, value: value(item), count: count?.(item) };
    });

    return options;
  }

  #renderFilters() {
    return html`
      <div class="filters" ?inert=${this._busy} role="group" aria-label=${this.localize.term("umbracoCommunityCleanup_filters")}>
        ${repeat(
          this.filters,
          (filter) => filter.key,
          (filter) => html`
            <umbraco-community-cleanup-filter-chip
              .optionsFailed=${this._optionsFailed}
              .filter=${{
                ...filter,
                onChange: (value: never) => {
                  filter.onChange(value);
                  this.#onFilterChange(filter);
                },
              }}></umbraco-community-cleanup-filter-chip>
          `,
        )}
        ${this.hasFilters()
          ? html`<uui-button
              compact
              class="clear-filters"
              label=${this.localize.term("umbracoCommunityCleanup_clearFilters")}
              @click=${this.#clearFilters}></uui-button>`
          : nothing}
      </div>
    `;
  }

  #renderSelectionBar(actions: TemplateResult) {
    const shownIds = new Set(this._items.map((item) => item.id));
    const countOnOtherPages = this._selection.filter((id) => !shownIds.has(id)).length;
    let bytes = 0;
    for (const item of this.selectedItems.values()) {
      bytes += this.itemBytes(item);
    }

    return html`
      <umbraco-community-cleanup-selection-bar
        slot="footer"
        .count=${this._selection.length}
        .countOnOtherPages=${countOnOtherPages}
        .bytes=${bytes}
        .progress=${this._progress}
        .disabled=${this._busy}
        @clear-selection=${() => this.clearSelection()}>
        ${actions}
      </umbraco-community-cleanup-selection-bar>
    `;
  }

  #renderOptionsNotice() {
    if (!this._optionsFailed || this._loadError) {
      return nothing;
    }

    return html`
      <div class="notice warning options-notice" role="status">
        <span>${this.localize.term("umbracoCommunityCleanup_optionsFailed")}</span>
        <uui-button
          compact
          look="secondary"
          label=${this.localize.term("umbracoCommunityCleanup_retry")}
          @click=${() => this.loadFilterOptions()}></uui-button>
      </div>
    `;
  }

  /** True when a filter leaves out items that the default filters of the tab show */
  protected hasNarrowingFilters() {
    return this.hasFilters();
  }

  #renderEmptyList(options: CleanupLayoutOptions) {
    if (this.hasNarrowingFilters()) {
      return html`
        <umbraco-community-cleanup-empty-state
          drawing="search"
          headline=${this.localize.term("umbracoCommunityCleanup_emptyFilteredHeadline")}
          text=${options.emptyFilteredText}>
          <uui-button
            look="outline"
            label=${this.localize.term("umbracoCommunityCleanup_clearFilters")}
            @click=${this.#clearFilters}></uui-button>
        </umbraco-community-cleanup-empty-state>
      `;
    }

    const headline = this.localize.term("umbracoCommunityCleanup_emptyHeadline");
    const hiddenItems = options.hiddenItems;
    if (hiddenItems && hiddenItems.names.length > 0) {
      return html`
        <umbraco-community-cleanup-empty-state
          headline=${headline}
          text=${this.localize.term("umbracoCommunityCleanup_emptyHidden", hiddenItems.names.join(", "))}>
          <uui-button
            look="outline"
            label=${hiddenItems.showLabel}
            @click=${() => {
              hiddenItems.show();
              this.applyFilters();
            }}></uui-button>
        </umbraco-community-cleanup-empty-state>
      `;
    }

    return html`
      <umbraco-community-cleanup-empty-state headline=${headline} text=${options.emptyText}>
        <uui-button
          look="outline"
          href=${`section/${CLEANUP_SECTION_PATHNAME}/dashboard/overview`}
          label=${this.localize.term("umbracoCommunityCleanup_openOverview")}></uui-button>
      </umbraco-community-cleanup-empty-state>
    `;
  }

  #renderFirstRun(analysis: CleanupAnalysisOptions) {
    const status = this._analysisStatus;
    if (status?.isRunning) {
      return html`
        <umbraco-community-cleanup-empty-state
          drawing="search"
          working
          headline=${this.localize.term("umbracoCommunityCleanup_firstRunHeadline")}
          text=${`${analysis.firstRunText} ${this.localize.term("umbracoCommunityCleanup_firstRunLeave")}`}>
        </umbraco-community-cleanup-empty-state>
      `;
    }

    if (status?.isQueued) {
      return html`
        <umbraco-community-cleanup-empty-state
          drawing="search"
          headline=${this.localize.term("umbracoCommunityCleanup_firstRunQueuedHeadline")}
          text=${this.localize.term("umbracoCommunityCleanup_firstRunQueued")}>
        </umbraco-community-cleanup-empty-state>
      `;
    }

    return html`
      <umbraco-community-cleanup-empty-state
        drawing="search"
        headline=${this.localize.term("umbracoCommunityCleanup_analysisNever")}
        text=${analysis.firstRunText}>
        <uui-button
          look="primary"
          label=${this.localize.term("umbracoCommunityCleanup_runAnalysis")}
          ?disabled=${this._startingAnalysis}
          .state=${this._startingAnalysis ? "waiting" : undefined}
          @click=${this.#startFirstAnalysis}></uui-button>
      </umbraco-community-cleanup-empty-state>
    `;
  }

  // Before the first analysis has finished the list is empty, so an empty list has to wait for the state
  #isWaitingForStatus(options: CleanupLayoutOptions) {
    const isWaiting = options.analysis !== undefined && !this._analysisStatus && this._total === 0;

    return isWaiting;
  }

  #renderTable(options: CleanupLayoutOptions) {
    if (this._loadError === "failed") {
      return html`
        <div class="state-message">
          <p>${this.localize.term("umbracoCommunityCleanup_loadFailed")}</p>
          <uui-button
            look="secondary"
            label=${this.localize.term("umbracoCommunityCleanup_retry")}
            @click=${() => {
              this.loadFilterOptions();
              this.loadPage();
            }}></uui-button>
        </div>
      `;
    }

    if (!this._loaded || this.#isWaitingForStatus(options)) {
      return html`<div class="state-message"><uui-loader></uui-loader></div>`;
    }

    if (this._items.length === 0 && !this._loading && !this._busy) {
      return this.#renderEmptyList(options);
    }

    return html`
      ${this._loading ? html`<uui-loader-bar></uui-loader-bar>` : html`<div class="loader-space"></div>`}
      <div class="table-scroll" ?data-loading=${this._loading}>
        <umbraco-community-cleanup-table
          ?inert=${this._loading || this._busy}
          .config=${this.tableConfig}
          .columns=${options.columns}
          .items=${this._tableItems}
          .selection=${this._selection}
          .orderingColumn=${this._orderBy}
          .orderingDesc=${this._orderDescending}
          @ordered=${this.#onOrderingChange}
          @selected=${this.#onSelectionChange}
          @deselected=${this.#onSelectionChange}></umbraco-community-cleanup-table>
      </div>
      <umbraco-community-cleanup-pager
        ?inert=${this._busy}
        .total=${this._total}
        .page=${this._page}
        .pageSize=${this._pageSize}
        @change=${this.#onPagerChange}></umbraco-community-cleanup-pager>
    `;
  }

  // The "headline" of umb-body-layout is only a text, so the title with the icon goes into its "header" slot
  #renderTitle(options: CleanupLayoutOptions) {
    return html`
      <div slot="header" class="title">
        <umbraco-community-cleanup-tab-icon .icon=${options.icon}></umbraco-community-cleanup-tab-icon>
        <h3 title=${options.headline}>${options.headline}</h3>
      </div>
    `;
  }

  // The line keeps its place while the change is hidden, so the page does not jump when a filter is set
  #renderChange(analysis: CleanupAnalysisOptions, showNumber: boolean) {
    const previous = this._analysisStatus?.history?.previous;
    if (this._analysisStatus && !previous) {
      return nothing;
    }

    return html`
      <div class="change-line">
        <umbraco-community-cleanup-change
          .count=${showNumber && this._isComparable ? this._total : undefined}
          .previous=${previous}
          .unitTerm=${analysis.changeUnitTerm}></umbraco-community-cleanup-change>
      </div>
    `;
  }

  protected renderLayout(options: CleanupLayoutOptions) {
    if (this._loadError === "forbidden") {
      const section = this.localize.term(SECTION_TERMS[this.section]);

      return html`
        <umb-body-layout>
          ${this.#renderTitle(options)}
          <uui-box>
            <p class="description">${options.description}</p>
            <p class="state-message">${this.localize.term("umbracoCommunityCleanup_forbidden", section)}</p>
          </uui-box>
        </umb-body-layout>
      `;
    }

    const { analysis } = options;
    const isFirstRun = analysis !== undefined && this.#isFirstRun;
    const showNumber = this._loaded && !this._loadError && !this.#isWaitingForStatus(options);

    return html`
      <umb-body-layout>
        ${this.#renderTitle(options)}
        <uui-box>
          <div class="summary">
            ${isFirstRun
              ? nothing
              : html`
                  <div class="summary-text">
                    <umbraco-community-cleanup-summary
                      .count=${showNumber ? this._total : undefined}
                      .bytes=${this._totalBytes}
                      .unitText=${options.unitText}></umbraco-community-cleanup-summary>
                    ${analysis ? this.#renderChange(analysis, showNumber) : nothing}
                    <p class="description">${options.description}</p>
                  </div>
                `}
            <umbraco-community-cleanup-analysis-status
              display=${isFirstRun ? "problems" : "full"}
              .load=${analysis?.load}
              .start=${analysis?.start}
              .loadHistory=${analysis?.loadHistory}
              @analysis-change=${this.#onAnalysisChange}></umbraco-community-cleanup-analysis-status>
          </div>
          ${options.notices ?? nothing}
          ${isFirstRun
            ? this.#renderFirstRun(analysis)
            : html`${this.#renderFilters()} ${this.#renderOptionsNotice()} ${this.#renderTable(options)}`}
        </uui-box>
        ${isFirstRun ? nothing : this.#renderSelectionBar(options.actions)}
      </umb-body-layout>
    `;
  }

  protected renderName(name: string, href?: string) {
    if (href) {
      return html`<a href=${href} dir="auto">${name}</a>`;
    }

    return html`<span dir="auto">${name}</span>`;
  }

  protected renderDateAndUser(date?: string | null, userName?: string | null) {
    if (!date) {
      return nothing;
    }

    return html`
      <div>${this.localize.date(date, { dateStyle: "medium", timeStyle: "short" })}</div>
      ${userName
        ? html`<div
            style="color: var(--uui-color-text-alt); font-size: var(--uui-type-small-size);"
            dir="auto">${this.localize.term("umbracoCommunityCleanup_by", userName)}</div>`
        : nothing}
    `;
  }
}

/**
 * Condition of a container query: the box of the table has less room than on a 1,920 px screen, for example on a laptop.
 * A tab sets narrower columns for it.
 */
export const narrowTable = css`(max-width: 1500px)`;

export const cleanupListStyles = [
  UmbTextStyles,
  css`
    :host {
      display: block;
      height: 100%;
      --cleanup-tint: color-mix(in srgb, var(--uui-color-selected) 12%, var(--uui-color-surface));
      --cleanup-danger-text: color-mix(in srgb, var(--uui-color-danger-standalone) 55%, var(--uui-color-text));
    }

    .title {
      display: flex;
      align-items: center;
      gap: var(--uui-size-space-4);
      min-width: 0;
    }

    .title umbraco-community-cleanup-tab-icon {
      width: 36px;
      height: 36px;
    }

    .title h3 {
      margin: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .summary {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--uui-size-space-4) var(--uui-size-space-6);
      margin-bottom: var(--uui-size-space-5);
    }

    .summary-text {
      flex: 1 1 420px;
    }

    .change-line {
      min-height: 24px;
      margin-top: var(--uui-size-space-1);
      font-size: 16px;
      line-height: 24px;
    }

    .description {
      margin: var(--uui-size-space-2) 0 0;
    }

    .filters {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--uui-size-space-3);
      margin-bottom: var(--uui-size-space-3);
    }

    .clear-filters {
      --uui-button-font-weight: 700;
      --uui-button-padding-left-factor: 2;
      --uui-button-padding-right-factor: 2;
    }

    .loader-space {
      height: 4px;
    }

    uui-loader-bar {
      height: 4px;
    }

    /*
     * Scrolls only sideways: with "clip" the header of the table sticks to the page and not to this box.
     * The scroll container of Umbraco hides the scrollbars inside it until the mouse is over the page, so this box has its own color.
     * As a container it does not pass the width of the table on: Umbraco's split panel grows with its content after the side menu
     * was resized, and a wide table would push the part above it out of the window.
     */
    .table-scroll {
      container-type: inline-size;
      overflow-x: auto;
      overflow-y: clip;
      scrollbar-color: var(--uui-color-border-emphasis) transparent;
      transition: opacity 120ms;
    }

    .table-scroll[data-loading] {
      opacity: 0.5;
    }

    .table-scroll umbraco-community-cleanup-table {
      display: inline-block;
      min-width: 100%;
      vertical-align: top;
    }

    @container ${narrowTable} {
      .table-scroll umbraco-community-cleanup-table {
        --cleanup-cell-padding: 6px;
        --cleanup-header-wrap: normal;
      }
    }

    .state-message {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--uui-size-space-3);
      margin: var(--uui-size-space-5) 0;
    }

    .notice {
      margin: 0 0 var(--uui-size-space-4);
      padding: var(--uui-size-space-2) var(--uui-size-space-4);
      border-left: 4px solid var(--uui-color-border-emphasis);
      background-color: var(--uui-color-surface-alt);
    }

    .notice.danger {
      border-left-color: var(--uui-color-danger-standalone);
    }

    .notice.warning {
      border-left-color: var(--uui-color-warning-standalone);
    }

    .options-notice {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--uui-size-space-3);
    }
  `,
];
