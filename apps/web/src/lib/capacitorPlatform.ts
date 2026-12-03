/**
 * Capacitor Android detection without requiring @capacitor/core at build time.
 * On the normal website, window.Capacitor is absent → all Android-only paths stay off.
 * When the APK runs, Capacitor injects this global before app JS runs.
 */

type CapacitorBridge = {
  getPlatform?: () => string;
  isNativePlatform?: () => boolean;
};

declare global {
  interface Window {
    Capacitor?: CapacitorBridge;
  }
}

const ANDROID_CLASS = "capacitor-android";

function readCapacitor(): CapacitorBridge | undefined {
  if (typeof window === "undefined") return undefined;
  return window.Capacitor;
}

/** True only inside a Capacitor Android WebView. */
export function isCapacitorAndroid(): boolean {
  const cap = readCapacitor();
  if (!cap || typeof cap.getPlatform !== "function") return false;
  try {
    return cap.getPlatform() === "android";
  } catch {
    return false;
  }
}

/**
 * Marks <html class="capacitor-android"> and enables viewport-fit=cover
 * so env(safe-area-inset-*) works. No-op on the website.
 */
export function applyCapacitorAndroidDocumentClass(): void {
  if (typeof document === "undefined" || !isCapacitorAndroid()) return;

  document.documentElement.classList.add(ANDROID_CLASS);

  const meta = document.querySelector('meta[name="viewport"]');
  if (!meta) return;
  const content = meta.getAttribute("content") ?? "";
  if (!/viewport-fit\s*=/.test(content)) {
    meta.setAttribute("content", `${content}, viewport-fit=cover`);
  }
}

/** Public HTTPS origin for invite links and production API (never Capacitor's https://localhost). */
export const PUBLIC_WEB_ORIGIN = "https://ashgames.ir";
