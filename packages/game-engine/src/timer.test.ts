import { describe, it, expect } from "vitest";
import { remainingMs, isExpired, formatDuration, toPersianDigits } from "./timer";

describe("timer (server-authoritative)", () => {
  it("computes remaining time from server clock, never client clock", () => {
    expect(remainingMs(1000, 5000)).toBe(4000);
    expect(remainingMs(6000, 5000)).toBe(0); // never negative
    expect(remainingMs(1000, null)).toBe(0);
  });

  it("reports expiry exactly at the deadline", () => {
    expect(isExpired(4999, 5000)).toBe(false);
    expect(isExpired(5000, 5000)).toBe(true);
  });

  it("formats mm:ss with Persian digits", () => {
    expect(formatDuration(65_000)).toBe("۰۱:۰۵");
    expect(formatDuration(0)).toBe("۰۰:۰۰");
    expect(toPersianDigits("12:34")).toBe("۱۲:۳۴");
  });
});
