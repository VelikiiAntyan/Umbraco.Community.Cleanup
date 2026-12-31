import { css, customElement, html, nothing, property, state } from "@umbraco-cms/backoffice/external/lit";
import type { TemplateResult } from "@umbraco-cms/backoffice/external/lit";
import { UmbLitElement } from "@umbraco-cms/backoffice/lit-element";
import { tryExecute } from "@umbraco-cms/backoffice/resources";
import type { CleanupPreviousAnalysis } from "./change.element.js";
import type { CleanupHistoryLoader } from "./history.element.js";
import { progressStyles } from "./progress-styles.js";
import "./history.element.js";

export interface CleanupAnalysisStatus {
  isRunning: boolean;
  isQueued: boolean;
  runningSince?: string | null;
  lastRunFailed: boolean;
  lastRunInterrupted: boolean;
  lastAnalysisStarted?: string | null;
  lastAnalysisFinished?: string | null;
  /** Empty when nothing is saved yet, and for a user who sees only a part of the items */
  history?: { previous?: CleanupPreviousAnalysis | null } | null;
}

export interface CleanupAnalysisChangeDetail {
  status: CleanupAnalysisStatus;
  isFirst: boolean;
  hasFinished: boolean;
}

/** `line`: one line without a button, for a card. `problems`: only the problems, when the page shows the state itself. */
export type CleanupAnalysisDisplay = "full" | "line" | "problems";

type DotState = "done" | "running" | "waiting" | "warning" | "danger";

const POLL_INTERVAL = 3000;
const MAX_POLL_INTERVAL = 60000;
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const WARNING_AGE_IN_DAYS = 3;
const DANGER_AGE_IN_DAYS = 30;

// The texts are only in English, so the age inside them is too
const AGE_FORMAT = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

const ALMOST_DONE_PERCENT = 97;
const LONGER_THAN_LAST_TIME = 1.5;

/**
 * One line with the state of the analysis. Without `load` and `start` it says that the list has no analysis:
 * the server checks the items again for each list request.
 */
@customElement("umbraco-community-cleanup-analysis-status")
export class UmbracoCommunityCleanupAnalysisStatusElement extends UmbLitElement {
  @property({ attribute: false })
  load?: () => Promise<{ data?: CleanupAnalysisStatus }>;

  @property({ attribute: false })
  start?: () => Promise<{ data?: CleanupAnalysisStatus }>;

  @property({ attribute: false })
  loadHistory?: CleanupHistoryLoader;

  @property({ reflect: true })
  display: CleanupAnalysisDisplay = "full";

  @state()
  private _status?: CleanupAnalysisStatus;

  @state()
  private _starting = false;

  @state()
  private _startFailed = false;

  @state()
  private _unreachable = false;

  @state()
  private _now = Date.now();

  #timer?: number;

  #clock?: number;

  #delay = POLL_INTERVAL;

  #isFirst = true;

  override connectedCallback() {
    super.connectedCallback();
    this.#clock = window.setInterval(() => this.#onClock(), SECOND);
    this.#refresh();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    window.clearInterval(this.#clock);
    this.#stopTimer();
  }

  // Every second while an analysis runs, else once a minute for the "11 minutes ago" text
  #onClock() {
    const now = Date.now();
    const interval = this._status?.isRunning ? SECOND : MINUTE;
    if (now - this._now >= interval - SECOND / 2) {
      this._now = now;
    }
  }

  #isActive(status?: CleanupAnalysisStatus) {
    const isActive = status?.isRunning === true || status?.isQueued === true;

    return isActive;
  }

  /** For the number of removed items, which is a part of the state */
  reload() {
    return this.#refresh();
  }

  async #refresh() {
    this.#stopTimer();
    if (!this.load) {
      return;
    }

    const { data } = await tryExecute(this, this.load(), { disableNotifications: true });
    if (!this.isConnected) {
      return;
    }

    if (!data) {
      this._unreachable = true;
      this.#delay = Math.min(this.#delay * 2, MAX_POLL_INTERVAL);
      this.#startTimer();
      return;
    }

    this._unreachable = false;
    this.#delay = POLL_INTERVAL;
    this.#apply(data);
  }

  #apply(status: CleanupAnalysisStatus) {
    const wasActive = this.#isActive(this._status);
    const isActive = this.#isActive(status);
    const detail: CleanupAnalysisChangeDetail = {
      status,
      isFirst: this.#isFirst,
      hasFinished: wasActive && !isActive,
    };

    this.#isFirst = false;
    this._status = status;
    this._now = Date.now();
    this.dispatchEvent(new CustomEvent<CleanupAnalysisChangeDetail>("analysis-change", { detail }));

    if (isActive) {
      this.#startTimer();
    }
  }

  #startTimer() {
    this.#stopTimer();
    this.#timer = window.setTimeout(() => this.#refresh(), this.#delay);
  }

  #stopTimer() {
    if (this.#timer === undefined) {
      return;
    }

    window.clearTimeout(this.#timer);
    this.#timer = undefined;
  }

  async runAnalysis() {
    if (!this.start) {
      return;
    }

    this._starting = true;
    this._startFailed = false;
    const { data } = await tryExecute(this, this.start(), { disableNotifications: true });
    this._starting = false;
    if (!data) {
      this._startFailed = true;
      return;
    }

    this.#apply(data);
  }

  #formatDate(date: string) {
    return this.localize.date(date, { dateStyle: "medium", timeStyle: "short" });
  }

  #ageOf(date: string) {
    const age = this._now - new Date(date).getTime();

    return age;
  }

  // Rounded like the text, so the colour changes together with "3 days ago"
  #ageDot(date: string): DotState {
    const days = Math.round(this.#ageOf(date) / DAY);
    if (days >= DANGER_AGE_IN_DAYS) {
      return "danger";
    }

    return days >= WARNING_AGE_IN_DAYS ? "warning" : "done";
  }

  #formatAge(date: string) {
    const age = this.#ageOf(date);
    if (age < MINUTE) {
      return this.localize.term("umbracoCommunityCleanup_analysisJustNow");
    }

    if (age < HOUR) {
      return AGE_FORMAT.format(-Math.round(age / MINUTE), "minute");
    }

    if (age < 2 * DAY) {
      return AGE_FORMAT.format(-Math.round(age / HOUR), "hour");
    }

    return AGE_FORMAT.format(-Math.round(age / DAY), "day");
  }

  #lastDuration(status: CleanupAnalysisStatus) {
    if (!status.lastAnalysisStarted || !status.lastAnalysisFinished) {
      return 0;
    }

    return new Date(status.lastAnalysisFinished).getTime() - new Date(status.lastAnalysisStarted).getTime();
  }

  #timeLeftText(elapsed: number, lastDuration: number) {
    const left = lastDuration - elapsed;
    if (left >= 45 * SECOND) {
      const minutes = Math.max(1, Math.round(left / MINUTE));

      return this.localize.term("umbracoCommunityCleanup_analysisMinutesLeft", minutes, this.localize.number(minutes));
    }

    if (left > 0) {
      return this.localize.term("umbracoCommunityCleanup_analysisLessThanMinuteLeft");
    }

    const isMuchLonger = elapsed > lastDuration * LONGER_THAN_LAST_TIME && elapsed > lastDuration + MINUTE;

    return this.localize.term(
      isMuchLonger ? "umbracoCommunityCleanup_analysisLonger" : "umbracoCommunityCleanup_analysisAlmostDone",
    );
  }

  #renderLine(dot: DotState, text: string, title = "", more: TemplateResult | typeof nothing = nothing) {
    return html`
      <div class="line">
        <span class="dot ${dot}"></span>
        <span role=${this.display === "full" ? "status" : nothing} title=${title || nothing}>${text}</span>
        ${more}
      </div>
    `;
  }

  // The server does not know how far the analysis is: the bar compares the time with the last run
  #renderRunning(status: CleanupAnalysisStatus) {
    const lastDuration = this.#lastDuration(status);
    const title = status.runningSince
      ? this.localize.term("umbracoCommunityCleanup_analysisRunning", this.#formatDate(status.runningSince))
      : "";

    if (lastDuration <= 0 || !status.runningSince) {
      return this.#renderLine(
        "running",
        this.localize.term("umbracoCommunityCleanup_analysisFirstRun"),
        title,
        html`<span class="progress unknown"><span></span></span>`,
      );
    }

    const elapsed = Math.max(0, this._now - new Date(status.runningSince).getTime());
    const percent = Math.min(ALMOST_DONE_PERCENT, (elapsed / lastDuration) * 100);

    return this.#renderLine(
      "running",
      this.#timeLeftText(elapsed, lastDuration),
      title,
      html`<span class="progress"><span style="width: ${percent}%"></span></span>`,
    );
  }

  #renderButton(isAgain: boolean) {
    const key = isAgain ? "umbracoCommunityCleanup_runAgain" : "umbracoCommunityCleanup_runAnalysis";

    return html`
      <uui-button
        compact
        look=${isAgain ? "default" : "outline"}
        label=${this.localize.term(key)}
        ?disabled=${this._starting}
        .state=${this._starting ? "waiting" : undefined}
        @click=${this.runAnalysis}></uui-button>
    `;
  }

  #renderFinished(status: CleanupAnalysisStatus) {
    const hasProblem = status.lastRunFailed || status.lastRunInterrupted;
    const problemDot: DotState = status.lastRunFailed ? "danger" : "warning";
    const isLine = this.display === "line";
    if (isLine && hasProblem) {
      const key = status.lastRunFailed ? "umbracoCommunityCleanup_analysisLineFailed" : "umbracoCommunityCleanup_analysisLineStopped";

      return this.#renderLine(problemDot, this.localize.term(key));
    }

    if (!status.lastAnalysisFinished) {
      const text = this.localize.term("umbracoCommunityCleanup_analysisNever");

      return this.#renderLine(hasProblem ? problemDot : "warning", text, "", isLine ? nothing : this.#renderButton(false));
    }

    const ageDot = this.#ageDot(status.lastAnalysisFinished);
    const isAgeWorse = !hasProblem || ageDot === "danger";

    return this.#renderLine(
      isAgeWorse ? ageDot : problemDot,
      this.localize.term("umbracoCommunityCleanup_analysisLast", this.#formatAge(status.lastAnalysisFinished)),
      this.#formatDate(status.lastAnalysisFinished),
      isLine ? nothing : this.#renderButton(true),
    );
  }

  #renderStatus() {
    if (!this.load) {
      return this.#renderLine(
        "done",
        this.localize.term("umbracoCommunityCleanup_checkedLive"),
        this.localize.term("umbracoCommunityCleanup_checkedLiveHint"),
      );
    }

    const status = this._status;
    if (!status) {
      return this.display === "line" && this._unreachable
        ? this.#renderLine("warning", this.localize.term("umbracoCommunityCleanup_analysisUnreachable"))
        : html`<div class="line"></div>`;
    }

    if (status.isRunning) {
      return this.#renderRunning(status);
    }

    if (status.isQueued) {
      return this.#renderLine("waiting", this.localize.term("umbracoCommunityCleanup_analysisQueued"));
    }

    return this.#renderFinished(status);
  }

  #renderHistory() {
    if (!this.loadHistory || !this._status?.history) {
      return nothing;
    }

    return html`
      <umbraco-community-cleanup-history
        .load=${this.loadHistory}
        .lastFinished=${this._status.lastAnalysisFinished ?? ""}></umbraco-community-cleanup-history>
    `;
  }

  #renderProblems() {
    const status = this._status;
    const isActive = this.#isActive(status);
    const problems: Array<TemplateResult> = [];
    const add = (level: "danger" | "warning", key: string) =>
      problems.push(html`<div class="notice ${level}" role="status">${this.localize.term(key)}</div>`);

    if (!isActive && status?.lastRunFailed) {
      add("danger", "umbracoCommunityCleanup_analysisFailed");
    } else if (!isActive && status?.lastRunInterrupted) {
      add("warning", "umbracoCommunityCleanup_analysisInterrupted");
    }

    if (this._startFailed) {
      add("danger", "umbracoCommunityCleanup_analysisStartFailed");
    }

    if (this._unreachable) {
      add("warning", "umbracoCommunityCleanup_analysisUnreachable");
    }

    return problems;
  }

  #renderHead() {
    if (this.display === "line") {
      return this.#renderStatus();
    }

    return html`<div class="head">${this.#renderStatus()} ${this.#renderHistory()}</div>`;
  }

  override render() {
    return html`
      ${this.display === "problems" ? nothing : this.#renderHead()}
      ${this.display === "line" ? nothing : this.#renderProblems()}
    `;
  }

  static override styles = [
    progressStyles,
    css`
      :host {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: var(--uui-size-space-2);
      }

      :host([display="line"]) {
        align-items: stretch;
      }

      :host([display="line"]) .line {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        align-items: start;
        align-content: end;
        row-gap: var(--uui-size-space-2);
        min-height: var(--uui-size-8);
      }

      :host([display="line"]) .dot {
        margin-top: calc((1lh - 9px) / 2);
      }

      :host([display="line"]) .progress {
        grid-column: 2;
        width: 100%;
        max-width: 150px;
      }

      :host([display="problems"]) {
        align-items: flex-start;
      }

      .head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: flex-end;
      }

      .line {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--uui-size-space-3);
        min-height: var(--uui-size-11);
        font-variant-numeric: tabular-nums;
      }

      .dot {
        position: relative;
        flex: none;
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background-color: var(--uui-color-positive);
      }

      .dot.running {
        background-color: var(--uui-color-selected);
      }

      .dot.waiting {
        background-color: var(--uui-color-border-emphasis);
      }

      /* Orange: the warning colour of the light theme is brown at this size */
      .dot.warning {
        background-color: color-mix(in srgb, var(--uui-color-warning) 70%, var(--uui-color-danger));
      }

      .dot.danger {
        background-color: var(--uui-color-danger);
      }

      .dot.running::after {
        content: "";
        position: absolute;
        inset: 0;
        border-radius: 50%;
        background-color: inherit;
        animation: ping 1.4s ease-out infinite;
      }

      uui-button {
        --uui-button-font-weight: 700;
        --uui-button-padding-left-factor: 2;
        --uui-button-padding-right-factor: 2;
      }

      .notice {
        padding-left: var(--uui-size-space-3);
        border-left: 4px solid var(--uui-color-border-emphasis);
      }

      .notice.danger {
        border-left-color: var(--uui-color-danger-standalone);
      }

      .notice.warning {
        border-left-color: var(--uui-color-warning-standalone);
      }

      @keyframes ping {
        to {
          transform: scale(2.2);
          opacity: 0;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .dot.running::after {
          animation: none;
        }
      }
    `,
  ];
}

export default UmbracoCommunityCleanupAnalysisStatusElement;

declare global {
  interface HTMLElementTagNameMap {
    "umbraco-community-cleanup-analysis-status": UmbracoCommunityCleanupAnalysisStatusElement;
  }
}
