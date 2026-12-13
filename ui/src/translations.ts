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

  // -- The configuration card of the target thermostat tab ---
  "contribution.card.title": "Climate replication",

  // -- The global widget of the Dashboard > Overview page ---
  "overview.title": "Replications",
  "overview.empty": "No replication is configured yet.",
  "overview.unavailable":
    "The replications are not readable yet: the devices of Home Assistant are not available.",
  "card.loading": "Reading the replication…",
  "card.empty": "No replication writes to this thermostat.",
  "card.replication": "Replication {name}",
  "card.enabled": "Replication",
  "card.physical": "Source thermostat",
  "card.physicalFrozen":
    "The source thermostat cannot be changed once the replication exists.",
  "card.target": "Target thermostat",
  "card.targetSaved": "The target thermostat was changed.",
  "card.enabledDone": "The replication is enabled.",
  "card.disabledDone": "The replication is disabled.",
  "card.confirm":
    "Change the target thermostat to {target}? The replication stops writing to the current target.",
  "card.confirmAction": "Change the target",
  "card.cancel": "Cancel",
  "card.retry": "Retry",
  "card.readOnly": "Only an administrator can change a replication.",

  // -- The refusals of the integration, by the code it answers ---
  "error.same_climate":
    "The target must differ from the source thermostat.",
  "error.target_in_use":
    "Another replication already writes to this thermostat.",
  "error.no_entry": "This replication no longer exists.",
  "error.unknown_entity": "This entity does not exist.",
  "error.unknown": "The change was refused.",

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

  // -- The configuration card of the target thermostat tab ---
  "contribution.card.title": "Réplication de climat",

  // -- The global widget of the Dashboard > Overview page ---
  "overview.title": "Réplications",
  "overview.empty": "Aucune réplication n'est encore configurée.",
  "overview.unavailable":
    "Les réplications ne sont pas encore lisibles : les appareils de Home Assistant ne sont pas disponibles.",
  "card.loading": "Lecture de la réplication…",
  "card.empty": "Aucune réplication n'écrit vers ce thermostat.",
  "card.replication": "Réplication {name}",
  "card.enabled": "Réplication",
  "card.physical": "Thermostat source",
  "card.physicalFrozen":
    "Le thermostat source ne peut plus être changé une fois la réplication créée.",
  "card.target": "Thermostat cible",
  "card.targetSaved": "Le thermostat cible a été changé.",
  "card.enabledDone": "La réplication est activée.",
  "card.disabledDone": "La réplication est désactivée.",
  "card.confirm":
    "Changer le thermostat cible pour {target} ? La réplication cessera d'écrire vers la cible actuelle.",
  "card.confirmAction": "Changer la cible",
  "card.cancel": "Annuler",
  "card.retry": "Réessayer",
  "card.readOnly":
    "Seul un administrateur peut modifier une réplication.",

  // -- The refusals of the integration, by the code it answers ---
  "error.same_climate":
    "La cible doit être différente du thermostat source.",
  "error.target_in_use":
    "Une autre réplication écrit déjà vers ce thermostat.",
  "error.no_entry": "Cette réplication n'existe plus.",
  "error.unknown_entity": "Cette entité n'existe pas.",
  "error.unknown": "Le changement a été refusé.",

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

/**
 * Translate a key the catalog may not have, falling back to one it has.
 *
 * Used where the key is built from a code published by the server: a refusal
 * this bundle does not know must still be shown as a sentence rather than as the
 * name of the code, since the message is the only thing the user can act on.
 */
export function translateOr(key: string, fallback: MessageKey): string {
  return isMessageKey(key) ? t(key) : t(fallback);
}
