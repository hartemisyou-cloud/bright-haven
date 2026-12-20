import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";
import { formatDonorAmount } from "@/lib/donor-amount";

describe("Girls necessities source campaign", () => {
  const rows = campaigns.filter((c) => c.id === "get-necessities-for-less-privileged-girls");
  const c = rows[0];

  test("uses the owner's USD 4,350 raised amount", () => {
    expect(rows).toHaveLength(1);
    expect(c?.raised).toBe(4350);
  });

  test("omits the location as requested by the owner", () => {
    expect(c?.organizer.location).toBe("");
  });

  test("converts the EUR 10,000 source goal at the recorded 1.1179 reference rate", () => {
    expect(c?.goal).toBe(11179);
    expect(c?.donors).toBe(591);
  });

  test("preserves the seven original EUR donations and timestamps", () => {
    expect(c?.recentDonors.map((d) => d.amount)).toEqual([59, 89, 22, 17, 44, 22, 5]);
    expect(c?.recentDonors.every((d) => d.currency === "EUR" && d.message === undefined && Number.isFinite(Date.parse(d.timeAgo)))).toBe(true);
    expect(c?.recentDonors[0]?.timeAgo).toBe("2026-11-03T19:40:18.000-06:00");
  });

  test("bypasses fabricated enrichment and identity", () => {
    expect(c?.daysLeft).toBe(-1);
    expect(c?.updates).toEqual([]);
    expect(c?.verified).toBe(false);
    expect(c?.organizer.memberSince).toBeUndefined();
    expect(c?.organizer.name).toBe("Anastasiya Filinskay");
    expect(c?.beneficiary).toBeUndefined();
  });

  test("displays donations in dollars using the recorded EUR/USD rate", () => {
    expect(c?.recentDonors.map(formatDonorAmount)).toEqual(["$65.96", "$99.49", "$24.59", "$19.00", "$49.19", "$24.59", "$5.59"]);
  });
});