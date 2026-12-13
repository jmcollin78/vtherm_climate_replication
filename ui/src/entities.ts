/**
 * Reading the replications off the states Home Assistant publishes.
 *
 * A replication is not a Versatile Thermostat: its device carries the
 * identifier `["vtherm_climate_replication", <entry id>]`, so the SDK cannot
 * resolve it and the discovery walks the devices registry itself. The
 * configuration is republished by the sensor of the entry under the translation
 * key `replication`: its two attributes hold the identifiers of the climates,
 * and its state tells whether the replication is enabled.
 *
 * Every function here is pure and synchronous: it reads `hass.states`,
 * `hass.devices` and `hass.entities`, and never calls the server, so a
 * visibility condition can use it. Nothing is invented: a missing value stays
 * missing rather than becoming zero, `false` or an empty label.
 */

import { getEntryEntities } from "@vtherm/dashboard-sdk";
import type { Hass, HassState } from "@vtherm/dashboard-sdk";

/** The domain of the integration, the first element of the identifiers of its devices. */
export const REPLICATION_DOMAIN = "vtherm_climate_replication";

/** The translation key of the sensor that republishes the configuration of a replication. */
export const REPLICATION_KEY = "replication";

/** The attribute that names the climate a replication copies from. */
export const PHYSICAL_CLIMATE_ATTRIBUTE = "physical_climate";

/** The attribute that names the climate a replication writes to. */
export const TARGET_CLIMATE_ATTRIBUTE = "target_climate";

/** One replication, as the dashboard can see it. */
export interface Replication {
  /** The identifier of the configuration entry, which is the device identifier. */
  readonly entryId: string;
  /** The name the replication is shown under: the title of its entry. */
  readonly name: string;
  /** The sensor that republishes the configuration, when the registry names one. */
  readonly sensor: string | undefined;
  /** The switch that enables the replication, when the registry names one. */
  readonly switch: string | undefined;
  /** The climate the replication copies from, when it published it. */
  readonly physicalClimate: string | undefined;
  /** The climate the replication writes to, when it published it. */
  readonly targetClimate: string | undefined;
  /** Whether the replication is enabled, or `undefined` when it published no readable state. */
  readonly enabled: boolean | undefined;
}

/** What one climate publishes, with an absent value kept absent. */
export interface ClimateReading {
  /** The identifier of the climate, empty when the caller had none. */
  readonly entityId: string;
  /** Whether the climate publishes a usable state. */
  readonly available: boolean;
  /** The mode, which is the state of the climate. */
  readonly mode: string | undefined;
  /** The current preset. */
  readonly preset: string | undefined;
  /** The setpoint, as published, never recomputed. */
  readonly setpoint: number | undefined;
  /** The current temperature, as published, never recomputed. */
  readonly temperature: number | undefined;
  /** The unit the setpoint and the temperature are given in. */
  readonly unit: string | undefined;
}

/** The states Home Assistant uses for an entity that publishes no value. */
const UNAVAILABLE_STATES: readonly string[] = ["unavailable", "unknown"];

/** The state of an entity, or `undefined` when Home Assistant holds none. */
export function stateOf(hass: Hass, entityId: string): HassState | undefined {
  return hass.states[entityId];
}

/**
 * The entities of a Versatile Thermostat, or empty values when the registries are absent.
 *
 * The SDK function is pure but reads two optional registries; wrapping it here
 * keeps every caller free of a `try` of its own.
 */
function entitiesOf(
  hass: Hass,
  thermostatId: string,
): ReturnType<typeof getEntryEntities> {
  try {
    return getEntryEntities(hass, thermostatId);
  } catch {
    return { deviceId: undefined, entities: [], climate: undefined, byKey: {} };
  }
}

/** The `climate` entity of a Versatile Thermostat, or `undefined` when it has none. */
export function climateOf(hass: Hass, thermostatId: string): string | undefined {
  return entitiesOf(hass, thermostatId).climate;
}

/** A climate that published nothing readable. */
function unavailableReading(entityId: string): ClimateReading {
  return {
    entityId,
    available: false,
    mode: undefined,
    preset: undefined,
    setpoint: undefined,
    temperature: undefined,
    unit: undefined,
  };
}

/**
 * What a climate publishes, read and never derived.
 *
 * A climate that is `unavailable` or `unknown` may still carry the attributes of
 * its last state; they are ignored, so that a thermostat that is gone is not
 * drawn with the setpoint it had before it left.
 */
export function climateReading(
  hass: Hass,
  entityId: string | undefined,
): ClimateReading {
  if (entityId === undefined || entityId === "") {
    return unavailableReading(entityId ?? "");
  }
  const state = hass.states[entityId];
  if (state === undefined || UNAVAILABLE_STATES.includes(state.state)) {
    return unavailableReading(entityId);
  }
  const attributes = state.attributes;
  return {
    entityId,
    available: true,
    mode: state.state,
    preset: textOf(attributes, "preset"),
    setpoint: numberOf(attributes, "temperature"),
    temperature: numberOf(attributes, "current_temperature"),
    unit:
      textOf(attributes, "temperature_unit") ??
      hass.config?.unit_system?.temperature,
  };
}

/** Whether a replication published an enabled or a disabled state. */
function enabledOf(state: HassState | undefined): boolean | undefined {
  if (state === undefined) {
    return undefined;
  }
  if (state.state === "on") {
    return true;
  }
  if (state.state === "off") {
    return false;
  }
  return undefined;
}

/** The entry a device stands for, or `undefined` for a device of another integration. */
function entryIdOf(
  identifiers: readonly (readonly [string, string])[] | undefined,
): string | undefined {
  for (const pair of identifiers ?? []) {
    if (pair[0] === REPLICATION_DOMAIN && pair[1] !== "") {
      return pair[1];
    }
  }
  return undefined;
}

/**
 * The entity of a replication that belongs to a domain.
 *
 * A replication exposes one entity per domain: a sensor that republishes the
 * configuration and a switch that enables it. Both carry the same translation
 * key, so the key alone cannot tell them apart; the domain of the entity is what
 * separates them. The translation key remains the documented signal, and an
 * entity of the device in the same domain is the fallback for a registry that
 * does not give the keys of the names.
 */
function entityOf(
  hass: Hass,
  deviceId: string,
  domain: "sensor" | "switch",
): string | undefined {
  const entries = hass.entities;
  if (entries === undefined) {
    return undefined;
  }
  const prefix = `${domain}.`;
  let fallback: string | undefined;
  for (const entry of Object.values(entries)) {
    if (entry.device_id !== deviceId || !entry.entity_id.startsWith(prefix)) {
      continue;
    }
    if (entry.translation_key === REPLICATION_KEY) {
      return entry.entity_id;
    }
    if (fallback === undefined) {
      fallback = entry.entity_id;
    }
  }
  return fallback;
}

/** The sensor that republishes the configuration of a replication. */
function sensorOf(hass: Hass, deviceId: string): string | undefined {
  return entityOf(hass, deviceId, "sensor");
}

/** The switch that enables a replication, which is the service the card calls. */
function switchOf(hass: Hass, deviceId: string): string | undefined {
  return entityOf(hass, deviceId, "switch");
}

/**
 * The name a replication is shown under.
 *
 * The title the user gave the entry first, then the friendly name of its sensor,
 * then the identifier of the entry: a row is never blank.
 */
function nameOf(
  hass: Hass,
  deviceName: string | null | undefined,
  sensor: string | undefined,
  entryId: string,
): string {
  if (typeof deviceName === "string" && deviceName !== "") {
    return deviceName;
  }
  const friendly =
    sensor === undefined ? undefined : hass.states[sensor]?.attributes["friendly_name"];
  if (typeof friendly === "string" && friendly !== "") {
    return friendly;
  }
  return entryId;
}

/**
 * Every replication, sorted by displayed name.
 *
 * @param hass - The state of Home Assistant.
 * @returns The replications, or `undefined` when the panel gives no registry to
 *   enumerate them: a caller must then draw an explicit state rather than an
 *   empty table, which would read as "no replication configured".
 */
export function listReplications(hass: Hass): readonly Replication[] | undefined {
  const devices = hass.devices;
  if (devices === undefined || hass.entities === undefined) {
    return undefined;
  }
  const found: Replication[] = [];
  for (const device of Object.values(devices)) {
    const entryId = entryIdOf(device.identifiers);
    if (entryId === undefined) {
      continue;
    }
    const sensor = sensorOf(hass, device.id);
    const state = sensor === undefined ? undefined : hass.states[sensor];
    found.push({
      entryId,
      name: nameOf(hass, device.name, sensor, entryId),
      sensor,
      switch: switchOf(hass, device.id),
      physicalClimate: textOf(state?.attributes, PHYSICAL_CLIMATE_ATTRIBUTE),
      targetClimate: textOf(state?.attributes, TARGET_CLIMATE_ATTRIBUTE),
      enabled: enabledOf(state),
    });
  }
  return found.sort((left, right) =>
    left.name.localeCompare(right.name, hass.language),
  );
}

/**
 * The replications that write to a thermostat.
 *
 * A thermostat is identified by its configuration entry, while a replication
 * names its target by the identifier of a climate: the two are joined through
 * the device of the thermostat, which is what the SDK resolves.
 *
 * @param hass - The state of Home Assistant.
 * @param thermostatId - The identifier of the configuration entry of the thermostat.
 */
export function replicationsOf(
  hass: Hass,
  thermostatId: string,
): readonly Replication[] {
  if (thermostatId === "") {
    return [];
  }
  const target = climateOf(hass, thermostatId);
  if (target === undefined) {
    return [];
  }
  const replications = listReplications(hass) ?? [];
  return replications.filter((replication) => replication.targetClimate === target);
}

/**
 * Whether a thermostat is the target of at least one replication.
 *
 * This is the visibility condition of the widget: a thermostat that no
 * replication writes to must show no empty slot.
 */
export function isReplicationTarget(hass: Hass, thermostatId: string): boolean {
  return replicationsOf(hass, thermostatId).length > 0;
}

/** Whether a state holds a readable number. */
export function isNumeric(value: string | undefined): boolean {
  if (value === undefined) {
    return false;
  }
  const trimmed = value.trim();
  return trimmed !== "" && Number.isFinite(Number(trimmed));
}

/** A number read from an attribute, or `undefined` when it is not one. */
export function numberOf(
  attributes: Readonly<Record<string, unknown>> | undefined,
  key: string,
): number | undefined {
  const value = attributes?.[key];
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && isNumeric(value)) {
    return Number(value);
  }
  return undefined;
}

/** A boolean read from an attribute, or `undefined` when it is not one. */
export function booleanOf(
  attributes: Readonly<Record<string, unknown>> | undefined,
  key: string,
): boolean | undefined {
  const value = attributes?.[key];
  return typeof value === "boolean" ? value : undefined;
}

/** A text read from an attribute, or `undefined` when it is not one. */
export function textOf(
  attributes: Readonly<Record<string, unknown>> | undefined,
  key: string,
): string | undefined {
  const value = attributes?.[key];
  if (typeof value === "string" && value !== "") {
    return value;
  }
  return undefined;
}
