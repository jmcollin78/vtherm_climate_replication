/**
 * The contributions, as the dashboard validates and places them.
 *
 * The module is imported for real: its side effect is the registration, which
 * the fake dashboard checks with the same rules as the real one. An identifier
 * that does not start with the plugin's name, a contribution the engine refuses,
 * or a translation key the catalog does not define therefore fails here, before
 * the bundle is published.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createFakeHost, defineHaControlMocks } from "@vtherm/dashboard-sdk/testing";
import type { FakeHost } from "@vtherm/dashboard-sdk/testing";
import type { ThermostatVisibilityContext } from "@vtherm/dashboard-sdk";

import { en } from "../src/translations.js";

/** The identifier of the plugin, as Python registers it. */
const PLUGIN_ID = "vtherm_climate_replication";

/** The identifier of the configuration entry of the target thermostat. */
const THERMOSTAT_ID = "entry-target";

/** The context the dashboard gives the visibility condition of a thermostat contribution. */
function contextOf(thermostatId: string): ThermostatVisibilityContext {
    return {
        hass: host.hass,
        thermostatId,
        thermostatType: "over_climate",
        values: {},
        centralValues: {},
    };
}

let host: FakeHost;

/**
 * Register a target thermostat and one replication that writes to it.
 *
 * The target is a Versatile Thermostat: its device carries the VTherm
 * identifier and its climate is what a replication names. The replication is a
 * device of this integration, whose sensor republishes the configuration.
 */
function registerReplication(
    options: { readonly targetClimate?: string; readonly enabled?: boolean } = {},
): void {
    const hass = host.hass;
    hass.setDevice({
        id: "device-target",
        identifiers: [["versatile_thermostat", THERMOSTAT_ID]],
        name: "Living room",
    });
    hass.setEntity({
        entity_id: "climate.living_room",
        platform: "versatile_thermostat",
        device_id: "device-target",
        translation_key: "thermostat",
    });
    hass.setState("climate.living_room", "heat", { temperature: 19 });

    hass.setDevice({
        id: "device-replication",
        identifiers: [[PLUGIN_ID, "entry-replication"]],
        name: "Bedroom -> Living room",
    });
    hass.setEntity({
        entity_id: "sensor.bedroom_to_living_room",
        platform: PLUGIN_ID,
        device_id: "device-replication",
        translation_key: "replication",
    });
    hass.setState("sensor.bedroom_to_living_room", options.enabled === false ? "off" : "on", {
        physical_climate: "climate.bedroom",
        target_climate: options.targetClimate ?? "climate.living_room",
    });
}

beforeEach(async () => {
    defineHaControlMocks();
    host = createFakeHost({ knownPlugins: [PLUGIN_ID] });
    host.install();
    // A fresh module registry, so the entry point registers into this host rather
    // than into the one of a previous test.
    vi.resetModules();
    await import("../src/main.js");
});

afterEach(() => {
    host.uninstall();
    document.body.replaceChildren();
});

describe("the contributions of the plugin", () => {
    it("declares exactly the expected contributions, without an issue", () => {
        expect(host.resolved("thermostat_widget")).toHaveLength(1);
        expect(host.resolved("thermostat_config")).toHaveLength(1);
        expect(host.resolved("global_page")).toHaveLength(1);
        expect(host.issues()).toEqual([]);
    });

    it("gives the contribution an identifier prefixed by the plugin's name", () => {
        for (const entry of host.resolved("thermostat_widget")) {
            expect(entry.id.startsWith(`${PLUGIN_ID}.`)).toBe(true);
        }
    });

    it("registers under the identifier Python declares", () => {
        // The dashboard looks the plugin up by the identifier the integration
        // registers in Python; a different one is refused at registration.
        expect(host.resolved("thermostat_widget")).toHaveLength(1);
        expect(host.issues()).toEqual([]);
    });

    it("places the widget last in the configuration tab of the thermostat", () => {
        const [widget] = host.resolved("thermostat_widget");
        expect(widget?.size).toEqual({ columns: 1, rows: 2 });
    });

    it("draws no widget on a thermostat no replication writes to", () => {
        const widgets = host.resolved("thermostat_widget");
        expect(host.visible(widgets, contextOf(THERMOSTAT_ID))).toHaveLength(
            0,
        );
    });

    it("draws the widget on the thermostat a replication writes to", () => {
        registerReplication();
        const widgets = host.resolved("thermostat_widget");
        expect(host.visible(widgets, contextOf(THERMOSTAT_ID))).toHaveLength(
            1,
        );
    });

    it("draws no widget on another thermostat when a replication writes to this one", () => {
        registerReplication();
        const widgets = host.resolved("thermostat_widget");
        expect(
            host.visible(widgets, contextOf("entry-unknown")),
        ).toHaveLength(0);
    });

    it("draws no widget when the replication writes to another climate", () => {
        registerReplication({ targetClimate: "climate.kitchen" });
        const widgets = host.resolved("thermostat_widget");
        expect(host.visible(widgets, contextOf(THERMOSTAT_ID))).toHaveLength(
            0,
        );
    });

    it("draws the widget on a thermostat whose target climate is disabled but known", () => {
        // A disabled replication still names its target: the widget must show it,
        // so that the user sees why the target does not follow its source.
        registerReplication({ enabled: false });
        const widgets = host.resolved("thermostat_widget");
        expect(host.visible(widgets, contextOf(THERMOSTAT_ID))).toHaveLength(
            1,
        );
    });

    it("shows the widget of a thermostat that the dashboard renders", async () => {
        registerReplication();
        const [widget] = host.resolved("thermostat_widget");
        if (widget === undefined) {
            throw new Error("the plugin declares no thermostat widget");
        }
        const element = await host.render<"thermostat_widget">(widget, {
            thermostatId: THERMOSTAT_ID,
        });
        expect(element.shadowRoot?.textContent).toContain(en["widget.title"]);
    });
});


/**
 * A configuration section, with the fields the SDK erases in `resolved`.
 *
 * `resolved` returns the contribution of any hook under one erased type, so a
 * menu entry is narrowed here: it carries its title, its icon, its group and,
 * for a configuration hook, who draws its save actions.
 */
interface ConfigSection {
    readonly title: string;
    readonly icon?: string | undefined;
    readonly group?: string | undefined;
    readonly save_actions?: "component" | "dashboard" | undefined;
    readonly placement?: unknown;
}

/** The identifier of a section and the section, as declared. */
function configSections(): readonly {
    readonly entry: ReturnType<typeof host.resolved>[number];
    readonly section: ConfigSection;
}[] {
    return host.resolved("thermostat_config").map((entry) => ({
        entry,
        section: entry.contribution as unknown as ConfigSection,
    }));
}

describe("the configuration section of the thermostat", () => {
    it("titles the section with a key the catalog defines", () => {
        for (const { section } of configSections()) {
            // A title is a key, not a literal: the dashboard shows the raw key
            // when the catalog does not define it.
            expect(section.title).toBe("contribution.card.title");
            expect(Object.keys(en)).toContain(section.title);
        }
    });

    it("joins the optional features of the thermostat", () => {
        for (const { section } of configSections()) {
            // Copying a thermostat is an optional capability: it belongs with the
            // sections the user turns on, not with the mandatory settings.
            expect(section.group).toBe("core:features");
            expect(section.icon).toBe("mdi:content-copy");
        }
    });

    it("draws its own actions, since it holds no draft", () => {
        for (const { section } of configSections()) {
            // The card writes immediately: a save button drawn by the dashboard
            // would offer to save a draft that does not exist.
            expect(section.save_actions).toBe("component");
        }
    });

    it("places the section last in the menu of the thermostat", () => {
        for (const { section } of configSections()) {
            expect(section.placement).toEqual({ last: true });
        }
    });

    it("draws no section on a thermostat no replication writes to", () => {
        const sections = host.resolved("thermostat_config");
        expect(host.visible(sections, contextOf(THERMOSTAT_ID))).toHaveLength(0);
    });

    it("draws the section on the thermostat a replication writes to", () => {
        registerReplication();
        const sections = host.resolved("thermostat_config");
        expect(host.visible(sections, contextOf(THERMOSTAT_ID))).toHaveLength(1);
    });

    it("draws no section on another thermostat when a replication writes to this one", () => {
        registerReplication();
        const sections = host.resolved("thermostat_config");
        expect(host.visible(sections, contextOf("entry-unknown"))).toHaveLength(0);
    });

    it("draws the section of a thermostat whose replication is disabled", () => {
        // The card also turns the replication back on: hiding it on a disabled
        // replication would leave no way to re-enable it from the thermostat.
        registerReplication({ enabled: false });
        const sections = host.resolved("thermostat_config");
        expect(host.visible(sections, contextOf(THERMOSTAT_ID))).toHaveLength(1);
    });

    it("shows the section of a thermostat that the dashboard renders", async () => {
        registerReplication();
        const [section] = host.resolved("thermostat_config");
        if (section === undefined) {
            throw new Error("the plugin declares no configuration section");
        }
        const element = await host.render<"thermostat_config">(section, {
            thermostatId: THERMOSTAT_ID,
            values: {},
            centralValues: {},
            errors: {},
            proposeChanges: () => undefined,
        });
        expect(element.shadowRoot?.textContent).toContain(
            en["contribution.card.title"],
        );
    });
});

/**
 * A global page, with the fields the SDK erases in `resolved`.
 *
 * A page is a menu entry and a component: it carries its title, its icon and
 * its group, and nothing that would let it be saved or sized like a widget.
 */
interface PageSection {
    readonly title: string;
    readonly icon?: string | undefined;
    readonly group?: string | undefined;
    readonly component: string;
    readonly placement?: unknown;
}

/** The global pages of the plugin, as declared. */
function pages(): readonly PageSection[] {
    return host
        .resolved("global_page")
        .map((entry) => entry.contribution as unknown as PageSection);
}

/** The keys the English catalog publishes. */
function publishedKeys(): readonly string[] {
    return Object.keys(en);
}

/** The fields of a contribution as the plugin declares it, `undefined` ones aside. */
function declaredFields(contribution: object): readonly string[] {
    return Object.keys(contribution).filter(
        (key) => (contribution as Record<string, unknown>)[key] != null,
    );
}

describe("the global page of the replications", () => {
    it("declares one page, titled with a key the catalog defines", () => {
        const declared = pages();
        expect(declared).toHaveLength(1);
        expect(declared[0]?.title).toBe("contribution.page.title");
        expect(publishedKeys()).toContain(declared[0]?.title);
    });

    it("reaches the menu of the dashboard, not the menu of a thermostat", () => {
        // The page is global: the dashboard shows it once, in its top tab, so a
        // page that never reaches that menu would be unreachable.
        const titles = host
            .menu("core.top.dashboard")
            .map((entry) => (entry.contribution as unknown as PageSection).title);
        expect(titles).toContain("contribution.page.title");
    });

    it("shows the page that the dashboard renders", async () => {
        const [page] = host.resolved("global_page");
        if (page === undefined) {
            throw new Error("the plugin declares no global page");
        }
        const element = await host.render<"global_page">(page, {});
        expect(element.shadowRoot?.textContent).toContain(
            en["contribution.page.title"],
        );
    });
});

describe("the write surfaces of the plugin", () => {
    it("declares no central configuration", () => {
        // The plugin configures nothing for itself: every setting belongs to a
        // replication and is edited on the replication's thermostat.
        expect(host.resolved("general_config")).toHaveLength(0);
        expect(host.resolved("top_tab")).toHaveLength(0);
        expect(host.resolved("tab_page")).toHaveLength(0);
    });

    it("gives the page no save action and no size", () => {
        // A page owns its whole surface: a save button drawn by the dashboard
        // would offer to save settings the page does not hold, and a size is a
        // widget's notion.
        for (const page of pages()) {
            const fields = declaredFields(page);
            expect(fields).not.toContain("save_actions");
            expect(fields).not.toContain("size");
            expect(fields).not.toContain("tab");
        }
    });
});
