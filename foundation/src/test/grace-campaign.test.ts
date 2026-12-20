import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";

describe("Grace Connolly source-backed campaign", () => {
  const rows = campaigns.filter((c) => c.id === "save-the-wookie-grace-connolly-relief-fund");
  const campaign = rows[0];

  test("uses the owner's USD 44,950 raised amount", () => {
    expect(rows).toHaveLength(1);
    expect(campaign?.raised).toBe(44950);
  });

  test("does not fabricate deadlines, verification, updates or organizer history", () => {
    expect(campaign?.daysLeft).toBe(-1);
    expect(campaign?.verified).toBe(false);
    expect(campaign?.updates).toEqual([]);
    expect(campaign?.organizer.memberSince).toBeUndefined();
    expect(campaign?.organizer.campaignsCreated).toBeUndefined();
  });

  test("retains the source goal, count and beneficiary relationship", () => {
    expect(campaign?.goal).toBe(75000);
    expect(campaign?.donors).toBe(713);
    expect(campaign?.beneficiary).toEqual({ name: "Grace Connolly", relationship: "Sister" });
  });

  test("preserves the original recent donations and dates", () => {
    expect(campaign?.recentDonors).toEqual([
      { name: "Anonymous", amount: 5, timeAgo: "2026-11-02T15:32:30.000-06:00", anonymous: true },
      { name: "Brian Nohl", amount: 25, timeAgo: "2026-11-02T00:25:30.000-06:00" },
      { name: "Stefania Aste", amount: 17, timeAgo: "2026-10-31T17:17:17.000-05:00" },
      { name: "Felisiana Senatore", amount: 25, timeAgo: "2026-10-31T16:17:33.000-05:00" },
      { name: "Lourdes Perez", amount: 20, timeAgo: "2026-10-31T12:30:08.000-05:00" },
      { name: "David Sims", amount: 50, timeAgo: "2026-10-31T00:10:35.000-05:00" },
      { name: "Anonymous", amount: 5, timeAgo: "2026-10-30T22:34:02.000-05:00", anonymous: true },
    ]);
  });
});