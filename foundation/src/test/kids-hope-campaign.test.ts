import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";

describe("Kids Hope Uganda source-backed campaign", () => {
  const rows = campaigns.filter((c) => c.id === "secure-a-safe-home-for-kids-hope-uganda");
  const campaign = rows[0];

  test("uses the owner's USD 10,000 goal", () => {
    expect(rows).toHaveLength(1);
    expect(campaign?.goal).toBe(10000);
  });

  test("preserves the source USD 5,736 raised and 299 donations", () => {
    expect(campaign?.raised).toBe(5736);
    expect(campaign?.donors).toBe(299);
  });

  test("retains source donations and absolute timestamps without invented messages", () => {
    expect(campaign?.recentDonors).toEqual([
      { name: "Lara EL HACHIMI", amount: 5, timeAgo: "2026-11-02T20:10:21.000-06:00" },
      { name: "Hannah Xu", amount: 10, timeAgo: "2026-11-02T17:05:45.000-06:00" },
      { name: "Bless the Holy Catholic Church Pray to the Lord God and you shall be saved", amount: 6, timeAgo: "2026-11-02T16:50:45.000-06:00" },
      { name: "Xio A", amount: 5, timeAgo: "2026-11-02T15:54:43.000-06:00" },
      { name: "Anonymous", amount: 6, timeAgo: "2026-11-02T14:33:05.000-06:00", anonymous: true },
      { name: "Anonymous", amount: 25, timeAgo: "2026-10-31T23:20:20.000-05:00", anonymous: true },
      { name: "Anonymous", amount: 17, timeAgo: "2026-10-30T17:35:24.000-05:00", anonymous: true },
    ]);
  });

  test("does not invent verification, deadlines, updates or organizer history", () => {
    expect(campaign?.daysLeft).toBe(-1);
    expect(campaign?.verified).toBe(false);
    expect(campaign?.updates).toEqual([]);
    expect(campaign?.organizer.memberSince).toBeUndefined();
    expect(campaign?.organizer.campaignsCreated).toBeUndefined();
    expect(campaign?.beneficiary).toBeUndefined();
  });
});