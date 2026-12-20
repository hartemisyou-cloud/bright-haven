import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";

describe("OnCrowdr walk-again campaign", () => {
  const rows = campaigns.filter((c) => c.id === "help-me-walk-again-urgent-spinal-cord-foot-surgery-fund");
  const campaign = rows[0];

  test("uses the owner's USD 15,000 goal", () => {
    expect(rows).toHaveLength(1);
    expect(campaign?.goal).toBe(15000);
  });

  test("uses the owner's USD 2,370 raised amount", () => {
    expect(campaign?.raised).toBe(2370);
  });

  test("removes the donor rows and messages requested by the owner without changing the source donor count", () => {
    expect(campaign?.donors).toBe(22);
    expect(campaign?.recentDonors).toEqual([]);
  });

  test("bypasses fabricated enrichment and deadlines", () => {
    expect(campaign?.category).toBe("Health");
    expect(campaign?.verified).toBe(false);
    expect(campaign?.daysLeft).toBe(-1);
    expect(campaign?.updates).toEqual([]);
    expect(campaign?.organizer.memberSince).toBeUndefined();
    expect(campaign?.organizer.campaignsCreated).toBeUndefined();
  });
});