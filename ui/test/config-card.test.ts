/**
 * The configuration card of the target thermostat tab.
 *
 * The card owns its whole cycle: there is no draft, no save button and no
 * cancel of a written value, because the dashboard does not persist the options
 * of a plugin and the gesture on the card is the write itself. The tests protect
 * the three promises that follow from it: choosing a new target only states an
 * intention until it is confirmed, a refusal of the integration leaves the
 * refused input in place with the reason next to it, and the source thermostat is
 * drawn as a value that no control can change.
 *
 * The card draws its own frame, in every state, because the dashboard gives a
 * `thermostat_config` component nothing around it.
 */

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { assertCompleteTranslations, createFakeHass, defineHaControlMocks } from "@vtherm/dashboard-sdk/testing";
import type { FakeHass, MockHaElement } from "@vtherm/dashboard-sdk/testing";

import { ReplicationConfigCard } from "../src/config-card.js";
import { WS_GET_TARGET, WS_SET_TARGET } from "../src/replication-api.js";
import { en, translations } from "../src/translations.js";

/** The tag the dashboard creates for the card. */
const TAG = "vtherm-replication-config";

/** The identifier of the configuration entry of the target thermostat. */
const THERMOSTAT_ID = "entry-target";

/** The identifier of the climate of the target thermostat. */
const TARGET = "climate.living_room";

/** The identifier of the climate a replication copies from. */
const PHYSICAL = "climate.bedroom";

/** A climate the replication could be moved to. */
const OTHER = "climate.office";

/** The entry the single replication of the fixture stands for. */
const REPLICATION_ID = "entry-replication";

/** The switch that enables the replication of the fixture. */
const SWITCH = "switch.bedroom_to_living_room";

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

/** The attributes of a climate the replication could be moved to. */
const OTHER_ATTRIBUTES = {
    friendly_name: "Office",
};

/** The pair of a replication, as the integration holds it. */
interface Pair {
    physical: string;
    target: string;
}

/**
 * A stand-in for the integration, behind `callWS`.
 *
 * The commands are answered here and nowhere else, so that a test can count the
 * writes the card sent: an intermediate gesture of the card must not reach the
 * server, which is what "no draft" and "a confirmation" mean from the side of
 * the integration.
 */
interface Server {
    /** The pair of each replication, by configuration entry. */
    readonly pairs: Map<string, Pair>;
    /** The number of reads the card sent. */
    reads: number;
    /** The number of writes the card sent. */
    writes: number;
    /** The refusal code the next write answers, or `undefined` to accept it. */
    refusal: string | undefined;
    /** The error the next read throws, or `undefined` to answer it. */
    readError: string | undefined;
    /** Whether the reads stay unanswered, so that the card never leaves its waiting state. */
    holdReads: boolean;
}

let server: Server;

beforeEach(() => {
    defineHaControlMocks();
    if (customElements.get(TAG) === undefined) {
        customElements.define(TAG, ReplicationConfigCard);
    }
    server = {
        pairs: new Map([[REPLICATION_ID, { physical: PHYSICAL, target: TARGET }]]),
        reads: 0,
        writes: 0,
        refusal: undefined,
        readError: undefined,
        holdReads: false,
    };
});

afterEach(async () => {
    document.body.replaceChildren();
    // The catalogs are a module-level singleton: a test that reads the French
    // labels must leave the English ones behind it.
    await translations.setLanguage("en");
});

/** Answer the two commands of the integration, as the server does. */
function installServer(hass: FakeHass): void {
    hass.setWebSocketHandler((message) => {
        const type = message["type"];
        const entryId = message["entry_id"];
        if (typeof entryId !== "string") {
            throw new Error(`Unexpected message: ${JSON.stringify(message)}`);
        }
        const pair = server.pairs.get(entryId);
        if (pair === undefined) {
            throw { code: "no_entry" };
        }
        const payload = () => ({
            entry_id: entryId,
            physical_climate: pair.physical,
            target_climate: pair.target,
        });
        if (type === WS_GET_TARGET) {
            server.reads += 1;
            if (server.holdReads) {
                return new Promise(() => undefined);
            }
            if (server.readError !== undefined) {
                const code = server.readError;
                server.readError = undefined;
                throw { code };
            }
            return payload();
        }
        if (type === WS_SET_TARGET) {
            const requested = message["target_climate"];
            if (typeof requested !== "string") {
                throw new Error(`Unexpected message: ${JSON.stringify(message)}`);
            }
            server.writes += 1;
            if (server.refusal !== undefined) {
                return {
                    ...payload(),
                    errors: { target_climate: server.refusal },
                    saved: false,
                };
            }
            pair.target = requested;
            // The server answers the pair it now holds, not the one it read
            // before the write: the card shows what was written.
            return { ...payload(), errors: {}, saved: true };
        }
        throw new Error(`Unexpected message: ${JSON.stringify(message)}`);
    });
}

/**
 * Register the target thermostat and one replication that writes to it.
 *
 * The replication exposes both of its entities: the sensor that republishes the
 * configuration, and the switch that enables it and that the card turns on and
 * off through the service of Home Assistant.
 */
function registerReplication(hass: FakeHass, name = "Bedroom -> Living room"): void {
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
    hass.setState(TARGET, "heat_cool", TARGET_ATTRIBUTES);

    hass.setDevice({
        id: "device-replication",
        identifiers: [["vtherm_climate_replication", REPLICATION_ID]],
        name,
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
    hass.setState(OTHER, "heat", OTHER_ATTRIBUTES);
}

/** A fake Home Assistant with the fixture, and the server behind it. */
function fakeHass(options: { readonly isAdmin?: boolean } = {}): FakeHass {
    const hass = createFakeHass(
        options.isAdmin === undefined ? {} : { isAdmin: options.isAdmin },
    );
    registerReplication(hass);
    installServer(hass);
    return hass;
}

/**
 * Draw the card in the page, and wait for its first read.
 *
 * The card reads the pair of each replication over the WebSocket of
 * `callWS`, which resolves after the first render: a second round is needed
 * before what it read is on screen.
 */
async function renderCard(
    hass: FakeHass,
    thermostatId = THERMOSTAT_ID,
): Promise<ReplicationConfigCard> {
    const card = document.createElement(TAG) as ReplicationConfigCard;
    card.hass = hass;
    card.thermostatId = thermostatId;
    document.body.append(card);
    await settle(card);
    return card;
}

/** Wait for the renders of the card, including the one its reads trigger. */
async function settle(card: ReplicationConfigCard): Promise<void> {
    await card.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await card.updateComplete;
}

/** The frame the card drew. */
function frameOf(card: ReplicationConfigCard): Element | null {
    return card.shadowRoot?.querySelector("ha-card") ?? null;
}

/**
 * The frame every state of the card shares.
 *
 * The dashboard adds no frame around a plugin's contribution, so the card is
 * the only one drawing it: the content sits inside the `ha-card` and that card
 * takes its background, its border, its rounded corners and its width from the
 * tokens the dashboard gives its own cards. Every state asserts this same
 * frame, so that a tab never changes shape while a read is answered or fails.
 */
function expectCommonFrame(card: ReplicationConfigCard): void {
    expect(frameOf(card)).not.toBeNull();
    // The content is inside the frame, not merely next to it.
    expect(card.shadowRoot?.querySelector("ha-card .card-content")).not.toBeNull();
    const styles = styleTextOf(card);
    // The surface comes from the dashboard, so a theme reaches the card.
    expect(styles).toContain("var(--ha-card-background");
    expect(styles).toContain("var(--ha-card-border-radius");
    expect(styles).toContain("var(--ha-card-border-color");
    // The width of a native section, and its actions on the right.
    expect(styles).toContain("max-width: 1240px");
    expect(styles).toContain("justify-content: flex-end");
}

/** The text of the card, with the runs of blanks collapsed. */
function textOf(card: ReplicationConfigCard): string {
    return (card.shadowRoot?.textContent ?? "").replace(/\s+/g, " ");
}

/** The selector of the target, which the card draws under its label. */
function selectorOf(card: ReplicationConfigCard): MockHaElement {
    const selector = Array.from(
        card.shadowRoot?.querySelectorAll("ha-selector") ?? [],
    ).find((element) => (element as MockHaElement).label === en["card.target"]);
    if (selector === undefined) {
        throw new Error(`No selector labelled '${en["card.target"]}'`);
    }
    return selector as unknown as MockHaElement;
}

/** The switch that enables the replication. */
function enabledSwitchOf(card: ReplicationConfigCard): MockHaElement {
    const element = card.shadowRoot?.querySelector("ha-switch");
    if (element === null || element === undefined) {
        throw new Error("No switch");
    }
    return element as unknown as MockHaElement;
}

/** The button whose label is exactly this text. */
function buttonOf(card: ReplicationConfigCard, text: string): HTMLButtonElement {
    const button = Array.from(
        card.shadowRoot?.querySelectorAll("button") ?? [],
    ).find((element) => element.textContent?.trim() === text);
    if (button === undefined) {
        throw new Error(`No button '${text}'`);
    }
    return button as HTMLButtonElement;
}

/** Whether a button with this label was drawn. */
function hasButton(card: ReplicationConfigCard, text: string): boolean {
    return Array.from(card.shadowRoot?.querySelectorAll("button") ?? []).some(
        (element) => element.textContent?.trim() === text,
    );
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

describe("the frame of the card", () => {
    it("draws its own card, since the dashboard wraps a configuration component in nothing", async () => {
        const card = await renderCard(fakeHass());
        expectCommonFrame(card);
        expect(textOf(card)).toContain(en["contribution.card.title"]);
    });

    it("draws the card while it reads, so that the tab does not change shape", async () => {
        const hass = fakeHass();
        // The reads stay unanswered, so the card is genuinely caught in its
        // waiting state rather than racing a server that answers at once.
        server.holdReads = true;
        const card = document.createElement(TAG) as ReplicationConfigCard;
        card.hass = hass;
        card.thermostatId = THERMOSTAT_ID;
        document.body.append(card);
        await settle(card);
        expect(textOf(card)).toContain(en["card.loading"]);
        expectCommonFrame(card);
    });

    it("draws the same card when no replication writes to the thermostat", async () => {
        const hass = createFakeHass();
        installServer(hass);
        const card = await renderCard(hass);
        expect(textOf(card)).toContain(en["card.empty"]);
        expectCommonFrame(card);
    });

    it("draws the same card when the read fails, with a way to retry", async () => {
        const hass = fakeHass();
        server.readError = "no_entry";
        const card = await renderCard(hass);
        expect(textOf(card)).toContain(en["error.no_entry"]);
        expect(hasButton(card, en["card.retry"])).toBe(true);
        expectCommonFrame(card);
    });

    it("draws the same card once the pair is shown", async () => {
        const card = await renderCard(fakeHass());
        expect(selectorOf(card).value).toBe(TARGET);
        expectCommonFrame(card);
    });

    it("aligns its confirmation buttons on the right of the card", async () => {
        const card = await renderCard(fakeHass());
        selectorOf(card).change(OTHER);
        await settle(card);
        expect(styleTextOf(card)).toContain(".card-actions");
        expect(styleTextOf(card)).toContain("justify-content: flex-end");
    });
});

describe("what the card reads", () => {
    it("shows the pair the integration holds", async () => {
        const card = await renderCard(fakeHass());
        expect(selectorOf(card).value).toBe(TARGET);
        expect(textOf(card)).toContain(PHYSICAL);
    });

    it("draws the source thermostat as a value that no control can change", async () => {
        const card = await renderCard(fakeHass());
        const frozen = card.shadowRoot?.querySelector(".value");
        expect(frozen?.textContent?.trim()).toBe(PHYSICAL);
        expect(textOf(card)).toContain(en["card.physicalFrozen"]);
        // One control only: the target. A second selector would be a field.
        expect(card.shadowRoot?.querySelectorAll("ha-selector").length).toBe(1);
    });

    it("offers the climates of Home Assistant only", async () => {
        const card = await renderCard(fakeHass());
        expect(selectorOf(card).selector).toEqual({
            entity: { filter: [{ domain: ["climate"] }] },
        });
    });

    it("says so when no replication writes to the thermostat", async () => {
        const hass = createFakeHass();
        installServer(hass);
        const card = await renderCard(hass);
        expect(textOf(card)).toContain(en["card.empty"]);
    });

    it("reads once even though the state of Home Assistant changes often", async () => {
        const hass = fakeHass();
        const card = await renderCard(hass);
        card.hass = { ...hass };
        await settle(card);
        card.hass = { ...hass };
        await settle(card);
        expect(server.reads).toBe(1);
    });
});

describe("choosing a new target", () => {
    it("writes nothing while the choice is only stated", async () => {
        const card = await renderCard(fakeHass());
        selectorOf(card).change(OTHER);
        await settle(card);
        expect(server.writes).toBe(0);
    });

    it("asks for a confirmation, naming the climate the user picked", async () => {
        const card = await renderCard(fakeHass());
        selectorOf(card).change(OTHER);
        await settle(card);
        expect(textOf(card)).toContain(
            en["card.confirm"].replace("{target}", OTHER_ATTRIBUTES.friendly_name),
        );
        expect(hasButton(card, en["card.cancel"])).toBe(true);
        expect(hasButton(card, en["card.confirmAction"])).toBe(true);
    });

    it("writes the new target once it is confirmed", async () => {
        const card = await renderCard(fakeHass());
        selectorOf(card).change(OTHER);
        await settle(card);
        buttonOf(card, en["card.confirmAction"]).click();
        await settle(card);
        expect(server.writes).toBe(1);
        expect(server.pairs.get(REPLICATION_ID)?.target).toBe(OTHER);
        expect(textOf(card)).toContain(en["card.targetSaved"]);
        expect(selectorOf(card).value).toBe(OTHER);
    });

    it("leaves the replication untouched when the confirmation is cancelled", async () => {
        const card = await renderCard(fakeHass());
        selectorOf(card).change(OTHER);
        await settle(card);
        buttonOf(card, en["card.cancel"]).click();
        await settle(card);
        expect(server.writes).toBe(0);
        expect(server.pairs.get(REPLICATION_ID)?.target).toBe(TARGET);
        expect(selectorOf(card).value).toBe(TARGET);
        expect(hasButton(card, en["card.confirmAction"])).toBe(false);
    });

    it("asks for no confirmation when the choice is the target already in place", async () => {
        const card = await renderCard(fakeHass());
        selectorOf(card).change(TARGET);
        await settle(card);
        expect(server.writes).toBe(0);
        expect(hasButton(card, en["card.confirmAction"])).toBe(false);
    });
});

describe("a refusal of the integration", () => {
    it("keeps the refused input in place, with the reason next to it", async () => {
        const hass = fakeHass();
        server.refusal = "same_climate";
        const card = await renderCard(hass);
        selectorOf(card).change(OTHER);
        await settle(card);
        buttonOf(card, en["card.confirmAction"]).click();
        await settle(card);
        expect(textOf(card)).toContain(en["error.same_climate"]);
        // The input is the one the user picked, so that they can correct it
        // instead of picking it again from an empty field.
        expect(selectorOf(card).value).toBe(OTHER);
        expect(selectorOf(card).disabled).toBe(false);
    });

    it("writes nothing, and leaves the pair of the integration as it was", async () => {
        const hass = fakeHass();
        server.refusal = "target_in_use";
        const card = await renderCard(hass);
        selectorOf(card).change(OTHER);
        await settle(card);
        buttonOf(card, en["card.confirmAction"]).click();
        await settle(card);
        expect(server.pairs.get(REPLICATION_ID)?.target).toBe(TARGET);
        expect(selectorOf(card).value).toBe(OTHER);
        expect(textOf(card)).toContain(en["error.target_in_use"]);
    });

    it("forgets the reason once another target is picked", async () => {
        const hass = fakeHass();
        server.refusal = "same_climate";
        const card = await renderCard(hass);
        selectorOf(card).change(OTHER);
        await settle(card);
        buttonOf(card, en["card.confirmAction"]).click();
        await settle(card);
        server.refusal = undefined;
        selectorOf(card).change(TARGET);
        await settle(card);
        expect(textOf(card)).not.toContain(en["error.same_climate"]);
    });

    it("shows a sentence for a refusal this bundle does not know", async () => {
        const hass = fakeHass();
        server.refusal = "a_code_from_a_newer_integration";
        const card = await renderCard(hass);
        selectorOf(card).change(OTHER);
        await settle(card);
        buttonOf(card, en["card.confirmAction"]).click();
        await settle(card);
        expect(textOf(card)).toContain(en["error.unknown"]);
    });
});

describe("reading the pair", () => {
    it("names the failure and offers to try again", async () => {
        const hass = fakeHass();
        server.readError = "no_entry";
        const card = await renderCard(hass);
        expect(textOf(card)).toContain(en["error.no_entry"]);
        expect(hasButton(card, en["card.retry"])).toBe(true);
    });

    it("reads the pair again when the user retries", async () => {
        const hass = fakeHass();
        server.readError = "no_entry";
        const card = await renderCard(hass);
        buttonOf(card, en["card.retry"]).click();
        await settle(card);
        expect(textOf(card)).not.toContain(en["error.no_entry"]);
        expect(selectorOf(card).value).toBe(TARGET);
    });
});

describe("enabling the replication", () => {
    it("turns the switch of the integration on, which resynchronises the target", async () => {
        const hass = fakeHass();
        const card = await renderCard(hass);
        enabledSwitchOf(card).change(false);
        await settle(card);
        expect(hass.serviceCalls.at(-1)).toEqual({
            domain: "switch",
            service: "turn_off",
            data: { entity_id: SWITCH },
        });
        expect(textOf(card)).toContain(en["card.disabledDone"]);
    });

    it("turns the switch of the integration on again", async () => {
        const hass = fakeHass();
        hass.setState(SWITCH, "off");
        const card = await renderCard(hass);
        enabledSwitchOf(card).change(true);
        await settle(card);
        expect(hass.serviceCalls.at(-1)).toEqual({
            domain: "switch",
            service: "turn_on",
            data: { entity_id: SWITCH },
        });
        expect(textOf(card)).toContain(en["card.enabledDone"]);
    });

    it("shows the state the switch publishes, not the one the card asked for", async () => {
        const hass = fakeHass();
        hass.setState(SWITCH, "off");
        const card = await renderCard(hass);
        expect(enabledSwitchOf(card).checked).toBe(false);
        expect(textOf(card)).toContain(en["widget.off"]);
    });
});

describe("an account that may not write", () => {
    it("is told so instead of being given a control that would fail", async () => {
        const card = await renderCard(fakeHass({ isAdmin: false }));
        expect(textOf(card)).toContain(en["card.readOnly"]);
        expect(selectorOf(card).disabled).toBe(true);
        expect(enabledSwitchOf(card).disabled).toBe(true);
    });

    it("cannot confirm a target", async () => {
        const hass = fakeHass({ isAdmin: false });
        const card = await renderCard(hass);
        selectorOf(card).change(OTHER);
        await settle(card);
        expect(buttonOf(card, en["card.confirmAction"]).disabled).toBe(true);
        buttonOf(card, en["card.confirmAction"]).click();
        await settle(card);
        expect(server.writes).toBe(0);
    });
});

/** The catalog of a language the plugin ships, as the runtime holds it. */
function catalogOf(language: string): Record<string, unknown> {
    return (translations.catalogs[language] ?? {}) as Record<string, unknown>;
}

/** Tell whether a catalog value is blank, in any of the shapes the SDK allows. */
function isBlank(value: unknown): boolean {
    if (typeof value === "string") return value.trim().length === 0;
    if (typeof value === "object" && value !== null) {
        const forms = Object.values(value as Record<string, unknown>);
        return forms.length === 0 || forms.some((text) => isBlank(text));
    }
    return true;
}

/** The `{name}` tokens of a sentence, in the order the SDK substitutes them. */
function placeholdersOf(sentence: string): string[] {
    return [...sentence.matchAll(/\{(\w+)\}/g)].map((match) => match[1] ?? "").sort();
}

describe("the catalogs", () => {
    it("translate every label the card asks for", async () => {
        await assertCompleteTranslations(translations, ["fr"]);
    });

    it("leave no label blank", () => {
        for (const [language, catalog] of [
            ["en", en as Record<string, unknown>],
            ["fr", catalogOf("fr")],
        ] as const) {
            for (const [key, value] of Object.entries(catalog)) {
                expect(isBlank(value), `${language}: ${key}`).toBe(false);
            }
        }
    });

    it("keep every placeholder of the English sentence in the French one", () => {
        const french = catalogOf("fr");
        for (const [key, value] of Object.entries(en as Record<string, unknown>)) {
            if (typeof value !== "string") continue;
            const expected = placeholdersOf(value);
            if (expected.length === 0) continue;
            const translated = french[key];
            expect(typeof translated, `fr: ${key}`).toBe("string");
            // A dropped {name} would print the sentence with a hole in it.
            expect(placeholdersOf(translated as string), `fr: ${key}`).toEqual(expected);
        }
    });

    it("name every mode a thermostat can publish", () => {
        const modes = ["off", "heat", "cool", "heat_cool", "auto", "dry", "fan_only"];
        const french = catalogOf("fr");
        for (const mode of modes) {
            expect(Object.hasOwn(en, `mode.${mode}`), `mode.${mode}`).toBe(true);
            expect(Object.hasOwn(french, `mode.${mode}`), `fr: mode.${mode}`).toBe(true);
        }
    });

    it("name every preset VTherm can publish", () => {
        const presets = ["none", "frost", "eco", "comfort", "boost", "safety", "power", "activity", "ac", "away"];
        const french = catalogOf("fr");
        for (const preset of presets) {
            expect(Object.hasOwn(en, `preset.${preset}`), `preset.${preset}`).toBe(true);
            expect(Object.hasOwn(french, `preset.${preset}`), `fr: preset.${preset}`).toBe(true);
        }
    });

    it("name every refusal a surface can receive", () => {
        const codes = ["same_climate", "target_in_use", "no_entry", "unknown_entity", "unknown"];
        const french = catalogOf("fr");
        for (const code of codes) {
            expect(Object.hasOwn(en, `error.${code}`), `error.${code}`).toBe(true);
            expect(Object.hasOwn(french, `error.${code}`), `fr: error.${code}`).toBe(true);
        }
    });
});
