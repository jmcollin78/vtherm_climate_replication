/**
 * The page that lists every replication of the installation.
 *
 * The page reads the entity and device registries the dashboard already holds,
 * so it draws on the first render without asking anything to the integration:
 * no read, no loading state, no retry. It writes only through the switch of a
 * row, the very switch the integration creates for the entry, so a toggle here
 * has exactly the effect of the same gesture anywhere else.
 *
 * A row holds nothing but its own replication: it draws its own activation and
 * the readings of its own two climates, and touching it changes no other row.
 * No setting is shared between replications, so the page draws no global
 * setting either, and it holds no draft: the gesture is the write.
 *
 * A refused write is reported on the row it belongs to and nowhere else, and
 * the switch keeps showing the state the integration publishes: the row returns
 * to the real state of the replication as soon as the refusal lands.
 *
 * The dashboard draws no frame around a contribution of a plugin, and the
 * consultation surfaces draw none of their own: this page adds no card, so that
 * no frame is nested in another.
 */

import { css, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { live } from "lit/directives/live.js";
import type { Hass } from "@vtherm/dashboard-sdk";

import { ReplicationElement } from "./base.js";
import { climateReading, listReplications } from "./entities.js";
import type { ClimateReading, Replication } from "./entities.js";
import { formatMode, formatPreset, formatTemperature, missing } from "./format.js";
import { errorCodeOf } from "./replication-api.js";
import { t, translateOr } from "./translations.js";
import type { MessageKey } from "./translations.js";

/** The refusal drawn when the bundle has no sentence for the code it received. */
const UNKNOWN_ERROR = "error.unknown";

export class ReplicationPage extends ReplicationElement {
  static override styles = css`
    /* No ha-card rule here, on purpose: the dashboard draws the frame around
       the page, and a card drawn inside it would nest one frame in another. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    h2 {
      font-size: 1.125rem;
      font-weight: 500;
      margin: 0 0 12px;
    }
    p {
      margin: 0;
      color: var(--secondary-text-color);
    }
    /* The nine columns of the table do not fit a phone: the table scrolls
       inside this box, so the page itself never gains a wide scrollbar. */
    .table {
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th,
    td {
      padding: 8px;
      text-align: left;
      vertical-align: middle;
      white-space: nowrap;
    }
    thead th {
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--secondary-text-color);
      border-bottom: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
    /* The separator only shows between two rows: a single replication draws no
       line under itself. */
    tbody tr + tr td {
      border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
    td.missing {
      color: var(--secondary-text-color);
    }
    /* On a narrow screen the nine columns of a row no longer fit side by side:
       the table stops being a table and each row becomes a block of labelled
       values, so nothing overflows and nothing is hidden. */
    .narrow table,
    .narrow thead,
    .narrow tbody,
    .narrow tr,
    .narrow th,
    .narrow td {
      display: block;
    }
    .narrow thead {
      /* The header is repeated in front of every value instead. */
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .narrow tbody tr {
      padding: 8px 0;
    }
    .narrow tbody tr + tr {
      border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
    }
    .narrow tbody tr + tr td {
      border-top: none;
    }
    .narrow td {
      display: grid;
      grid-template-columns: minmax(8rem, 40%) 1fr;
      gap: 8px;
      padding: 4px 0;
      white-space: normal;
    }
    .narrow td::before {
      content: attr(data-label);
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      color: var(--secondary-text-color);
    }
    td.enabled ha-switch {
      vertical-align: middle;
      margin-right: 8px;
    }
    .error {
      color: var(--error-color);
      font-size: 0.875rem;
      margin-top: 4px;
      white-space: normal;
    }
  `;

  /** The rows whose write is in flight, by entry id, so each row waits for its own. */
  private readonly _pending = new Set<string>();

  /** The refusal of each row, by entry id, cleared when that row is written again. */
  private readonly _errors = new Map<string, string>();

  /** Whether this account may write. A refusal is drawn rather than hidden. */
  private get _isAdmin(): boolean {
    return this.hass?.user?.is_admin === true;
  }

  protected override render(): TemplateResult | typeof nothing {
    const hass = this.hass;
    if (hass === undefined) {
      return nothing;
    }
    return html`<h2>${t("contribution.page.title")}</h2>
      ${this._body(hass)}`;
  }

  private _body(hass: Hass): TemplateResult {
    const replications = listReplications(hass);
    // The enumeration is incomplete rather than empty: a table holding the rows
    // it happened to find would read as an exact answer.
    if (replications === undefined) {
      return this._notice(t("page.unavailable"));
    }
    if (replications.length === 0) {
      return this._notice(t("page.empty"));
    }
    const readOnly = this._isAdmin
      ? nothing
      : html`<p class="error">${t("card.readOnly")}</p>`;
    return html`${readOnly}
      <div class="table${this.narrow ? " narrow" : ""}">
        <table>
          <thead>
            <tr>
              <th>${t("widget.source")}</th>
              <th>${t("widget.target")}</th>
              <th>${t("widget.setpoint")}</th>
              <th>${t("widget.temperature")}</th>
              <th>${t("widget.physicalMode")}</th>
              <th>${t("widget.targetMode")}</th>
              <th>${t("widget.physicalPreset")}</th>
              <th>${t("widget.targetPreset")}</th>
              <th>${t("widget.enabled")}</th>
            </tr>
          </thead>
          <tbody>
            ${replications.map((replication) => this._row(hass, replication))}
          </tbody>
        </table>
      </div>`;
  }

  /** The explanation drawn in place of the table. */
  private _notice(message: string): TemplateResult {
    return html`<p>${message}</p>`;
  }

  private _row(hass: Hass, replication: Replication): TemplateResult {
    const physical = climateReading(hass, replication.physicalClimate);
    const target = climateReading(hass, replication.targetClimate);
    return html`<tr data-entry-id=${replication.entryId}>
      ${this._labelCell(hass, physical, "widget.source")}
      ${this._labelCell(hass, target, "widget.target")}
      ${this._valueCell(
        target,
        formatTemperature(target.setpoint, hass, target.unit),
        "widget.setpoint",
      )}
      ${this._valueCell(
        target,
        formatTemperature(target.temperature, hass, target.unit),
        "widget.temperature",
      )}
      ${this._valueCell(physical, formatMode(physical.mode), "widget.physicalMode")}
      ${this._valueCell(target, formatMode(target.mode), "widget.targetMode")}
      ${this._valueCell(physical, formatPreset(physical.preset), "widget.physicalPreset")}
      ${this._valueCell(target, formatPreset(target.preset), "widget.targetPreset")}
      ${this._enabledCell(hass, replication)}
    </tr>`;
  }

  private _labelCell(
    hass: Hass,
    reading: ClimateReading,
    label: MessageKey,
  ): TemplateResult {
    return this._cell(this._label(hass, reading), label, reading.available);
  }

  private _valueCell(
    reading: ClimateReading,
    value: string,
    label: MessageKey,
  ): TemplateResult {
    return this._cell(reading.available ? value : missing(), label, reading.available);
  }

  /**
   * One cell of the table.
   *
   * The header of the column is repeated on the cell itself, so that a narrow
   * screen turning the row into a block of values keeps naming each of them.
   */
  private _cell(text: string, label: MessageKey, available: boolean): TemplateResult {
    return html`<td
      data-label=${t(label)}
      class=${available ? nothing : "missing"}
    >
      ${text}
    </td>`;
  }

  /** The name a climate is shown under: its friendly name, else its identifier. */
  private _label(hass: Hass, reading: ClimateReading): string {
    if (reading.entityId === "") {
      return missing();
    }
    const friendly = hass.states[reading.entityId]?.attributes["friendly_name"];
    return typeof friendly === "string" && friendly !== ""
      ? friendly
      : reading.entityId;
  }

  private _enabledCell(hass: Hass, replication: Replication): TemplateResult {
    const name = replication.switch;
    // The switch shows the state the integration publishes, not the one the
    // page asked for: a refused write therefore reverts on the next update.
    const checked = name === undefined ? false : hass.states[name]?.state === "on";
    const error = this._errors.get(replication.entryId);
    return html`<td class="enabled">
      <ha-switch
        .checked=${live(checked)}
        .disabled=${!this._isAdmin ||
        name === undefined ||
        this._pending.has(replication.entryId)}
        @change=${(event: Event) => this._onEnabledChanged(replication, event)}
      ></ha-switch>
      <span>${checked ? t("widget.on") : t("widget.off")}</span>
      ${error === undefined ? nothing : html`<div class="error">${error}</div>`}
    </td>`;
  }

  private _onEnabledChanged = (replication: Replication, event: Event): void => {
    event.stopPropagation();
    const checked = (event.target as { checked?: boolean }).checked === true;
    void this._setEnabled(replication, checked);
  };

  /**
   * Turn one replication on or off.
   *
   * Every row waits for its own write: a refusal on one row leaves the others
   * usable, and the message it draws names no other replication.
   */
  private _setEnabled = async (
    replication: Replication,
    enabled: boolean,
  ): Promise<void> => {
    const hass = this.hass;
    const name = replication.switch;
    if (hass === undefined || name === undefined || !this._isAdmin) {
      return;
    }
    const id = replication.entryId;
    if (this._pending.has(id)) {
      return;
    }
    this._pending.add(id);
    this._errors.delete(id);
    this.requestUpdate();
    try {
      await hass.callService("switch", enabled ? "turn_on" : "turn_off", {
        entity_id: name,
      });
    } catch (error: unknown) {
      this._errors.set(
        id,
        translateOr(`error.${errorCodeOf(error) ?? ""}`, UNKNOWN_ERROR),
      );
    } finally {
      this._pending.delete(id);
      this.requestUpdate();
    }
  };
}

declare global {
  interface HTMLElementTagNameMap {
    "vtherm-replication-page": ReplicationPage;
  }
}
