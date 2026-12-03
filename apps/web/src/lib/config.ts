import { isCapacitorAndroid, PUBLIC_WEB_ORIGIN } from "./capacitorPlatform";

/** API base URL. */
export const SERVER_URL: string = (() => {
  const fromEnv = (import.meta.env.VITE_SERVER_URL as string | undefined)?.trim();

  if (typeof window !== "undefined") {
    // Capacitor WebView origin is https://localhost — never use that as the API host.
    if (isCapacitorAndroid()) {
      return PUBLIC_WEB_ORIGIN;
    }

    // Production Docker/reverse-proxy: API + SPA on the same origin (ashgames.ir).
    if (import.meta.env.PROD && (!fromEnv || fromEnv === "same")) {
      return window.location.origin;
    }

    const { protocol, hostname } = window.location;
    if (hostname !== "localhost" && hostname !== "127.0.0.1") {
      if (fromEnv && fromEnv !== "same") return fromEnv.replace(/\/$/, "");
      // LAN multiplayer while Vite is on :5173 and the game server on :4000
      return `${protocol}//${hostname}:4000`;
    }
  }

  if (fromEnv && fromEnv !== "same") return fromEnv.replace(/\/$/, "");
  return "http://localhost:4000";
})();

export function faDigits(input: string | number): string {
  const map = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(input).replace(/[0-9]/g, (d) => map[Number(d)]);
}
