import { describe, expect, it } from "vitest";
import { formatDonorTime } from "../lib/donor-time";

describe("sourced donation age", () => {
  const now = Date.parse("2026-10-31T05:39:00Z");
  it("calculates elapsed days from the actual timestamp and timezone", () => {
    expect(formatDonorTime("2026-10-29T16:05:33.000-05:00", now)).toBe("1d ago");
    expect(formatDonorTime("2026-10-26T05:39:00Z", now)).toBe("5d ago");
  });
  it("calculates elapsed weeks without making historical donations recent", () => {
    expect(formatDonorTime("2026-10-24T05:39:00Z", now)).toBe("1w ago");
    expect(formatDonorTime("2025-10-01T05:39:00Z", now)).toBe("1y ago");
  });
  it("preserves legacy relative labels and invalid input", () => {
    expect(formatDonorTime("5d ago", now)).toBe("5d ago");
    expect(formatDonorTime("2026-99-99T00:00:00Z", now)).toBe("2026-99-99T00:00:00Z");
  });
  it("does not describe future dates or pre-hydration dates as recent donations", () => {
    expect(formatDonorTime("2026-11-01T05:39:00Z", now)).toBe("2026-11-01");
    expect(formatDonorTime("2026-10-29T16:05:33.000-05:00", null)).toBe("2026-10-29");
  });
});