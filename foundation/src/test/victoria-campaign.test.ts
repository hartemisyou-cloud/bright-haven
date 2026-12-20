import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";

describe("Victoria safe-housing campaign", () => {
  const rows = campaigns.filter((c) => c.id === "help-keep-victoria-safely-housed");
  const campaign = rows[0];

  test("uses the owner's USD 6,000 goal", () => {
    expect(rows).toHaveLength(1);
    expect(campaign?.goal).toBe(6000);
  });

  test("retains the source raised amount and donation count", () => {
    expect(campaign?.raised).toBe(2787);
    expect(campaign?.donors).toBe(118);
    expect(campaign?.beneficiary).toEqual({ name: "Victoria", relationship: "Daughter" });
  });

  test("preserves source donations without fabricated messages or dates", () => {
    expect(campaign?.recentDonors).toHaveLength(7);
    expect(campaign?.recentDonors.map((d) => d.amount)).toEqual([10, 7, 10, 10, 25, 25, 20]);
    expect(campaign?.recentDonors[0]).toEqual({ name: "Hawa Ibrahim", amount: 10, timeAgo: "2026-11-02T23:00:28.000-06:00" });
    expect(campaign?.recentDonors.every((d) => d.message === undefined && Number.isFinite(Date.parse(d.timeAgo)))).toBe(true);
  });

  test("bypasses fabricated enrichment and deadlines", () => {
    expect(campaign?.daysLeft).toBe(-1);
    expect(campaign?.verified).toBe(false);
    expect(campaign?.updates).toEqual([]);
    expect(campaign?.organizer.memberSince).toBeUndefined();
    expect(campaign?.organizer.campaignsCreated).toBeUndefined();
  });
});