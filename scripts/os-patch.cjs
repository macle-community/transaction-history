/**
 * Workaround for sandboxed environments (e.g. proot on Android) where the
 * `uv_interface_addresses` syscall is denied. uni-app's update checker
 * (@dcloudio/uni-cli-shared/dist/checkUpdate.js) calls os.networkInterfaces()
 * unguarded while building its telemetry payload, which crashes the dev
 * server with ERR_SYSTEM_ERROR 13 before Vite even starts.
 *
 * This patch wraps networkInterfaces in a try/catch and returns an empty
 * interface list instead, letting getMac() fall back to an empty MAC.
 *
 * Wired globally via .npmrc `node-options` so every npm script gets it.
 */
const os = require("os");

const original = os.networkInterfaces;
os.networkInterfaces = function patchedNetworkInterfaces() {
  try {
    return original.call(this);
  } catch {
    return {};
  }
};
