import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatTimeInIndia,
  getTodayInIndia,
  isCheckInPassed,
} from "./date";

describe("localized India date and time helpers", () => {
  it("uses the India calendar date and formats it in the chosen language", () => {
    expect(getTodayInIndia(new Date("2026-12-22T20:00:00Z"))).toBe(
      "2026-12-23",
    );
    expect(formatDate("2026-12-22", "en")).not.toBe(
      formatDate("2026-12-22", "ml"),
    );
    expect(formatDate("2026-12-22", "en")).toContain("2026");
  });

  it("formats the check-in time using the selected language and IST", () => {
    const english = formatTimeInIndia("2026-12-22", "14:00", "en");
    const malayalam = formatTimeInIndia("2026-12-22", "14:00", "ml");

    expect(english.toLowerCase()).toContain("2:00 pm ist");
    expect(malayalam).not.toBe(english);
    expect(malayalam).toContain("IST");
  });

  it("compares check-in cutoff instants independently of device time zone", () => {
    expect(
      isCheckInPassed(
        "2026-12-22",
        "14:00",
        new Date("2026-12-22T08:29:59Z"),
      ),
    ).toBe(false);
    expect(
      isCheckInPassed(
        "2026-12-22",
        "14:00",
        new Date("2026-12-22T08:30:00Z"),
      ),
    ).toBe(true);
  });
});
