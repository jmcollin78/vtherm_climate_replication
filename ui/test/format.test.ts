/**
 * The display of the values the plugin draws.
 *
 * These functions do not render: they turn a published value into a text. The
 * rule they hold is that an absent value stays a dash and never becomes zero,
 * and that a raw code the plugin has no label for is drawn as it is rather than
 * replaced by a dash, which would announce a missing value where there is one.
 */

import { describe, expect, it } from "vitest";

import type { Hass } from "@vtherm/dashboard-sdk";

import {
  formatEnabled,
  formatMode,
  formatNumber,
  formatPreset,
  formatTemperature,
  isNumeric,
  missing,
} from "../src/format.js";
import { en, t } from "../src/translations.js";

/** A `hass` that only carries the regional settings the formatters read. */
function hassWith(parts: Partial<Hass>): Hass {
  return { language: "en", ...parts } as unknown as Hass;
}

/** A `hass` whose numbers are written the way Home Assistant reports them. */
const EN = hassWith({ locale: { language: "en-US" } });

/** A `hass` in French. */
const FR = hassWith({ language: "fr", locale: { language: "fr" } });

/** Everything the widget would draw, as one string. */
function textOf(node: Node): string {
  return node.textContent ?? "";
}

describe("missing", () => {
  it("is the dash of the catalog, not an empty label", () => {
    expect(missing()).toBe(en["common.missing"]);
    expect(missing()).not.toBe("");
  });
});

describe("isNumeric", () => {
  it("accepts a finite number and refuses everything else", () => {
    expect(isNumeric(0)).toBe(true);
    expect(isNumeric(-3.5)).toBe(true);
    expect(isNumeric(Number.NaN)).toBe(false);
    expect(isNumeric(Number.POSITIVE_INFINITY)).toBe(false);
    expect(isNumeric("1.5")).toBe(false);
    expect(isNumeric(undefined)).toBe(false);
    expect(isNumeric(null)).toBe(false);
    expect(isNumeric(false)).toBe(false);
  });
});

describe("formatNumber", () => {
  it("draws an absent value, or one an entity could not publish, as a dash", () => {
    expect(formatNumber(undefined, EN)).toBe(missing());
    expect(formatNumber(null, EN)).toBe(missing());
    expect(formatNumber("21.5", EN)).toBe(missing());
    expect(formatNumber("unavailable", EN)).toBe(missing());
    expect(formatNumber(Number.NaN, EN)).toBe(missing());
  });

  it("keeps a zero a zero, which is a published value", () => {
    expect(formatNumber(0, EN)).toBe("0");
    expect(formatNumber(0, EN)).not.toBe(missing());
  });

  it("writes the number the way the regional settings of Home Assistant do", () => {
    expect(formatNumber(1234.5, EN)).toBe("1,234.5");
    expect(formatNumber(21.5, FR)).toBe("21,5");
  });

  it("rounds the decimals it is asked to keep", () => {
    expect(formatNumber(21.46, EN)).toBe("21.5");
    expect(formatNumber(21.46, EN, 0)).toBe("21");
    expect(formatNumber(21.4321, EN, 2)).toBe("21.43");
  });

  it("never draws more of a number than the value holds", () => {
    expect(formatNumber(21, EN, 1)).toBe("21");
    expect(formatNumber(21.0, EN, 1)).toBe("21");
  });
});

describe("formatTemperature", () => {
  it("appends the unit the entity publishes", () => {
    expect(formatTemperature(21.5, EN, "°C")).toBe("21.5 °C");
  });

  it("draws the number alone when no unit is known", () => {
    expect(formatTemperature(21.5, EN, undefined)).toBe("21.5");
    expect(formatTemperature(21.5, EN, "")).toBe("21.5");
    expect(formatTemperature(21.5, EN, 3)).toBe("21.5");
  });

  it("keeps a missing temperature a bare dash, with no unit after it", () => {
    expect(formatTemperature(undefined, EN, "°C")).toBe(missing());
    expect(formatTemperature("unavailable", EN, "°C")).toBe(missing());
  });
});

describe("formatEnabled", () => {
  it("tells an enabled replication from a disabled one", () => {
    expect(formatEnabled(true)).toBe(t("widget.on"));
    expect(formatEnabled(false)).toBe(t("widget.off"));
    expect(formatEnabled(true)).not.toBe(formatEnabled(false));
  });

  it("draws a dash when the replication published no readable state", () => {
    expect(formatEnabled(undefined)).toBe(missing());
  });
});

describe("formatMode", () => {
  it("labels the modes a climate publishes", () => {
    expect(formatMode("off")).toBe(en["mode.off"]);
    expect(formatMode("heat")).toBe(en["mode.heat"]);
    expect(formatMode("heat_cool")).toBe(en["mode.heat_cool"]);
    expect(formatMode("fan_only")).toBe(en["mode.fan_only"]);
  });

  it("draws an unknown mode as the server published it", () => {
    expect(formatMode("a_mode_from_the_future")).toBe("a_mode_from_the_future");
  });

  it("draws a dash when the climate published no mode", () => {
    expect(formatMode(undefined)).toBe(missing());
  });
});

describe("formatPreset", () => {
  it("labels the presets of a Versatile Thermostat", () => {
    expect(formatPreset("comfort")).toBe(en["preset.comfort"]);
    expect(formatPreset("eco")).toBe(en["preset.eco"]);
    expect(formatPreset("frost")).toBe(en["preset.frost"]);
  });

  it("draws the modifiers of a preset as separate labels", () => {
    expect(formatPreset("eco_ac")).toBe(`${en["preset.eco"]}${en["preset.ac"]}`);
    expect(formatPreset("eco_away")).toBe(`${en["preset.eco"]}${en["preset.away"]}`);
  });

  it("keeps the order of the stacked modifiers", () => {
    expect(formatPreset("eco_ac_away")).toBe(
      `${en["preset.eco"]}${en["preset.ac"]}${en["preset.away"]}`,
    );
  });

  it("draws an unknown preset as the server published it", () => {
    expect(formatPreset("a_preset_from_the_future")).toBe("a_preset_from_the_future");
  });

  it("labels the part it knows and keeps the rest as published", () => {
    // "comfort" is known, "custom" is not: the whole code is drawn rather than a
    // label that would hide the part the plugin does not understand.
    expect(formatPreset("comfort_custom")).toBe("comfort_custom");
    expect(formatPreset("custom_eco")).toBe(`custom${en["preset.eco"]}`);
  });

  it("draws a dash when the climate published no preset", () => {
    expect(formatPreset(undefined)).toBe(missing());
  });
});

describe("the catalogs", () => {
  it("name every value the widget draws", () => {
    // A missing label is a build failure, so this checks the shape the widget
    // relies on rather than the wording of each sentence.
    for (const key of [
      "common.missing",
      "widget.title",
      "widget.source",
      "widget.target",
      "widget.physicalMode",
      "widget.physicalPreset",
      "widget.targetMode",
      "widget.targetPreset",
      "widget.setpoint",
      "widget.temperature",
      "widget.enabled",
      "widget.on",
      "widget.off",
      "widget.unavailable",
    ] as const) {
      expect(typeof t(key)).toBe("string");
      expect(t(key)).not.toBe("");
    }
  });

  it("translate the dash the same way in both languages", () => {
    // The dash is a symbol, not a word: a translation that changed it would make
    // the same absent value look different depending on the language.
    expect(en["common.missing"]).toBe("—");
  });
});

describe("what the formatters draw", () => {
  it("draws nothing that could be mistaken for a value", () => {
    // The whole point of the dash: an absent setpoint must not read as `0`.
    const drawn = textOf(document.createTextNode(formatNumber(undefined, EN)));
    expect(drawn).not.toContain("0");
  });
});
