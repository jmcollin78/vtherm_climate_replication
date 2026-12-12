/**
 * The labels of the plugin, in English and in French.
 *
 * English is the reference catalog: every other language must provide every one
 * of its keys, which the type of `fr` below enforces at compile time. A label
 * the dashboard has no key for is not drawn as a fallback English sentence: the
 * element asks for the key and gets the catalog entry, so a missing translation
 * is a build failure and never a half-translated screen.
 */

import { defineTranslations } from "@vtherm/dashboard-sdk";
import type { CompleteCatalog } from "@vtherm/dashboard-sdk";

export const en = {
  // -- The dash shown in place of a value that is not available ---
  "common.missing": "—",

  // -- The widget of the target thermostat tab ---
  "widget.title": "Replications",
  "widget.source": "Source thermostat",
  "widget.target": "Target thermostat",
  "widget.physicalMode": "Source mode",
  "widget.physicalPreset": "Source preset",
  "widget.targetMode": "Target mode",
  "widget.targetPreset": "Target preset",
  "widget.setpoint": "Setpoint",
  "widget.temperature": "Current temperature",
  "widget.enabled": "Replication",
  "widget.on": "Enabled",
  "widget.off": "Disabled",
  // -- Explanations drawn in the same frame as the content they replace ---
  "widget.unavailable": "The thermostat entities are not available yet.",

  // -- The modes a climate publishes ---
  "mode.off": "Off",
  "mode.heat": "Heat",
  "mode.cool": "Cool",
  "mode.heat_cool": "Heat and cool",
  "mode.auto": "Auto",
  "mode.dry": "Dry",
  "mode.fan_only": "Fan only",

  // -- The presets of a Versatile Thermostat, and their modifiers ---
  "preset.none": "None",
  "preset.frost": "Frost protect",
  "preset.eco": "Eco",
  "preset.comfort": "Comfort",
  "preset.boost": "Boost",
  "preset.safety": "Safety",
  "preset.power": "Power",
  "preset.activity": "Activity",
  "preset.ac": " (AC)",
  "preset.away": " (away)",
} as const;

const fr = {
  "common.missing": "—",

  "widget.title": "Réplications",
  "widget.source": "Thermostat physique",
  "widget.target": "Thermostat cible",
  "widget.physicalMode": "Mode physique",
  "widget.physicalPreset": "Préréglage physique",
  "widget.targetMode": "Mode cible",
  "widget.targetPreset": "Préréglage cible",
  "widget.setpoint": "Consigne",
  "widget.temperature": "Température courante",
  "widget.enabled": "Réplication",
  "widget.on": "Activée",
  "widget.off": "Désactivée",
  "widget.unavailable": "Les entités du thermostat ne sont pas encore disponibles.",

  "mode.off": "Arrêté",
  "mode.heat": "Chauffage",
  "mode.cool": "Climatisation",
  "mode.heat_cool": "Chauffage et climatisation",
  "mode.auto": "Auto",
  "mode.dry": "Déshumidification",
  "mode.fan_only": "Ventilation seule",

  "preset.none": "Aucun",
  "preset.frost": "Hors-gel",
  "preset.eco": "Eco",
  "preset.comfort": "Confort",
  "preset.boost": "Renforcé",
  "preset.safety": "Sécurité",
  "preset.power": "Délestage",
  "preset.activity": "Activité",
  "preset.ac": " (clim)",
  "preset.away": " (absence)",
} satisfies CompleteCatalog<typeof en>;

export const translations = defineTranslations(en, { fr });

export const t = translations.t;

/** Every label the plugin can ask for. */
export type MessageKey = keyof typeof en;

/** Tell a catalog key from a raw value published by an entity. */
export function isMessageKey(key: string): key is MessageKey {
  return Object.hasOwn(en, key);
}

/**
 * Translate a key, or return nothing when the plugin has no label for it.
 *
 * Used where the value comes from the server, such as a mode or a preset: a raw
 * code the plugin does not know is better drawn as it is than replaced by a
 * dash, which would announce a missing value where there is one.
 */
export function tryTranslate(key: string): string | undefined {
  return isMessageKey(key) ? t(key) : undefined;
}
