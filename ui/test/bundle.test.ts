/**
 * The compiled module, as it is shipped and served.
 *
 * Every other test file imports the sources. This one imports the artifact that
 * actually lands in the distribution archive and that the dashboard downloads,
 * so a build that stops emitting a custom element or a registration fails here
 * instead of on the user's instance.
 */

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createFakeHost } from "@vtherm/dashboard-sdk/testing";
import type { FakeHost } from "@vtherm/dashboard-sdk/testing";
import type { HookName, PlacedEntry } from "@vtherm/dashboard-sdk";

/** The identifier of the plugin, as the integration declares it to the dashboard. */
const PLUGIN_ID = "vtherm_climate_replication";

/** The custom element tags the dashboard renders, one per contribution. */
const TAGS = [
    "vtherm-replication-widget",
    "vtherm-replication-config",
    "vtherm-replication-overview",
];

/** The hook each contribution registers on, with the identifier it declares there. */
const CONTRIBUTIONS: readonly { readonly hook: HookName; readonly id: string }[] = [
    { hook: "global_widget", id: `${PLUGIN_ID}.widget.overview` },
    { hook: "thermostat_widget", id: `${PLUGIN_ID}.widget.replications` },
    { hook: "thermostat_config", id: `${PLUGIN_ID}.config.replications` },
];

/**
 * Load the compiled module from the integration directory.
 *
 * The specifier is literal because the bundler resolves it when the test file is
 * collected: `../../` leaves `ui/test/` for the repository root. This is also why
 * nothing wraps the bundle: it is a single module with no import of its own, so
 * it needs no module graph the test would have to set up.
 */
async function loadBundle(): Promise<void> {
    await import("../../custom_components/vtherm_climate_replication/www/vtherm-climate-replication.js");
}

let host: FakeHost;

// The module registers into whatever dashboard is installed when it runs, and the
// loader then caches it: load it once for the whole file, as a page loads it once,
// and keep that one dashboard for every assertion.
beforeAll(async () => {
    host = createFakeHost({ knownPlugins: [PLUGIN_ID] });
    host.install();
    await loadBundle();
});

afterAll(() => {
    host.uninstall();
});

/** The single entry the compiled module placed on `hook`. */
function only(hook: HookName): PlacedEntry {
    const placed = host.resolved(hook);
    expect(placed, hook).toHaveLength(1);
    return placed[0] as PlacedEntry;
}

describe("the compiled module", () => {
    it("runs on load and registers each contribution under this plugin's identifier", () => {
        for (const { hook, id } of CONTRIBUTIONS) {
            const entry = only(hook);
            expect(entry.pluginId, hook).toBe(PLUGIN_ID);
            expect(entry.id, hook).toBe(id);
        }
    });

    it("defines every custom element the dashboard renders", () => {
        for (const tag of TAGS) {
            expect(customElements.get(tag), tag).toBeTypeOf("function");
        }
    });

    it("declares the identifier each contribution registers under", () => {
        // A renamed contribution in the sources changes the bundle; this keeps the
        // identifiers the dashboard addresses stable, and the ones Python documents.
        for (const { hook, id } of CONTRIBUTIONS) {
            expect(only(hook).contribution, hook).toMatchObject({ id });
        }
    });
});
