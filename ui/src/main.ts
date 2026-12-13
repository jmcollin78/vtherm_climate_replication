/**
 * The entry point of the plugin's bundle.
 *
 * The identifier declared here is the one the integration registers in Python:
 * the dashboard looks the plugin up by it, so a mismatch is refused at
 * registration rather than showing an empty tab.
 */

import { CORE_MENU_GROUPS, registerUiPlugin } from "@vtherm/dashboard-sdk";

import { ReplicationConfigCard } from "./config-card.js";
import { isReplicationTarget } from "./entities.js";
import { ReplicationOverviewWidget } from "./overview-widget.js";
import { ReplicationWidget } from "./replication-widget.js";
import { translations } from "./translations.js";

const PLUGIN_ID = "vtherm_climate_replication";

const WIDGET_TAG = "vtherm-replication-widget";

const CONFIG_TAG = "vtherm-replication-config";

const OVERVIEW_TAG = "vtherm-replication-overview";

/**
 * Define a custom element once.
 *
 * The bundle can be loaded twice, for example when the dashboard is reloaded:
 * defining the same name twice throws, and the second load would take the
 * dashboard down with it.
 */
function define(tag: string, element: CustomElementConstructor): void {
  if (customElements.get(tag) === undefined) {
    customElements.define(tag, element);
  }
}

define(WIDGET_TAG, ReplicationWidget);
define(CONFIG_TAG, ReplicationConfigCard);
define(OVERVIEW_TAG, ReplicationOverviewWidget);

registerUiPlugin({
  id: PLUGIN_ID,
  translations,
  contributions: {
    global_widget: [
      {
        id: `${PLUGIN_ID}.widget.overview`,
        component: OVERVIEW_TAG,
        // Seven columns need the full row of the Overview grid on desktop while
        // still stacking cleanly to a single column on narrow screens.
        size: { columns: "full" },
        placement: { last: true },
      },
    ],
    thermostat_widget: [
      {
        id: `${PLUGIN_ID}.widget.replications`,
        component: WIDGET_TAG,
        size: { columns: 1, rows: 2 },
        placement: { last: true },
        // A thermostat that no replication writes to must show no empty slot:
        // the condition is the target climate naming it.
        visible: ({ hass, thermostatId }) => isReplicationTarget(hass, thermostatId),
      },
    ],
    thermostat_config: [
      {
        id: `${PLUGIN_ID}.config.replications`,
        title: "contribution.card.title",
        icon: "mdi:content-copy",
        group: CORE_MENU_GROUPS.features,
        component: CONFIG_TAG,
        placement: { last: true },
        // The card owns its whole cycle, so the footer of the tab must not draw
        // a save button for settings it does not hold.
        save_actions: "component",
        // A thermostat that no replication writes to has nothing to configure.
        visible: ({ hass, thermostatId }) => isReplicationTarget(hass, thermostatId),
      },
    ],
  },
});
