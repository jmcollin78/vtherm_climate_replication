/**
 * Formatting of the values the plugin draws.
 *
 * A value the entities did not publish is drawn as a dash, never as zero: a
 * thermostat whose setpoint is unknown is not a thermostat set to 0 °C. Numbers
 * follow the regional settings Home Assistant hands over in `hass.locale`, so
 * that the same value reads the way the user writes numbers elsewhere.
 */

import type { Hass } from "@vtherm/dashboard-sdk";

import { t, tryTranslate } from "./translations.js";

/** The dash drawn for a value that is not available. */
export function missing(): string {
  return t("common.missing");
}

/** Tell a published number from the strings an unavailable entity carries. */
export function isNumeric(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

/**
 * Format a number, or the dash when it is not one.
 *
 * An entity that is `unavailable` or `unknown` publishes no attribute at all,
 * and a sensor that has never been written publishes a string: both reach this
 * function and both are drawn as a dash.
 */
export function formatNumber(value: unknown, hass: Hass, maximumFractionDigits = 1): string {
  if (!isNumeric(value)) {
    return missing();
  }
  try {
    return new Intl.NumberFormat(hass.locale?.language ?? hass.language, {
      maximumFractionDigits,
    }).format(value);
  } catch {
    return String(value);
  }
}

/**
 * Format a numeric value with its unit, as the thermostat publishes it.
 *
 * The unit comes from the entity itself: the plugin never guesses `°C`, since
 * an installation that reports Fahrenheit would be shown the wrong one.
 */
export function formatTemperature(value: unknown, hass: Hass, unit?: unknown): string {
  const number = formatNumber(value, hass, 1);
  if (number === missing()) {
    return number;
  }
  return typeof unit === "string" && unit !== "" ? `${number} ${unit}` : number;
}

/** Format the activation state of a replication. */
export function formatEnabled(enabled: boolean | undefined): string {
  if (enabled === undefined) {
    return missing();
  }
  return enabled ? t("widget.on") : t("widget.off");
}

/** Format the mode of a climate, or the raw code when the plugin has no label. */
export function formatMode(mode: string | undefined): string {
  if (mode === undefined) {
    return missing();
  }
  return tryTranslate(`mode.${mode}`) ?? mode;
}

/**
 * Format the preset of a Versatile Thermostat.
 *
 * A Versatile Thermostat suffixes its presets: `eco_ac` is the eco preset with
 * air conditioning, `eco_away` the same preset while away. The suffix is drawn
 * as a separate label so that an installation which publishes a preset the
 * plugin has no label for still shows something the user can recognise.
 */
export function formatPreset(preset: string | undefined): string {
  if (preset === undefined) {
    return missing();
  }
  const parts = preset.split("_");
  let suffix = "";
  // The suffixes stack, and the away one comes last: "eco_ac_away".
  while (parts.length > 1) {
    const last = parts[parts.length - 1];
    const label = last === undefined ? undefined : tryTranslate(`preset.${last}`);
    if (label === undefined) {
      break;
    }
    suffix = `${label}${suffix}`;
    parts.pop();
  }
  const base = parts.join("_");
  return `${tryTranslate(`preset.${base}`) ?? base}${suffix}`;
}
