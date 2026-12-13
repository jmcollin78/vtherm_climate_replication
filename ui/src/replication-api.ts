/**
 * The WebSocket commands the configuration card uses.
 *
 * The dashboard does not persist the options of a third-party plugin, so the
 * card talks to the integration directly. The two commands are named here and
 * nowhere else in the module, and their payloads are typed here so that a
 * change of shape in the integration breaks the build rather than the card at
 * run time. The integration reserves them to administrators; a refusal arrives
 * as an error of `callWS`, which the card turns into a message.
 *
 * Only the target is writable: the physical climate is frozen once the entry
 * exists, and no command accepts it.
 */

import type { Hass } from "@vtherm/dashboard-sdk";

/** The name of the command that reads the pair of a replication. */
export const WS_GET_TARGET = "vtherm_climate_replication/target/get";

/** The name of the command that writes a new target climate. */
export const WS_SET_TARGET = "vtherm_climate_replication/target/save";

/** The pair of one replication, as the integration holds it. */
export interface TargetPayload {
  /** The configuration entry the pair belongs to. */
  readonly entry_id: string;
  /** The climate the replication copies from. */
  readonly physical_climate: string;
  /** The climate the replication writes to. */
  readonly target_climate: string;
}

/**
 * What a write answers.
 *
 * A refused request is not an error of the command: it answers the pair that
 * still stands, with the reason of each refused field, so that the card can
 * place the message next to the field it belongs to. Nothing was written.
 */
export interface SaveTargetPayload extends TargetPayload {
  /** The refusal of each field, by field name, as a stable code. */
  readonly errors: Readonly<Record<string, string>>;
  /** Whether the pair was written. */
  readonly saved: boolean;
}

/** Read the pair of a replication. */
export async function readTarget(
  hass: Hass,
  entryId: string,
): Promise<TargetPayload> {
  return hass.callWS<TargetPayload>({
    type: WS_GET_TARGET,
    entry_id: entryId,
  });
}

/** Write a new target climate, and learn whether the pair was accepted. */
export async function saveTarget(
  hass: Hass,
  entryId: string,
  targetClimate: string,
): Promise<SaveTargetPayload> {
  return hass.callWS<SaveTargetPayload>({
    type: WS_SET_TARGET,
    entry_id: entryId,
    target_climate: targetClimate,
  });
}

/**
 * The stable code a failed command carries, or `undefined`.
 *
 * The card translates the code, and falls back to a generic text when it has no
 * key for it: an integration newer than this bundle can name a refusal this
 * module does not know.
 */
export function errorCodeOf(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) {
    return undefined;
  }
  const record = error as Record<string, unknown>;
  const code = record["code"];
  if (typeof code === "string" && code !== "") {
    return code;
  }
  const data = record["data"];
  if (typeof data === "object" && data !== null) {
    const nested = (data as Record<string, unknown>)["code"];
    if (typeof nested === "string" && nested !== "") {
      return nested;
    }
  }
  return undefined;
}
