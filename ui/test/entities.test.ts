/**
 * The pure discovery of the replications.
 *
 * The module reads the two registries and the states, and never calls the
 * server, so every case below is a plain object: no component, no rendering.
 * The rule the tests protect is that nothing is invented: an absent attribute,
 * a `false` switch and a zero setpoint are three different things.
 */

import { describe, expect, it } from "vitest";

import type { Hass, HassDeviceRegistryEntry, HassEntityRegistryEntry } from "@vtherm/dashboard-sdk";

import {
    PHYSICAL_CLIMATE_ATTRIBUTE,
    REPLICATION_DOMAIN,
    REPLICATION_KEY,
    TARGET_CLIMATE_ATTRIBUTE,
    booleanOf,
    climateOf,
    climateReading,
    isNumeric,
    isReplicationTarget,
    listReplications,
    numberOf,
    replicationsOf,
    stateOf,
    textOf,
} from "../src/entities.js";

/** The device of the target Versatile Thermostat. */
const THERMOSTAT_DEVICE: HassDeviceRegistryEntry = {
    id: "device-target",
    identifiers: [["versatile_thermostat", "entry-target"]],
    name: "Living room",
};

/** The climate of that thermostat. */
const TARGET_CLIMATE: HassEntityRegistryEntry = {
    entity_id: "climate.living_room",
    platform: "versatile_thermostat",
    device_id: "device-target",
    translation_key: "thermostat",
};

/** The device of one replication. */
const REPLICATION_DEVICE: HassDeviceRegistryEntry = {
    id: "device-replication",
    identifiers: [[REPLICATION_DOMAIN, "entry-replication"]],
    name: "Bedroom -> Living room",
};

/** The sensor that republishes the configuration of that replication. */
const REPLICATION_SENSOR: HassEntityRegistryEntry = {
    entity_id: "sensor.bedroom_to_living_room",
    platform: REPLICATION_DOMAIN,
    device_id: "device-replication",
    translation_key: REPLICATION_KEY,
};

/** A `hass` holding only what the module reads. */
function hassWith(parts: Partial<Hass>): Hass {
    return { language: "en", states: {}, ...parts } as unknown as Hass;
}

/** A `hass` holding one target thermostat and one replication. */
function hassWithReplication(
    attributes: Readonly<Record<string, unknown>> = {},
    state = "on",
): Hass {
    return hassWith({
        devices: {
            [THERMOSTAT_DEVICE.id]: THERMOSTAT_DEVICE,
            [REPLICATION_DEVICE.id]: REPLICATION_DEVICE,
        },
        entities: {
            [TARGET_CLIMATE.entity_id]: TARGET_CLIMATE,
            [REPLICATION_SENSOR.entity_id]: REPLICATION_SENSOR,
        },
        states: {
            [TARGET_CLIMATE.entity_id]: {
                state: "heat",
                attributes: { temperature: 19, current_temperature: 18.4, preset: "eco" },
            },
            [REPLICATION_SENSOR.entity_id]: {
                state,
                attributes: {
                    physical_climate: "climate.bedroom",
                    target_climate: "climate.living_room",
                    ...attributes,
                },
            },
        },
    });
}

describe("listReplications", () => {
    it("answers nothing when the panel gives no registry to enumerate", () => {
        // An absent registry must be told apart from an empty one: the first
        // means "the enumeration is incomplete", the second "nothing configured".
        expect(listReplications(hassWith({}))).toBeUndefined();
        expect(
            listReplications(hassWith({ devices: { [REPLICATION_DEVICE.id]: REPLICATION_DEVICE } })),
        ).toBeUndefined();
    });

    it("answers an empty list when the registries are there and hold no replication", () => {
        expect(listReplications(hassWith({ devices: {}, entities: {} }))).toEqual([]);
    });

    it("names a replication after the title of its entry", () => {
        const [replication] = listReplications(hassWithReplication()) ?? [];
        expect(replication?.entryId).toBe("entry-replication");
        expect(replication?.name).toBe("Bedroom -> Living room");
        expect(replication?.sensor).toBe(REPLICATION_SENSOR.entity_id);
    });

    it("reads the two climates off the attributes of the sensor", () => {
        const [replication] = listReplications(hassWithReplication()) ?? [];
        expect(replication?.physicalClimate).toBe("climate.bedroom");
        expect(replication?.targetClimate).toBe("climate.living_room");
    });

    it("keeps an attribute the sensor does not publish absent", () => {
        const [replication] =
            listReplications(hassWithReplication({ target_climate: undefined })) ?? [];
        expect(replication?.physicalClimate).toBe("climate.bedroom");
        expect(replication?.targetClimate).toBeUndefined();
    });

    it("tells a disabled replication from an enabled one and from an unreadable one", () => {
        const enabled = listReplications(hassWithReplication({}, "on"))?.[0];
        const disabled = listReplications(hassWithReplication({}, "off"))?.[0];
        const unreadable = listReplications(hassWithReplication({}, "unavailable"))?.[0];
        expect(enabled?.enabled).toBe(true);
        expect(disabled?.enabled).toBe(false);
        expect(unreadable?.enabled).toBeUndefined();
    });

    it("falls back on the friendly name of the sensor when the device has no name", () => {
        const hass = hassWithReplication();
        const device = { ...REPLICATION_DEVICE, name: undefined };
        const withUnnamedDevice = {
            ...hass,
            devices: { ...hass.devices, [device.id]: device },
            states: {
                ...hass.states,
                [REPLICATION_SENSOR.entity_id]: {
                    state: "on",
                    attributes: { friendly_name: "Chambre -> Salon" },
                },
            },
        } as unknown as Hass;
        expect(listReplications(withUnnamedDevice)?.[0]?.name).toBe("Chambre -> Salon");
    });

    it("falls back on the identifier of the entry when nothing names the replication", () => {
        const hass = hassWithReplication();
        const device = { ...REPLICATION_DEVICE, name: undefined };
        const withUnnamedDevice = {
            ...hass,
            devices: { ...hass.devices, [device.id]: device },
        } as unknown as Hass;
        expect(listReplications(withUnnamedDevice)?.[0]?.name).toBe("entry-replication");
    });

    it("ignores a device of another integration", () => {
        const hass = hassWithReplication();
        const other: HassDeviceRegistryEntry = {
            id: "device-other",
            identifiers: [["versatile_thermostat", "entry-other"]],
            name: "Kitchen",
        };
        const withOther = {
            ...hass,
            devices: { ...hass.devices, [other.id]: other },
        } as unknown as Hass;
        expect(listReplications(withOther)).toHaveLength(1);
    });

    it("sorts the replications by displayed name", () => {
        const hass = hassWithReplication();
        const second: HassDeviceRegistryEntry = {
            id: "device-alphabetic",
            identifiers: [[REPLICATION_DOMAIN, "entry-alphabetic"]],
            name: "Attic -> Living room",
        };
        const sensor: HassEntityRegistryEntry = {
            entity_id: "sensor.attic_to_living_room",
            platform: REPLICATION_DOMAIN,
            device_id: second.id,
            translation_key: REPLICATION_KEY,
        };
        const sorted = listReplications({
            ...hass,
            devices: { ...hass.devices, [second.id]: second },
            entities: { ...hass.entities, [sensor.entity_id]: sensor },
        } as unknown as Hass);
        expect(sorted?.map((replication) => replication.name)).toEqual([
            "Attic -> Living room",
            "Bedroom -> Living room",
        ]);
    });
});

describe("replicationsOf", () => {
    it("keeps the replications that write to the climate of the thermostat", () => {
        const found = replicationsOf(hassWithReplication(), "entry-target");
        expect(found).toHaveLength(1);
        expect(found[0]?.entryId).toBe("entry-replication");
    });

    it("keeps none when the replication writes to another climate", () => {
        expect(
            replicationsOf(hassWithReplication({ target_climate: "climate.kitchen" }), "entry-target"),
        ).toEqual([]);
    });

    it("keeps none for a thermostat the registries do not know", () => {
        expect(replicationsOf(hassWithReplication(), "entry-unknown")).toEqual([]);
        expect(replicationsOf(hassWithReplication(), "")).toEqual([]);
    });

    it("keeps none when the enumeration is incomplete", () => {
        expect(replicationsOf(hassWith({}), "entry-target")).toEqual([]);
    });
});

describe("isReplicationTarget", () => {
    it("recognises the thermostat a replication writes to", () => {
        expect(isReplicationTarget(hassWithReplication(), "entry-target")).toBe(true);
    });

    it("recognises no other thermostat", () => {
        expect(isReplicationTarget(hassWithReplication(), "entry-unknown")).toBe(false);
    });

    it("recognises nothing when the panel gives no registry", () => {
        expect(isReplicationTarget(hassWith({}), "entry-target")).toBe(false);
    });
});

describe("climateOf", () => {
    it("answers the climate of a Versatile Thermostat", () => {
        expect(climateOf(hassWithReplication(), "entry-target")).toBe("climate.living_room");
    });

    it("answers nothing for an entry no device carries", () => {
        expect(climateOf(hassWithReplication(), "entry-unknown")).toBeUndefined();
    });
});

describe("climateReading", () => {
    it("reads the mode, the preset, the setpoint and the temperature as published", () => {
        const reading = climateReading(hassWithReplication(), "climate.living_room");
        expect(reading.available).toBe(true);
        expect(reading.mode).toBe("heat");
        expect(reading.preset).toBe("eco");
        expect(reading.setpoint).toBe(19);
        expect(reading.temperature).toBe(18.4);
    });

    it("keeps a setpoint of zero a zero rather than an absence", () => {
        const hass = hassWithReplication();
        const withZero = {
            ...hass,
            states: {
                ...hass.states,
                "climate.living_room": { state: "off", attributes: { temperature: 0 } },
            },
        } as unknown as Hass;
        expect(climateReading(withZero, "climate.living_room").setpoint).toBe(0);
    });

    it("keeps an absent setpoint absent", () => {
        const hass = hassWithReplication();
        const withoutSetpoint = {
            ...hass,
            states: {
                ...hass.states,
                "climate.living_room": { state: "heat", attributes: {} },
            },
        } as unknown as Hass;
        expect(climateReading(withoutSetpoint, "climate.living_room").setpoint).toBeUndefined();
    });

    it("ignores the attributes of a climate that is unavailable", () => {
        const hass = hassWithReplication();
        const unavailable = {
            ...hass,
            states: {
                ...hass.states,
                // Home Assistant keeps the last attributes of an entity that left.
                "climate.living_room": { state: "unavailable", attributes: { temperature: 19 } },
            },
        } as unknown as Hass;
        const reading = climateReading(unavailable, "climate.living_room");
        expect(reading.available).toBe(false);
        expect(reading.setpoint).toBeUndefined();
        expect(reading.mode).toBeUndefined();
    });

    it("reads a climate that is unknown as unavailable", () => {
        const hass = hassWithReplication();
        const unknown = {
            ...hass,
            states: {
                ...hass.states,
                "climate.living_room": { state: "unknown", attributes: {} },
            },
        } as unknown as Hass;
        expect(climateReading(unknown, "climate.living_room").available).toBe(false);
    });

    it("reads a climate that published nothing at all as unavailable", () => {
        const reading = climateReading(hassWithReplication(), "climate.nowhere");
        expect(reading.available).toBe(false);
        expect(reading.entityId).toBe("climate.nowhere");
    });

    it("reads an absent identifier as unavailable, with no name", () => {
        const reading = climateReading(hassWithReplication(), undefined);
        expect(reading.available).toBe(false);
        expect(reading.entityId).toBe("");
    });

    it("takes the unit from the entity, then from the unit system", () => {
        const hass = hassWithReplication();
        const withUnit = {
            ...hass,
            states: {
                ...hass.states,
                "climate.living_room": {
                    state: "heat",
                    attributes: { temperature: 19, temperature_unit: "°C" },
                },
            },
        } as unknown as Hass;
        expect(climateReading(withUnit, "climate.living_room").unit).toBe("°C");

        const systemUnit = {
            ...hassWithReplication(),
            config: { unit_system: { temperature: "°F" } },
        } as unknown as Hass;
        expect(climateReading(systemUnit, "climate.living_room").unit).toBe("°F");
    });
});

describe("stateOf", () => {
    it("answers the state Home Assistant holds, and nothing for a stranger", () => {
        const hass = hassWithReplication();
        expect(stateOf(hass, "climate.living_room")?.state).toBe("heat");
        expect(stateOf(hass, "climate.nowhere")).toBeUndefined();
    });
});

describe("the readers of an attribute", () => {
    it("tells a readable number from an absent or non-numeric one", () => {
        expect(numberOf({ value: 1.5 }, "value")).toBe(1.5);
        expect(numberOf({ value: "1.5" }, "value")).toBe(1.5);
        expect(numberOf({ value: 0 }, "value")).toBe(0);
        expect(numberOf({ value: "unavailable" }, "value")).toBeUndefined();
        expect(numberOf({ value: "" }, "value")).toBeUndefined();
        expect(numberOf({}, "value")).toBeUndefined();
        expect(numberOf(undefined, "value")).toBeUndefined();
    });

    it("tells a readable boolean from a missing one", () => {
        expect(booleanOf({ value: false }, "value")).toBe(false);
        expect(booleanOf({ value: true }, "value")).toBe(true);
        expect(booleanOf({ value: "off" }, "value")).toBeUndefined();
        expect(booleanOf(undefined, "value")).toBeUndefined();
    });

    it("tells a readable text from an empty one", () => {
        expect(textOf({ value: "climate.living_room" }, "value")).toBe("climate.living_room");
        expect(textOf({ value: "" }, "value")).toBeUndefined();
        expect(textOf({ value: 3 }, "value")).toBeUndefined();
        expect(textOf(undefined, "value")).toBeUndefined();
    });

    it("recognises the text of a number", () => {
        expect(isNumeric("1.5")).toBe(true);
        expect(isNumeric("0")).toBe(true);
        expect(isNumeric(" 2 ")).toBe(true);
        expect(isNumeric("unavailable")).toBe(false);
        expect(isNumeric("")).toBe(false);
        expect(isNumeric(undefined)).toBe(false);
    });
});

describe("the attribute names the plugin reads", () => {
    it("are the ones the integration publishes", () => {
        expect(PHYSICAL_CLIMATE_ATTRIBUTE).toBe("physical_climate");
        expect(TARGET_CLIMATE_ATTRIBUTE).toBe("target_climate");
        expect(REPLICATION_KEY).toBe("replication");
        expect(REPLICATION_DOMAIN).toBe("vtherm_climate_replication");
    });
});
