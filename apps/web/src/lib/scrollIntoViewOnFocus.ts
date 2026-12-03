import { isCapacitorAndroid } from "./capacitorPlatform";

/** Android WebView IME helper — no-op on the website. */
export function scrollIntoViewOnFocus(
  event: { currentTarget: EventTarget & Element },
): void {
  if (!isCapacitorAndroid()) return;
  try {
    event.currentTarget.scrollIntoView({ block: "center", behavior: "smooth" });
  } catch {
    event.currentTarget.scrollIntoView();
  }
}
