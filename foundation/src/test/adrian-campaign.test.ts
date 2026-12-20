import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";
import { formatDonorTime } from "@/lib/donor-time";

describe("Adrian source import", () => {
  const matches = campaigns.filter((c) => c.id === "4tjb7-ayudemos-a-adrian");
  const campaign = matches[0];
  test("uses Spanish as requested and registers one featured campaign", () => {
    expect(matches).toHaveLength(1);
    expect(campaign?.lang).toBe("es");
    expect(campaign?.featured).toBe(true);
    expect(campaign?.category).toBe("Health");
  });
  test("preserves source USD progress and supporter count", () => {
    expect(campaign?.raised).toBe(15961);
    expect(campaign?.goal).toBe(35000);
    expect(campaign?.donors).toBe(581);
  });
  test("preserves real donations without fabricated enrichment", () => {
    expect(campaign?.recentDonors).toHaveLength(20);
    expect(campaign?.recentDonors[0]).toEqual({ name: "Anonymous", amount: 10, timeAgo: "2026-10-31T21:22:58.000-05:00", anonymous: true });
    expect(campaign?.recentDonors[1]?.name).toBe("Pedro Vargas");
    expect(campaign?.daysLeft).toBe(-1);
    expect(campaign?.verified).toBe(false);
    expect(campaign?.organizer.memberSince).toBeUndefined();
    expect(campaign?.updates).toEqual([]);
  });
  test("calculates Spanish elapsed donation dates from actual timestamps", () => {
    expect(formatDonorTime("2026-10-26T02:34:00Z", Date.parse("2026-11-01T02:34:00Z"), "es")).toBe("hace 6 d");
  });
});