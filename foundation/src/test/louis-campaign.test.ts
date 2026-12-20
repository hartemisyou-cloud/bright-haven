import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";

describe("Louis source-backed campaign", () => {
  const rows = campaigns.filter((c) => c.id === "help-louis-get-treatment-and-keep-a-home");
  const louis = rows[0];

  test("registers exactly one English Health campaign", () => {
    expect(rows).toHaveLength(1);
    expect(louis?.lang).toBe("en");
    expect(louis?.category).toBe("Health");
    expect(louis?.status).toBe("active");
    expect(louis?.verified).toBe(false);
    expect(louis?.featured).toBe(true);
  });
  test("displays the owner's raised amount of USD 1300", () => {
    expect(louis?.raised).toBe(1300);
    expect(louis?.donors).toBe(49);
  });
  test("displays the owner's goal of USD 10000", () => {
    expect(louis?.goal).toBe(10000);
  });
  test("uses the owner-provided United States location", () => {
    expect(louis?.organizer.location).toBe("United States");
  });
  test("does not fabricate activity, deadlines or identity details", () => {
    expect(louis?.updates).toEqual([]);
    expect(louis?.hearts).toBe(0);
    expect(louis?.daysLeft).toBe(-1);
    expect(louis?.createdAt).toBeUndefined();
    expect(louis?.organizer.memberSince).toBeUndefined();
    expect(louis?.organizer.campaignsCreated).toBeUndefined();
    expect(louis?.organizer.name).toBe("Beatrice Lazzarini");
    expect(louis?.beneficiary).toEqual({ name: "Louis" });
    expect(louis?.organizer.avatar).toBe("/images/heart-united-symbol.png");
    expect(louis?.organizer.avatar).not.toBe(louis?.coverImage);
  });
  test("imports the nine visible source donations with original dates and converted amounts", () => {
    expect(louis?.recentDonors).toEqual([
      { name: "Anonymous", amount: 22.34, timeAgo: "2026-10-30T23:30:41.000Z", anonymous: true },
      { name: "Anonymous", amount: 22.34, timeAgo: "2026-10-30T14:25:30.000Z", anonymous: true },
      { name: "Anonymous", amount: 22.34, timeAgo: "2026-10-30T07:25:53.000Z", anonymous: true },
      { name: "Anonymous", amount: 11.17, timeAgo: "2026-10-28T18:35:48.000Z", anonymous: true },
      { name: "Hiểu Nguyễn", amount: 5.59, timeAgo: "2026-10-28T05:01:59.000Z", anonymous: false },
      { name: "Anonymous", amount: 5.59, timeAgo: "2026-10-25T23:00:39.000Z", anonymous: true },
      { name: "Lukas Gneiding", amount: 11.17, timeAgo: "2026-10-25T07:47:53.000Z", anonymous: false },
      { name: "Anonymous", amount: 11.17, timeAgo: "2026-10-25T01:45:53.000Z", anonymous: true },
      { name: "Hiểu Nguyễn", amount: 5.59, timeAgo: "2026-10-25T01:20:10.000Z", anonymous: false }
    ]);
  });
  test("excludes the source contribution of 1 without changing campaign totals", () => {
    expect(louis?.recentDonors.some((d) => d.timeAgo === "2026-10-28T22:02:50.000Z")).toBe(false);
    expect(louis?.recentDonors.some((d) => d.amount === 1 || d.amount === 1.12)).toBe(false);
    expect(louis?.donors).toBe(49);
    expect(louis?.raised).toBe(1300);
  });
});