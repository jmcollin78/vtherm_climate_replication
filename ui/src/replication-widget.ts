/**
 * The widget shown in the configuration tab of a thermostat that replications write to.
 *
 * The dashboard draws the card around a widget, so the element draws only its
 * content: no `<ha-card>`, no border and no frame of its own. Every value comes
 * from a state or an attribute of an entity, with no regulation recomputed and
 * no temperature converted; a value that is absent, or an entity that is
 * `unavailable` or `unknown`, is drawn as a dash rather than as a zero.
 */

import type { Hass } from "@vtherm/dashboard-sdk";
import { css, html, nothing } from "lit";
import type { TemplateResult } from "lit";

import { ReplicationElement } from "./base.js";
import { climateReading, listReplications, replicationsOf } from "./entities.js";
import type { ClimateReading, Replication } from "./entities.js";
import { formatEnabled, formatMode, formatPreset, formatTemperature, missing } from "./format.js";
import { t } from "./translations.js";

/** The widget of the target thermostat tab. */
export class ReplicationWidget extends ReplicationElement {
  static override properties = {
    ...ReplicationElement.properties,
    thermostatId: { attribute: false, type: String },
  };

  /** The identifier of the configuration entry of the thermostat. */
  declare thermostatId: string;

  constructor() {
    super();
    this.thermostatId = "";
  }

  static override styles = css`
    /* The dashboard draws the card around a widget: this element only adds the
       padding of that card, so that the title of the widget sits at the same
       distance from the border as the title of a native one. No border and no
       <ha-card> of its own, so that contributions sit side by side. */
    :host {
      display: block;
      box-sizing: border-box;
      padding: 16px;
      color: var(--primary-text-color);
    }
    h2 {
      font-size: 1rem;
      font-weight: 500;
      margin: 0 0 8px;
    }
    h3 {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--secondary-text-color);
      margin: 12px 0 4px;
    }
    h3:first-of-type {
      margin-top: 0;
    }
    dl {
      display: grid;
      grid-template-columns: max-content 1fr;
      gap: 4px 12px;
      margin: 0;
    }
    /* On a narrow screen the label and its value stack, so that a long entity
       name never pushes the value out of the width of the card. */
    dl.narrow {
      grid-template-columns: 1fr;
      gap: 0;
    }
    dl.narrow dt {
      margin-top: 4px;
    }
    dl.narrow dd {
      text-align: left;
    }
    dt {
      color: var(--secondary-text-color);
    }
    dd {
      margin: 0;
      text-align: right;
      overflow-wrap: anywhere;
    }
    dd.missing {
      color: var(--secondary-text-color);
    }
    p {
      margin: 0;
      color: var(--secondary-text-color);
    }
  `;

  protected override render(): TemplateResult {
    const hass = this.hass;
    if (hass === undefined || this.thermostatId === "") {
      return html``;
    }
    const replications = listReplications(hass);
    if (replications === undefined) {
      return this._notice(t("widget.unavailable"));
    }
    const mine = replicationsOf(hass, this.thermostatId);
    if (mine.length === 0) {
      return this._notice(t("widget.unavailable"));
    }
    return html`
      <h2>${t("widget.title")}</h2>
      ${mine.map((replication) => this._replication(hass, replication))}
    `;
  }

  /** The explanation drawn in the same frame as the content it replaces. */
  private _notice(message: string): TemplateResult {
    return html`<p>${message}</p>`;
  }

  private _replication(hass: Hass, replication: Replication): TemplateResult {
    const physical = climateReading(hass, replication.physicalClimate);
    const target = climateReading(hass, replication.targetClimate);
    return html`
      <h3>${replication.name}</h3>
      <dl class=${this.narrow ? "narrow" : nothing}>
        ${this._entry(t("widget.source"), this._climateLabel(hass, physical))}
        ${this._entry(t("widget.target"), this._climateLabel(hass, target))}
        ${this._entry(t("widget.physicalMode"), this._available(physical, formatMode(physical.mode)))}
        ${this._entry(t("widget.physicalPreset"), this._available(physical, formatPreset(physical.preset)))}
        ${this._entry(t("widget.targetMode"), this._available(target, formatMode(target.mode)))}
        ${this._entry(t("widget.targetPreset"), this._available(target, formatPreset(target.preset)))}
        ${this._entry(
          t("widget.setpoint"),
          this._available(target, formatTemperature(target.setpoint, hass, target.unit)),
        )}
        ${this._entry(
          t("widget.temperature"),
          this._available(target, formatTemperature(target.temperature, hass, target.unit)),
        )}
        ${this._entry(t("widget.enabled"), formatEnabled(replication.enabled))}
      </dl>
    `;
  }

  /** The name a climate is shown under: its friendly name, else its identifier. */
  private _climateLabel(hass: Hass, reading: ClimateReading): string {
    if (reading.entityId === "") {
      return missing();
    }
    const friendly = hass.states[reading.entityId]?.attributes["friendly_name"];
    return typeof friendly === "string" && friendly !== "" ? friendly : reading.entityId;
  }

  /** Hide a value read off a climate that publishes nothing usable. */
  private _available(reading: ClimateReading, value: string): string {
    return reading.available ? value : missing();
  }

  private _entry(label: string, value: string): TemplateResult {
    return html`<dt>${label}</dt><dd class=${value === missing() ? "missing" : nothing}>${value}</dd>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vtherm-replication-widget": ReplicationWidget;
  }
}
