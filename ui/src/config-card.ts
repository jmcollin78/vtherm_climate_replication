/**
 * The configuration card shown in the tab of a thermostat a replication writes to.
 *
 * The dashboard does not persist the options of a third-party plugin, so the
 * card owns its own cycle: it reads each pair from the integration's WebSocket
 * command and writes every change immediately. There is no draft, no save button
 * and no cancel button, as decided in D4: the gesture is the write. A refusal is
 * therefore explicit, and it leaves the user's input in place so that it can be
 * corrected rather than retyped.
 *
 * Changing the target is not undoable by a single obvious gesture, so it asks
 * for a confirmation before it is applied; cancelling leaves the replication
 * untouched. Enabling and disabling needs none: disabling is reversible by
 * enabling again, and enabling resynchronises the target anyway.
 *
 * The physical climate is frozen once the entry exists: the card draws it as a
 * value, never as a field, so no means to change it is offered.
 *
 * A thermostat can be the target of several replications. Each one gets its own
 * section, holding its own activation and its own target and nothing of the
 * others; no setting is shared, so no global setting is drawn either.
 *
 * The dashboard adds no frame around a plugin's contribution, so this element
 * draws its own `ha-card` in every state, the loading and error ones included.
 */

import { selectorOf } from "@vtherm/dashboard-sdk";
import { css, html, nothing } from "lit";
import { ReplicationElement } from "./base.js";
import { errorCodeOf, readTarget, saveTarget } from "./replication-api.js";
import type { TargetPayload } from "./replication-api.js";
import { replicationsOf } from "./entities.js";
import type { Replication } from "./entities.js";
import { t, translateOr } from "./translations.js";

/** The catalog key of a refusal this bundle has no text for. */
const UNKNOWN_ERROR = "error.unknown";

/** The field name the integration uses for the target climate. */
const TARGET_FIELD = "target_climate";

/** The selector of the target climate: any climate of the instance. */
const TARGET_SELECTOR = selectorOf({
  type: "entity",
  key: TARGET_FIELD,
  domains: ["climate"],
  required: true,
});

/** What the card tells the user about one replication, once. */
interface Notice {
  readonly kind: "success" | "error";
  readonly text: string;
}

/** Everything the card knows about one replication of the row. */
interface State {
  /** The replication, as the registries describe it. */
  readonly replication: Replication;
  /** The pair the integration holds, once read. */
  payload: TargetPayload | undefined;
  /**
   * The target that the field shows.
   *
   * It is the pair of the integration until the user picks another one, and it
   * keeps the picked one after a refusal, so that the message can be read next
   * to the value it is about and corrected without picking it again.
   */
  value: string;
  /** The refusal of each field, by field name. */
  errors: Readonly<Record<string, string>>;
  /** The last thing the user must see. */
  notice: Notice | undefined;
  /** A target the user picked and that waits for a confirmation. */
  pending: string | undefined;
}

export class ReplicationConfigCard extends ReplicationElement {
  static override styles = css`
    /* The section sits where a native configuration section sits. The dashboard
       adds no frame around a plugin's contribution, so this element draws the
       padding a native section draws around its card. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    /* The frame is a ha-card, as in the native sections of the dashboard: the
       background, the border and the rounded corners are read from the tokens
       the dashboard gives its own cards, so a theme change reaches the section
       and the frame stays the frame of the tabs around it. The width is the one
       of a native section, up to a width that stays readable. A version of Home
       Assistant without ha-card still renders the content, only without the
       frame. */
    ha-card {
      display: block;
      max-width: 1240px;
      background: var(--ha-card-background, var(--card-background-color));
      border-width: var(--ha-card-border-width, 1px);
      border-style: solid;
      border-color: var(--ha-card-border-color, var(--divider-color));
      border-radius: var(--ha-card-border-radius, 8px);
    }
    h2 {
      font-size: 1.125rem;
      font-weight: 500;
      margin: 0 0 4px;
    }
    h3 {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin: 16px 0 4px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    h3:first-of-type {
      margin-top: 0;
    }
    p {
      margin: 0 0 12px;
      color: var(--secondary-text-color);
    }
    .value {
      margin: 0 0 4px;
      color: var(--primary-text-color);
      overflow-wrap: anywhere;
    }
    .row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }
    .row ha-switch {
      flex: none;
    }
    .field {
      margin-bottom: 12px;
      min-width: 0;
    }
    .error {
      color: var(--error-color);
      font-size: 0.875rem;
      margin: 4px 0 0;
    }
    .notice {
      border-radius: var(--ha-card-border-radius, 8px);
      padding: 8px 12px;
      margin: 12px 0;
      font-size: 0.875rem;
    }
    .notice.success {
      color: var(--success-color, var(--primary-color));
      border: 1px solid var(--success-color, var(--primary-color));
    }
    .notice.error {
      color: var(--error-color);
      border: 1px solid var(--error-color);
    }
    /* The separator only shows between two replications: a single one draws no
       line under itself. */
    .replication + .replication {
      border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
      margin-top: 16px;
      padding-top: 16px;
    }
    .card-content {
      padding: 16px;
    }
    .card-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 8px;
      padding: 8px 16px 16px;
    }
  `;

  static override properties = {
    ...ReplicationElement.properties,
    thermostatId: { attribute: false, type: String },
  };

  declare thermostatId: string;

  /** One entry per replication writing to this thermostat, in display order. */
  private _states: State[] = [];

  /** Whether the reads of the replications have settled. */
  private _loaded = false;

  /**
   * The thermostat the card holds the state of, once it started reading it.
   *
   * The dashboard sets `hass` and `thermostatId` in any order, and an element
   * that is not connected yet still runs its updates: remembering the thermostat
   * a read was started for is what keeps a single read, whether the identifier
   * arrived before or after the connection, and what a change of thermostat is
   * compared against.
   */
  private _loadedThermostatId: string | undefined;

  /** Whether a read is in flight, so that the renders it triggers start no other. */
  private _reading = false;

  private _busy = false;

  private _loadError: string | undefined;

  constructor() {
    super();
    this.thermostatId = "";
  }

  override connectedCallback(): void {
    super.connectedCallback();
    void this._loadIfNeeded();
  }

  override updated(): void {
    void this._loadIfNeeded();
  }

  /**
   * Read once per thermostat.
   *
   * `hass` changes at every update of Home Assistant, so an element that read on
   * each change would read the pair of its replications over and over. The read
   * happens on the first connection, and again only when the dashboard moves the
   * card to another thermostat.
   */
  private _loadIfNeeded = async (): Promise<void> => {
    if (this.hass === undefined || this._reading) {
      return;
    }
    if (this._loadedThermostatId === this.thermostatId) {
      return;
    }
    await this._load();
  };

  /** Whether this account may write. A refusal is drawn rather than hidden. */
  private get _isAdmin(): boolean {
    return this.hass?.user?.is_admin === true;
  }

  private get _disabled(): boolean {
    return this._busy || !this._isAdmin;
  }

  override render(): unknown {
    if (this.hass === undefined) {
      return nothing;
    }
    return html`<ha-card>
      <div class="card-content">${this._renderBody()}</div>
      ${this._renderActions()}
    </ha-card>`;
  }

  private _renderBody(): unknown {
    const header = html`<h2>${t("contribution.card.title")}</h2>`;
    if (this._loadError !== undefined) {
      return html`${header}<p class="error">${this._loadError}</p>`;
    }
    if (!this._loaded) {
      return html`${header}<p>${t("card.loading")}</p>`;
    }
    if (this._states.length === 0) {
      return html`${header}<p>${t("card.empty")}</p>`;
    }
    return html`${header}
      ${this._states.map((state, index) => this._renderState(state, index))}`;
  }

  private _renderState(state: State, index: number): unknown {
    const title =
      this._states.length > 1
        ? html`<h3>${t("card.replication", { name: state.replication.name })}</h3>`
        : nothing;
    return html`<div class="replication" data-index=${index}>
      ${title} ${this._renderNotice(state)} ${this._renderEnabled(state)}
      ${this._renderPhysical(state)} ${this._renderTarget(state, index)}
      ${this._renderConfirmation(state)}
    </div>`;
  }

  private _renderNotice(state: State): unknown {
    const notice = state.notice;
    if (notice === undefined) {
      return nothing;
    }
    return html`<div class="notice ${notice.kind}">${notice.text}</div>`;
  }

  private _renderEnabled(state: State): unknown {
    const hass = this.hass;
    const name = state.replication.switch;
    const entity = name === undefined ? undefined : hass?.states[name];
    const checked = entity?.state === "on";
    return html`<h3>${t("card.enabled")}</h3>
      <div class="row">
        <ha-switch
          .checked=${checked}
          .disabled=${this._disabled || name === undefined}
          @change=${(event: Event) => this._onEnabledChanged(state, event)}
        ></ha-switch>
        <span>${checked ? t("widget.on") : t("widget.off")}</span>
      </div>
      ${this._isAdmin ? nothing : html`<p class="error">${t("card.readOnly")}</p>`}`;
  }

  private _renderPhysical(state: State): unknown {
    const physical = state.payload?.physical_climate ?? "";
    return html`<h3>${t("card.physical")}</h3>
      <p class="value">${physical === "" ? t("common.missing") : physical}</p>
      <p>${t("card.physicalFrozen")}</p>`;
  }

  private _renderTarget(state: State, index: number): unknown {
    const error = state.errors[TARGET_FIELD];
    return html`<div class="field">
      <ha-selector
        .hass=${this.hass}
        .label=${t("card.target")}
        .value=${state.value}
        .selector=${TARGET_SELECTOR}
        .disabled=${this._disabled}
        @value-changed=${(event: CustomEvent<{ value: unknown }>) =>
          this._onTargetChanged(state, index, event)}
      ></ha-selector>
      ${error === undefined
        ? nothing
        : html`<div class="error">
            ${translateOr(`error.${error}`, UNKNOWN_ERROR)}
          </div>`}
    </div>`;
  }

  private _renderConfirmation(state: State): unknown {
    const pending = state.pending;
    if (pending === undefined) {
      return nothing;
    }
    const name = this._nameOf(pending);
    return html`<div class="notice error">
      ${t("card.confirm", { target: name })}
    </div>`;
  }

  /** The name the user reads for a climate, falling back to its entity id. */
  private _nameOf(entityId: string): string {
    const state = this.hass?.states[entityId];
    const name = state?.attributes["friendly_name"];
    return typeof name === "string" && name !== "" ? name : entityId;
  }

  /**
   * The action row of the card.
   *
   * The row is drawn in every state so that the surface does not change shape
   * when the card goes from loading to loaded. It holds the retry of the error
   * state and the confirmation of a pending target, right-aligned as the
   * dashboard aligns the actions of its own sections.
   */
  private _renderActions(): unknown {
    if (this._loadError !== undefined) {
      return html`<div class="card-actions">
        <button class="primary" @click=${this._load}>${t("card.retry")}</button>
      </div>`;
    }
    const pending = this._states
      .map((state, index) => ({ state, index }))
      .filter((row) => row.state.pending !== undefined);
    if (pending.length === 0) {
      return html`<div class="card-actions"></div>`;
    }
    return html`<div class="card-actions">
      ${pending.map(
        (row) => html`<button @click=${() => this._cancelPending(row.state)}>
            ${t("card.cancel")}
          </button>
          <button
            class="primary"
            ?disabled=${this._busy || !this._isAdmin}
            @click=${() => this._confirmTarget(row.state, row.index)}
          >
            ${t("card.confirmAction")}
          </button>`,
      )}
    </div>`;
  }

  /** Read the replications of this thermostat, then the pair of each. */
  private _load = async (): Promise<void> => {
    const hass = this.hass;
    if (hass === undefined) {
      return;
    }
    this._reading = true;
    this._loadError = undefined;
    this._states = replicationsOf(hass, this.thermostatId).map((replication) => ({
      replication,
      payload: undefined,
      value: "",
      errors: {},
      notice: undefined,
      pending: undefined,
    }));
    this.requestUpdate();
    await Promise.all(
      this._states.map(async (state) => {
        try {
          const payload = await readTarget(hass, state.replication.entryId);
          state.payload = payload;
          state.value = payload.target_climate;
        } catch (error: unknown) {
          this._loadError = translateOr(
            `error.${errorCodeOf(error) ?? ""}`,
            UNKNOWN_ERROR,
          );
        }
        this.requestUpdate();
      }),
    );
    this._reading = false;
    this._loaded = true;
    this._loadedThermostatId = this.thermostatId;
    this.requestUpdate();
  };

  private _onEnabledChanged = (state: State, event: Event): void => {
    event.stopPropagation();
    const checked = (event.target as { checked?: boolean }).checked === true;
    void this._setEnabled(state, checked);
  };

  private _setEnabled = async (state: State, enabled: boolean): Promise<void> => {
    const hass = this.hass;
    const name = state.replication.switch;
    if (hass === undefined || name === undefined || this._disabled) {
      return;
    }
    this._busy = true;
    state.notice = undefined;
    this.requestUpdate();
    try {
      await hass.callService("switch", enabled ? "turn_on" : "turn_off", {
        entity_id: name,
      });
      state.notice = {
        kind: "success",
        text: enabled ? t("card.enabledDone") : t("card.disabledDone"),
      };
    } catch (error: unknown) {
      state.notice = {
        kind: "error",
        text: translateOr(`error.${errorCodeOf(error) ?? ""}`, UNKNOWN_ERROR),
      };
    } finally {
      this._busy = false;
      this.requestUpdate();
    }
  };

  private _onTargetChanged = (
    state: State,
    index: number,
    event: CustomEvent<{ value: unknown }>,
  ): void => {
    event.stopPropagation();
    this._states[index] = state;
    const value = event.detail.value;
    if (typeof value !== "string" || value === "") {
      return;
    }
    if (value === state.payload?.target_climate) {
      state.value = value;
      state.pending = undefined;
      state.errors = {};
      this.requestUpdate();
      return;
    }
    state.value = value;
    state.errors = {};
    state.notice = undefined;
    state.pending = value;
    this.requestUpdate();
  };

  private _cancelPending = (state: State): void => {
    state.pending = undefined;
    state.value = state.payload?.target_climate ?? "";
    this.requestUpdate();
  };

  private _confirmTarget = async (state: State, index: number): Promise<void> => {
    const hass = this.hass;
    const target = state.pending;
    const entryId = state.replication.entryId;
    if (hass === undefined || target === undefined || this._disabled) {
      return;
    }
    this._busy = true;
    state.notice = undefined;
    this.requestUpdate();
    try {
      const result = await saveTarget(hass, entryId, target);
      state.payload = result;
      this._states[index] = state;
      if (result.saved) {
        state.errors = {};
        state.pending = undefined;
        state.value = result.target_climate;
        state.notice = { kind: "success", text: t("card.targetSaved") };
      } else {
        // The input stays in place under the message, so that the user can
        // correct it instead of picking the same target again.
        state.pending = undefined;
        state.errors = result.errors;
      }
    } catch (error: unknown) {
      state.notice = {
        kind: "error",
        text: translateOr(`error.${errorCodeOf(error) ?? ""}`, UNKNOWN_ERROR),
      };
    } finally {
      this._busy = false;
      this.requestUpdate();
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    "vtherm-replication-config": ReplicationConfigCard;
  }
}
