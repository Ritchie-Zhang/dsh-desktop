/**
 * Cockpit host half — intentionally a no-op.
 *
 * Every Cockpit surface lives in the browser half (./client): the sidebar
 * entry row and the efficiency-hub overlay panel. The host process only needs
 * the plugin row present so the client half is served; there is no host-side
 * state, route or tool to register at this stage.
 */
export function apply() {}
