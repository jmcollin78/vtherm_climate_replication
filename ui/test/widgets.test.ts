/**
 * The widget of a thermostat that replications write to.
 *
 * Every value drawn comes from a state or an attribute Home Assistant
 * publishes; nothing is recomputed and nothing is invented. The tests protect
 * the two promises a user makes of such a panel: what the two climates publish
 * is what is shown, and a value that is absent is shown as absent rather than as
 * a zero or as a default.
 *
 * The element is drawn on its own, without the dashboard around it, which is
 * also how its layout is checked: the dashboard draws the card, so the element
 * must draw neither a frame nor a wrapper of its own.
 */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { createFakeHass } from "@vtherm/dashboard-sdk/testing";
import type { FakeHass } from "@vtherm/dashboard-sdk/testing";

import { ReplicationWidget } from "../src/replication-widget.js";
import { en, translations } from "../src/translations.js";

/** The tag the dashboard creates for the widget. */
const TAG = "vtherm-replication-widget";

/** The identifier of the configuration entry of the target thermostat. */
const THERMOSTAT_ID = "entry-target";

/** The identifier of the climate of the target thermostat. */
const TARGET = "climate.living_room";

/** The identifier of the climate a replication copies from. */
const PHYSICAL = "climate.bedroom";

/** The attributes the target climate publishes in every case. */
const TARGET_ATTRIBUTES = {
    friendly_name: "Living room",
    preset: "comfort",
    temperature: 21.5,
    current_temperature: 20.4,
    temperature_unit: "°C",
};

/** The attributes the source climate publishes in every case. */
const PHYSICAL_ATTRIBUTES = {
    friendly_name: "Bedroom heater",
    preset: "eco",
};

beforeEach(() => {
    if (customElements.get(TAG) === undefined) {
        customElements.define(TAG, ReplicationWidget);
    }
});

afterEach(async () => {
    document.body.replaceChildren();
    // The catalogs are a module-level singleton: a test that reads the French
    // labels must leave the English ones behind it.
    await translations.setLanguage("en");
});

/**
 * Register the target thermostat and one replication that writes to it.
 *
 * The target is a Versatile Thermostat: its device carries the VTherm
 * identifier and its climate is what a replication names. The replication is a
 * device of this integration, whose sensor republishes the configuration.
 */
function registerReplication(
    hass: FakeHass,
    options: {
        readonly targetClimate?: string;
        readonly physicalClimate?: string;
        readonly sensorState?: string;
        readonly targetState?: string;
        readonly physicalState?: string;
        readonly targetAttributes?: Readonly<Record<string, unknown>>;
        readonly physicalAttributes?: Readonly<Record<string, unknown>>;
        readonly name?: string;
    } = {},
): void {
    hass.setDevice({
        id: "device-target",
        identifiers: [["versatile_thermostat", THERMOSTAT_ID]],
        name: "Living room",
    });
    hass.setEntity({
        entity_id: TARGET,
        platform: "versatile_thermostat",
        device_id: "device-target",
        translation_key: "thermostat",
    });
    hass.setState(TARGET, options.targetState ?? "heat_cool", {
        ...TARGET_ATTRIBUTES,
        ...options.targetAttributes,
    });

    hass.setDevice({
        id: "device-replication",
        identifiers: [["vtherm_climate_replication", "entry-replication"]],
        name: options.name ?? "Bedroom -> Living room",
    });
    hass.setEntity({
        entity_id: "sensor.bedroom_to_living_room",
        platform: "vtherm_climate_replication",
        device_id: "device-replication",
        translation_key: "replication",
    });
    hass.setState("sensor.bedroom_to_living_room", options.sensorState ?? "on", {
        physical_climate: options.physicalClimate ?? PHYSICAL,
        target_climate: options.targetClimate ?? TARGET,
    });

    hass.setState(PHYSICAL, options.physicalState ?? "heat", {
        ...PHYSICAL_ATTRIBUTES,
        ...options.physicalAttributes,
    });
}

/** Register a second replication writing to the same target thermostat. */
function registerSecondReplication(hass: FakeHass, name: string): void {
    hass.setDevice({
        id: "device-second",
        identifiers: [["vtherm_climate_replication", "entry-second"]],
        name,
    });
    hass.setEntity({
        entity_id: "sensor.attic_to_living_room",
        platform: "vtherm_climate_replication",
        device_id: "device-second",
        translation_key: "replication",
    });
    hass.setState("sensor.attic_to_living_room", "on", {
        physical_climate: "climate.attic",
        target_climate: TARGET,
    });
    hass.setState("climate.attic", "heat", { preset: "comfort" });
}

/** Draw the widget in the page, and wait for its first render. */
async function render(
    hass: FakeHass,
    options: { readonly thermostatId?: string; readonly narrow?: boolean } = {},
): Promise<ReplicationWidget> {
    const widget = document.createElement(TAG) as ReplicationWidget;
    widget.thermostatId = options.thermostatId ?? THERMOSTAT_ID;
    if (options.narrow === true) {
        widget.narrow = true;
    }
    widget.hass = hass;
    document.body.append(widget);
    await widget.updateComplete;
    return widget;
}

/** The label/value pairs the widget drew, in the order it drew them. */
function rowsOf(widget: ReplicationWidget): Map<string, string> {
    const rows = new Map<string, string>();
    for (const definitionList of widget.shadowRoot?.querySelectorAll("dl") ?? []) {
        const labels = Array.from(definitionList.querySelectorAll("dt"));
        const values = Array.from(definitionList.querySelectorAll("dd"));
        labels.forEach((label, index) => {
            rows.set(
                label.textContent?.trim() ?? "",
                values[index]?.textContent?.trim() ?? "",
            );
        });
    }
    return rows;
}

/** The dash the plugin draws in place of a value that is not available. */
const DASH = en["common.missing"];

/**
 * The styles a Lit element applies to itself, wherever the test environment
 * puts them: a style element in the shadow root, or an adopted stylesheet.
 */
function styleTextOf(element: HTMLElement): string {
    const root = element.shadowRoot;
    const inline = Array.from(root?.querySelectorAll("style") ?? [])
        .map((style) => style.textContent ?? "")
        .join("\n");
    if (inline !== "") {
        return inline;
    }
    const sheets =
        (root as unknown as { adoptedStyleSheets?: readonly CSSStyleSheet[] })
            .adoptedStyleSheets ?? [];
    return sheets
        .map((sheet) =>
            Array.from(sheet.cssRules)
                .map((rule) => rule.cssText)
                .join("\n"),
        )
        .join("\n");
}

describe("what the widget draws", () => {
    it("draws the pair of thermostats the replication ties together", async () => {
        const hass = createFakeHass();
        registerReplication(hass);
        const widget = await render(hass);
        const text = widget.shadowRoot?.textContent ?? "";
        expect(text).toContain("Bedroom -> Living room");
        expect(text).toContain("Bedroom heater");
        expect(text).toContain("Living room");
    });

    it("draws the mode and the preset of both climates", async () => {
        const hass = createFakeHass();
        registerReplication(hass);
        const rows = rowsOf(await render(hass));
        expect(rows.get(en["widget.physicalMode"])).toBe(en["mode.heat"]);
        expect(rows.get(en["widget.physicalPreset"])).toBe(en["preset.eco"]);
        expect(rows.get(en["widget.targetMode"])).toBe(en["mode.heat_cool"]);
        expect(rows.get(en["widget.targetPreset"])).toBe(en["preset.comfort"]);
    });

    it("draws the setpoint and the temperature of the target thermostat", async () => {
        const hass = createFakeHass();
        registerReplication(hass);
        const rows = rowsOf(await render(hass));
        expect(rows.get(en["widget.setpoint"])).toBe("21.5 °C");
        expect(rows.get(en["widget.temperature"])).toBe("20.4 °C");
    });

    it("draws whether the replication is enabled", async () => {
        const enabled = createFakeHass();
        registerReplication(enabled);
        expect(rowsOf(await render(enabled)).get(en["widget.enabled"])).toBe(
            en["widget.on"],
        );

        const disabled = createFakeHass();
        registerReplication(disabled, { sensorState: "off" });
        expect(rowsOf(await render(disabled)).get(en["widget.enabled"])).toBe(
            en["widget.off"],
        );
    });

    it("draws every replication that writes to the thermostat", async () => {
        const hass = createFakeHass();
        registerReplication(hass);
        registerSecondReplication(hass, "Attic -> Living room");
        const widget = await render(hass);
        const text = widget.shadowRoot?.textContent ?? "";
        expect(text).toContain("Bedroom -> Living room");
        expect(text).toContain("Attic -> Living room");
        expect(widget.shadowRoot?.querySelectorAll("dl")).toHaveLength(2);
    });

    it("falls back on the identifier of a climate that has no state to name it", async () => {
        // The source climate is named by the replication but publishes nothing:
        // the identifier is all there is, and it is what the widget draws.
        const withoutSource = createFakeHass();
        withoutSource.setDevice({
            id: "device-target",
            identifiers: [["versatile_thermostat", THERMOSTAT_ID]],
            name: "Living room",
        });
        withoutSource.setEntity({
            entity_id: TARGET,
            platform: "versatile_thermostat",
            device_id: "device-target",
            translation_key: "thermostat",
        });
        withoutSource.setState(TARGET, "heat_cool", TARGET_ATTRIBUTES);
        withoutSource.setDevice({
            id: "device-replication",
            identifiers: [["vtherm_climate_replication", "entry-replication"]],
            name: "Bedroom -> Living room",
        });
        withoutSource.setEntity({
            entity_id: "sensor.bedroom_to_living_room",
            platform: "vtherm_climate_replication",
            device_id: "device-replication",
            translation_key: "replication",
        });
        withoutSource.setState("sensor.bedroom_to_living_room", "on", {
            physical_climate: PHYSICAL,
            target_climate: TARGET,
        });
        const rows = rowsOf(await render(withoutSource));
        expect(rows.get(en["widget.source"])).toBe(PHYSICAL);
    });

    it("draws a dash for a climate that publishes nothing usable", async () => {
        const hass = createFakeHass();
        registerReplication(hass, { targetState: "unavailable" });
        const rows = rowsOf(await render(hass));
        for (const key of [
            "widget.targetMode",
            "widget.targetPreset",
            "widget.setpoint",
            "widget.temperature",
        ] as const) {
            expect(rows.get(en[key])).toBe(DASH);
        }
    });

    it("treats an unknown climate as one that publishes nothing usable", async () => {
        const hass = createFakeHass();
        registerReplication(hass, { targetState: "unknown" });
        expect(rowsOf(await render(hass)).get(en["widget.targetMode"])).toBe(DASH);
    });

    it("draws a dash for a value the climate does not publish, never a zero", async () => {
        const hass = createFakeHass();
        registerReplication(hass, {
            targetAttributes: { temperature: undefined, current_temperature: undefined },
        });
        const rows = rowsOf(await render(hass));
        expect(rows.get(en["widget.setpoint"])).toBe(DASH);
        expect(rows.get(en["widget.temperature"])).toBe(DASH);
        expect(rows.get(en["widget.setpoint"])).not.toContain("0");
    });

    it("keeps a setpoint of zero, which is a value and not an absence", async () => {
        const hass = createFakeHass();
        registerReplication(hass, { targetAttributes: { temperature: 0 } });
        const rows = rowsOf(await render(hass));
        expect(rows.get(en["widget.setpoint"])).toBe("0 °C");
        expect(rows.get(en["widget.setpoint"])).not.toBe(DASH);
    });

    it("draws a dash for a preset the climate does not publish", async () => {
        const hass = createFakeHass();
        registerReplication(hass, { targetAttributes: { preset: undefined } });
        expect(rowsOf(await render(hass)).get(en["widget.targetPreset"])).toBe(
            DASH,
        );
    });

    it("draws a mode and a preset with the label of the catalog", async () => {
        const hass = createFakeHass();
        registerReplication(hass, {
            targetState: "dry",
            targetAttributes: { preset: "activity" },
        });
        const rows = rowsOf(await render(hass));
        expect(rows.get(en["widget.targetMode"])).toBe(en["mode.dry"]);
        expect(rows.get(en["widget.targetPreset"])).toBe(en["preset.activity"]);
    });

    it("draws a mode or a preset it has no label for as the code it read", async () => {
        // A raw code the plugin has no label for is better drawn as it is than
        // replaced by a dash, which would announce a missing value. A mode or a
        // preset added after this build is drawn the same way.
        const hass = createFakeHass();
        registerReplication(hass, {
            targetState: "turbo",
            targetAttributes: { preset: "eco_extended" },
        });
        const rows = rowsOf(await render(hass));
        expect(rows.get(en["widget.targetMode"])).toBe("turbo");
        expect(rows.get(en["widget.targetPreset"])).toBe("eco_extended");
    });
});

describe("what the widget draws when it has nothing to show", () => {
    it("draws nothing before it knows which thermostat it describes", async () => {
        const hass = createFakeHass();
        registerReplication(hass);
        const widget = await render(hass, { thermostatId: "" });
        expect(widget.shadowRoot?.querySelector("dl")).toBeNull();
        expect(widget.shadowRoot?.textContent?.trim()).toBe("");
    });

    it("says so when the panel gives it no registry to read", async () => {
        // A Home Assistant that publishes no device registry leaves the
        // enumeration incomplete: the widget says so instead of announcing an
        // empty configuration.
        const widget = await render(createFakeHass());
        expect(widget.shadowRoot?.textContent).toContain(
            en["widget.unavailable"],
        );
    });

    it("draws no replications section for a thermostat no replication writes to", async () => {
        const hass = createFakeHass();
        registerReplication(hass, { targetClimate: "climate.kitchen" });
        const widget = await render(hass);
        expect(widget.shadowRoot?.querySelector("dl")).toBeNull();
        expect(widget.shadowRoot?.querySelector("h3")).toBeNull();
    });
});

describe("the language the widget draws in", () => {
    it("draws the English labels of an English dashboard", async () => {
        const hass = createFakeHass();
        registerReplication(hass);
        const text = (await render(hass)).shadowRoot?.textContent ?? "";
        expect(text).toContain(en["widget.title"]);
        expect(text).toContain(en["widget.physicalMode"]);
        expect(text).toContain(en["widget.setpoint"]);
    });

    it("draws the French labels of a French dashboard", async () => {
        await translations.setLanguage("fr");
        const hass = createFakeHass({ language: "fr" });
        registerReplication(hass);
        const widget = await render(hass);
        const text = widget.shadowRoot?.textContent ?? "";
        expect(text).toContain("Réplications");
        expect(text).toContain("Mode physique");
        expect(text).toContain("Consigne");
        expect(text).not.toContain(en["widget.title"]);
    });

    it("draws the numbers of the dashboard's locale", async () => {
        await translations.setLanguage("fr");
        const hass = createFakeHass({ language: "fr" });
        registerReplication(hass);
        const rows = rowsOf(await render(hass));
        expect(rows.get("Consigne")).toBe("21,5 °C");
    });
});

describe("the layout the dashboard expects of a widget", () => {
    it("adds the padding of the card the dashboard draws around it", async () => {
        const hass = createFakeHass();
        registerReplication(hass);
        const styles = styleTextOf(await render(hass));
        expect(styles).toContain("padding: 16px");
        // The dashboard draws the border of a widget, so the widget draws none.
        expect(styles).not.toMatch(/border:\s*\d/);
    });

    it("draws no frame and no wrapper of its own", async () => {
        const hass = createFakeHass();
        registerReplication(hass);
        const widget = await render(hass);
        const root = widget.shadowRoot;
        expect(root?.querySelector("ha-card")).toBeNull();
        expect(root?.querySelector("div")).toBeNull();
        // What it draws sits directly in the shadow root: nothing is wrapped
        // around the contribution the dashboard places.
        const tags = Array.from(root?.children ?? []).map(
            (child) => child.tagName.toLowerCase(),
        );
        expect(tags).toContain("h2");
        expect(tags).toContain("dl");
    });

    it("stacks the labels above their values on a narrow screen", async () => {
        const hass = createFakeHass();
        registerReplication(hass);
        const widget = await render(hass, { narrow: true });
        expect(widget.shadowRoot?.querySelector("dl.narrow")).not.toBeNull();
        const styles = styleTextOf(widget);
        // The labels and the values are in one column, so a long entity name
        // never pushes the value out of the width of the card.
        expect(styles).toMatch(/dl\.narrow\s*\{[^}]*grid-template-columns:\s*1fr/);
    });

    it("keeps the two columns of a wide screen", async () => {
        const hass = createFakeHass();
        registerReplication(hass);
        const widget = await render(hass);
        expect(widget.shadowRoot?.querySelector("dl.narrow")).toBeNull();
    });
});
