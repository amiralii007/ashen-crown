import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Capacitor Android packaging for تاج خاکستر / THE ASHEN CROWN.
 * webDir must match Vite's apps/web build output.
 * androidScheme: https → WebView origin is https://localhost (not the production site).
 * API host for native is resolved in apps/web/src/lib/config.ts via isCapacitorAndroid().
 */
const config: CapacitorConfig = {
  appId: "ir.ashgames.ashencrown",
  appName: "تاج خاکستر",
  webDir: "apps/web/dist",
  server: {
    androidScheme: "https",
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
