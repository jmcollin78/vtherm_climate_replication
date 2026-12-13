/**
 * The global page that lists every replication.
 *
 * The page draws from the registries the dashboard already holds, so the tests
 * never answer a WebSocket: there is nothing to read and nothing to wait for.
 * What they protect is the shape of the page and the reach of its gesture: one
 * row per replication carrying the same eight readings, a toggle that writes
 * only the switch of its own row, and an explicit state whenever the table
 * would otherwise read as an exact answer it cannot give.
 *
 * The page draws no frame of its own: the dashboard draws the one around a
 * contribution, and a card here would nest a frame in another.
 */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { defineHaControlMocks } from "@vtherm/dashboard-sdk/testing";
import type { FakeHass, MockHaElement } from "@vtherm/dashboard-sdk/testing";
import { createFakeHass } from "@vtherm/dashboard-sdk/testing";

import { ReplicationPage } from "../src/replications-page.js";
import { en, translations } from "../src/translations.js";

/** The tag the dashboard creates for the page. */
const TAG = "vtherm-replication-page";

/** The target both replications of the fixture write to. */
const TARGET = "climate.living_room";

/** The source climate of the first replication. */
const PHYSICAL = "climate.bedroom";

/** The source climate of the second replication. */
const ATTIC = "climate.attic";

/** The switch that enables the first replication. */
const SWITCH = "switch.bedroom_to_living_room";

/** The switch that enables the second replication. */
const OTHER_SWITCH = "switch.attic_to_living_room";

/** The entry the first replication stands for. */
const REPLICATION_ID = "entry-replication";

/** The entry the second replication stands for. */
const OTHER_ID = "entry-second";

/** What the target climate publishes in every case. */
const TARGET_ATTRIBUTES = {
    friendly_name: "Living room",
    preset: "comfort",
    temperature: 21.5,
    current_temperature: 20.4,
    temperature_unit: "°C",
};

/** What the first source climate publishes. */
const PHYSICAL_ATTRIBUTES = {
    friendly_name: "Bedroom heater",
    preset: "eco",
};

/** What the second source climate publishes, with a preset of its own. */
const ATTIC_ATTRIBUTES = {
    friendly_name: "Attic heater",
    preset: "boost",
};

beforeEach(() => {
    defineHaControlMocks();
    if (customElements.get(TAG) === undefined) {
        customElements.define(TAG, ReplicationPage);
    }
});

afterEach(async () => {
    document.body.replaceChildren();
    // The catalogs are a module-level singleton: a test that reads the French
    // labels must leave the English ones behind it.
    await translations.setLanguage("en");
});

/**
 * Register the target thermostat and two replications that write to it.
 *
 * The two differ in everything a row shows — source climate, setpoint,
 * temperatures, modes, presets and activation — so that a row drawing the
 * values of another one cannot pass for the right row.
 */
function registerFixture(hass: FakeHass): void {
    hass.setDevice({
        id: "device-target",
        identifiers: [["versatile_thermostat", "entry-target"]],
        name: "Living room",
    });
    hass.setEntity({
        entity_id: TARGET,
        platform: "versatile_thermostat",
        device_id: "device-target",
        translation_key: "thermostat",
    });
    hass.setState(TARGET, "heat_cool", TARGET_ATTRIBUTES);

    hass.setDevice({
        id: "device-replication",
        identifiers: [["vtherm_climate_replication", REPLICATION_ID]],
        name: "Bedroom -> Living room",
    });
    hass.setEntity({
        entity_id: "sensor.bedroom_to_living_room",
        platform: "vtherm_climate_replication",
        device_id: "device-replication",
        translation_key: "replication",
    });
    hass.setState("sensor.bedroom_to_living_room", "on", {
        physical_climate: PHYSICAL,
        target_climate: TARGET,
    });
    hass.setEntity({
        entity_id: SWITCH,
        platform: "vtherm_climate_replication",
        device_id: "device-replication",
        translation_key: "replication",
    });
    hass.setState(SWITCH, "on");
    hass.setState(PHYSICAL, "heat", PHYSICAL_ATTRIBUTES);

    hass.setDevice({
        id: "device-second",
        identifiers: [["vtherm_climate_replication", OTHER_ID]],
        name: "Attic -> Living room",
    });
    hass.setEntity({
        entity_id: "sensor.attic_to_living_room",
        platform: "vtherm_climate_replication",
        device_id: "device-second",
        translation_key: "replication",
    });
    hass.setState("sensor.attic_to_living_room", "off", {
        physical_climate: ATTIC,
        target_climate: TARGET,
    });
    hass.setEntity({
        entity_id: OTHER_SWITCH,
        platform: "vtherm_climate_replication",
        device_id: "device-second",
        translation_key: "replication",
    });
    hass.setState(OTHER_SWITCH, "off");
    hass.setState(ATTIC, "cool", ATTIC_ATTRIBUTES);
}

/** A fake Home Assistant holding the fixture. */
function fakeHass(options: { readonly isAdmin?: boolean } = {}): FakeHass {
    const hass = createFakeHass(
        options.isAdmin === undefined ? {} : { isAdmin: options.isAdmin },
    );
    registerFixture(hass);
    return hass;
}

/** Draw the page in the page, and wait for its single render. */
async function renderPage(
    hass: FakeHass,
    options: { readonly narrow?: boolean } = {},
): Promise<ReplicationPage> {
    const page = document.createElement(TAG) as ReplicationPage;
    page.hass = hass;
    page.narrow = options.narrow === true;
    document.body.append(page);
    await page.updateComplete;
    return page;
}

/** The text of the page, with the runs of blanks collapsed. */
function textOf(page: ReplicationPage): string {
    return (page.shadowRoot?.textContent ?? "").replace(/\s+/g, " ");
}

/** The rows of the table, in the order they are drawn. */
function rowsOf(page: ReplicationPage): HTMLTableRowElement[] {
    return Array.from(page.shadowRoot?.querySelectorAll("tbody tr") ?? []);
}

/** The columns of the header, in the order they are drawn. */
function headersOf(page: ReplicationPage): string[] {
    return Array.from(page.shadowRoot?.querySelectorAll("thead th") ?? []).map(
        (cell) => (cell.textContent ?? "").trim(),
    );
}

/** The cells of one row, named after the header of their column. */
function cellsOf(row: HTMLTableRowElement): Map<string, string> {
    const headers = headersOf(row.ownerDocument.body.querySelector(TAG) as ReplicationPage);
    const cells = new Map<string, string>();
    headers.forEach((header, index) => {
        cells.set(header, (row.children[index]?.textContent ?? "").trim());
    });
    return cells;
}

/** The cell of a row under a column, named by its header. */
function cellOf(row: HTMLTableRowElement, column: string): string {
    const cells = cellsOf(row);
    const value = cells.get(column);
    if (value === undefined) {
        throw new Error(`No column '${column}'`);
    }
    return value;
}

/** The switch of a row. */
function switchOf(row: HTMLTableRowElement): MockHaElement {
    const element = row.querySelector("ha-switch");
    if (element === null) {
        throw new Error("No switch on the row");
    }
    return element as unknown as MockHaElement;
}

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

describe("the table of the page", () => {
    it("lists every replication, one row each, sorted by name", async () => {
        const page = await renderPage(fakeHass());
        const rows = rowsOf(page);
        expect(rows).toHaveLength(2);
        // "Attic -> Living room" sorts before "Bedroom -> Living room".
        expect(rows.map((row) => row.dataset["entryId"])).toEqual([
            OTHER_ID,
            REPLICATION_ID,
        ]);
        // The eight columns name the two climates of each row, not the entry.
        const attic = cellOf(rows[0]!, en["widget.source"]);
        const bedroom = cellOf(rows[1]!, en["widget.source"]);
        expect([attic, bedroom]).toEqual(["Attic heater", "Bedroom heater"]);
        expect(cellOf(rows[1]!, en["widget.target"])).toBe("Living room");
    });

    it("presents the eight readings the specification names, in a fixed order", async () => {
        const page = await renderPage(fakeHass());
        expect(headersOf(page)).toEqual([
            en["widget.source"],
            en["widget.target"],
            en["widget.setpoint"],
            en["widget.temperature"],
            en["widget.physicalMode"],
            en["widget.targetMode"],
            en["widget.physicalPreset"],
            en["widget.targetPreset"],
            en["widget.enabled"],
        ]);
    });

    it("reads each row from its own pair of climates, and formats them", async () => {
        const page = await renderPage(fakeHass());
        const [attic, bedroom] = rowsOf(page);
        if (attic === undefined || bedroom === undefined) {
            throw new Error("Two rows expected");
        }

        expect(cellOf(bedroom, en["widget.source"])).toBe("Bedroom heater");
        expect(cellOf(bedroom, en["widget.target"])).toBe("Living room");
        // The setpoint and the temperature are those of the target climate, and
        // carry the unit that climate publishes.
        expect(cellOf(bedroom, en["widget.setpoint"])).toBe("21.5 °C");
        expect(cellOf(bedroom, en["widget.temperature"])).toBe("20.4 °C");
        expect(cellOf(bedroom, en["widget.physicalMode"])).toBe(en["mode.heat"]);
        expect(cellOf(bedroom, en["widget.targetMode"])).toBe(en["mode.heat_cool"]);
        expect(cellOf(bedroom, en["widget.physicalPreset"])).toBe(en["preset.eco"]);
        expect(cellOf(bedroom, en["widget.targetPreset"])).toBe(en["preset.comfort"]);

        // The other row shares the target but none of the values of its source.
        expect(cellOf(attic, en["widget.source"])).toBe("Attic heater");
        expect(cellOf(attic, en["widget.physicalMode"])).toBe(en["mode.cool"]);
        expect(cellOf(attic, en["widget.physicalPreset"])).toBe(en["preset.boost"]);
    });

    it("shows the activation each replication publishes, not a shared one", async () => {
        const page = await renderPage(fakeHass());
        const [attic, bedroom] = rowsOf(page);
        if (attic === undefined || bedroom === undefined) {
            throw new Error("Two rows expected");
        }
        expect(switchOf(bedroom).checked).toBe(true);
        expect(switchOf(attic).checked).toBe(false);
        expect(cellOf(bedroom, en["widget.enabled"])).toContain(en["widget.on"]);
        expect(cellOf(attic, en["widget.enabled"])).toContain(en["widget.off"]);
    });

    it("draws the French labels of a French dashboard", async () => {
        await translations.setLanguage("fr");
        const hass = fakeHass();
        hass.setLanguage("fr");
        const page = await renderPage(hass);
        expect(headersOf(page)[0]).toBe("Thermostat physique");
        expect(textOf(page)).toContain("Réplications");
        expect(textOf(page)).not.toContain(en["page.unavailable"]);
    });
});

describe("the states of the page", () => {
    it("draws an explicit state, and no table, when Home Assistant gives no registry", async () => {
        // A bare fake hass has neither a device registry nor an entity registry.
        const page = await renderPage(createFakeHass());
        expect(textOf(page)).toContain(en["page.unavailable"]);
        expect(page.shadowRoot?.querySelector("table")).toBeNull();
    });

    it("draws an explicit state, and no table, when no replication exists", async () => {
        const page = await renderPage(createFakeHass({ devices: {}, entities: {} }));
        expect(textOf(page)).toContain(en["page.empty"]);
        expect(page.shadowRoot?.querySelector("table")).toBeNull();
    });

    it("presents an unavailable climate as not available, never as a default", async () => {
        const hass = fakeHass();
        hass.setState(PHYSICAL, "unavailable", { friendly_name: "Bedroom heater" });
        const page = await renderPage(hass);
        const bedroom = rowsOf(page).find(
            (row) => row.dataset["entryId"] === REPLICATION_ID,
        );
        if (bedroom === undefined) {
            throw new Error("The row of the first replication is missing");
        }
        expect(cellOf(bedroom, en["widget.source"])).toBe("Bedroom heater");
        expect(cellOf(bedroom, en["widget.physicalMode"])).toBe(en["common.missing"]);
        expect(cellOf(bedroom, en["widget.physicalPreset"])).toBe(en["common.missing"]);
    });

    it("presents an absent preset as not available, not as an empty string", async () => {
        const hass = fakeHass();
        hass.setState(PHYSICAL, "heat", { friendly_name: "Bedroom heater" });
        const page = await renderPage(hass);
        const bedroom = rowsOf(page).find(
            (row) => row.dataset["entryId"] === REPLICATION_ID,
        );
        if (bedroom === undefined) {
            throw new Error("The row of the first replication is missing");
        }
        expect(cellOf(bedroom, en["widget.physicalPreset"])).toBe(en["common.missing"]);
    });
});

describe("the activation of a row", () => {
    it("turns off only the replication of the row it was given", async () => {
        const hass = fakeHass();
        const page = await renderPage(hass);
        const bedroom = rowsOf(page).find(
            (row) => row.dataset["entryId"] === REPLICATION_ID,
        );
        if (bedroom === undefined) {
            throw new Error("The row of the first replication is missing");
        }
        switchOf(bedroom).change(false);
        await page.updateComplete;
        expect(hass.serviceCalls).toEqual([
            { domain: "switch", service: "turn_off", data: { entity_id: SWITCH } },
        ]);
        // No other row was written, and the page did not read anything.
        expect(hass.serviceCalls).toHaveLength(1);
    });

    it("turns on only the replication of the row it was given", async () => {
        const hass = fakeHass();
        const page = await renderPage(hass);
        const attic = rowsOf(page).find((row) => row.dataset["entryId"] === OTHER_ID);
        if (attic === undefined) {
            throw new Error("The row of the second replication is missing");
        }
        switchOf(attic).change(true);
        await page.updateComplete;
        expect(hass.serviceCalls).toEqual([
            { domain: "switch", service: "turn_on", data: { entity_id: OTHER_SWITCH } },
        ]);
    });

    it("reports the refusal on the row that failed, and leaves the other one alone", async () => {
        const hass = fakeHass();
        const failing = hass.callService;
        let calls = 0;
        // The service of the second row fails; the first one would succeed.
        hass.callService = async (domain, service, data) => {
            calls += 1;
            if (data?.["entity_id"] === SWITCH) {
                throw { code: "unknown_entity" };
            }
            return failing.call(hass, domain, service, data);
        };
        const page = await renderPage(hass);
        const bedroom = rowsOf(page).find(
            (row) => row.dataset["entryId"] === REPLICATION_ID,
        );
        if (bedroom === undefined) {
            throw new Error("The row of the first replication is missing");
        }
        switchOf(bedroom).change(false);
        await page.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 0));
        await page.updateComplete;
        expect(calls).toBe(1);
        expect(textOf(page)).toContain(en["error.unknown_entity"]);
        // The switch keeps showing what the integration publishes, so the row
        // is back to the real state of the replication.
        expect(switchOf(bedroom).checked).toBe(true);
        expect(cellOf(bedroom, en["widget.enabled"])).toContain(en["widget.on"]);
    });

    it("waits for its own write only, leaving the other rows usable", async () => {
        const hass = fakeHass();
        const failing = hass.callService;
        let release: (() => void) | undefined;
        const held = new Promise<void>((resolve) => {
            release = resolve;
        });
        // The first row's write stays in flight until the test lets it go.
        hass.callService = async (domain, service, data) => {
            if (data?.["entity_id"] === SWITCH) {
                await held;
            }
            return failing.call(hass, domain, service, data);
        };
        const page = await renderPage(hass);
        const bedroom = rowsOf(page).find(
            (row) => row.dataset["entryId"] === REPLICATION_ID,
        );
        const attic = rowsOf(page).find((row) => row.dataset["entryId"] === OTHER_ID);
        if (bedroom === undefined || attic === undefined) {
            throw new Error("The two rows of the page are missing");
        }
        switchOf(bedroom).change(false);
        await page.updateComplete;
        // The row being written waits, and no other row does.
        expect(switchOf(bedroom).disabled).toBe(true);
        expect(switchOf(attic).disabled).toBe(false);
        switchOf(attic).change(true);
        await page.updateComplete;
        expect(hass.serviceCalls).toContainEqual({
            domain: "switch",
            service: "turn_on",
            data: { entity_id: OTHER_SWITCH },
        });
        release?.();
        await held;
        await new Promise((resolve) => setTimeout(resolve, 0));
        await page.updateComplete;
        expect(switchOf(bedroom).disabled).toBe(false);
    });

    it("dissuades a non administrator, and draws the controls as inactive", async () => {
        const hass = fakeHass({ isAdmin: false });
        const page = await renderPage(hass);
        expect(textOf(page)).toContain(en["card.readOnly"]);
        const [row] = rowsOf(page);
        if (row === undefined) {
            throw new Error("A row is missing");
        }
        expect(switchOf(row).disabled).toBe(true);
        switchOf(row).change(true);
        await page.updateComplete;
        expect(hass.serviceCalls).toEqual([]);
    });
});

describe("the frame of the page", () => {
    it("draws no card of its own, since the dashboard already draws the frame", async () => {
        const page = await renderPage(fakeHass());
        expect(page.shadowRoot?.querySelector("ha-card")).toBeNull();
        const styles = styleTextOf(page);
        expect(styles).not.toMatch(/border:\s*\d/);
        expect(styles).not.toContain("--ha-card-background");
    });

    it("draws no card in its empty state either", async () => {
        const page = await renderPage(createFakeHass());
        expect(page.shadowRoot?.querySelector("ha-card")).toBeNull();
        expect(styleTextOf(page)).not.toContain("--ha-card-background");
    });
});

describe("the page on a narrow screen", () => {
    it("stacks the values of a row, each one still named by its column", async () => {
        const page = await renderPage(fakeHass(), { narrow: true });
        expect(page.shadowRoot?.querySelector(".table.narrow")).not.toBeNull();
        const styles = styleTextOf(page);
        // The row stops being a row of columns, and each cell carries the name
        // of its column in front of its value.
        expect(styles).toMatch(
            /\.narrow\s+td\s*\{[^}]*grid-template-columns:\s*minmax\(8rem,\s*40%\)\s+1fr/,
        );
        expect(styles).toMatch(
            /\.narrow\s+td::before\s*\{[^}]*content:\s*attr\(data-label\)/,
        );
        const [row] = rowsOf(page);
        if (row === undefined) {
            throw new Error("A row is missing");
        }
        expect(row.children[0]?.getAttribute("data-label")).toBe(en["widget.source"]);
        expect(row.children[1]?.getAttribute("data-label")).toBe(en["widget.target"]);
    });

    it("keeps every value reachable, so nothing is hidden to fit", async () => {
        const page = await renderPage(fakeHass(), { narrow: true });
        expect(rowsOf(page)).toHaveLength(2);
        expect(textOf(page)).toContain("Bedroom heater");
        expect(textOf(page)).toContain("Attic heater");
        expect(textOf(page)).toContain("21.5 °C");
    });

    it("draws the same table on a wide screen, without the stacked layout", async () => {
        const page = await renderPage(fakeHass(), { narrow: false });
        expect(page.shadowRoot?.querySelector(".table.narrow")).toBeNull();
        expect(rowsOf(page)).toHaveLength(2);
    });
});
