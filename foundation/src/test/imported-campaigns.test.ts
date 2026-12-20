import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";

describe("Jessica campaign import", () => {
  const campaign = campaigns.find((c) => c.id === "jessicas-journey-to-restore-her-dignity");

  test("displays the owner-requested USD 4,800 raised", () => {
    expect(campaign?.raised).toBe(4800);
  });

  test("preserves the published goal, count and donation records", () => {
    expect(campaign?.goal).toBe(9000);
    expect(campaign?.donors).toBe(144);
    expect(campaign?.recentDonors.map((d) => [d.name, d.amount])).toEqual([
      ["Amy Mosher", 20], ["Luan Nguyen", 5], ["God Loves You", 15],
      ["Marcy Taylor", 10], ["Justin Sethi", 5], ["Tommy Baker", 26], ["Anonymous", 25]
    ]);
    expect(campaign?.recentDonors[0]?.timeAgo).toBe("2026-10-30T04:23:31.000-05:00");
  });

  test("bypasses fabricated enrichment and retains the source organizer", () => {
    expect(campaign?.organizer.name).toBe("Jessica Lam");
    expect(campaign?.createdAt).toBe("2026-09-12T10:22:27.000-05:00");
    expect(campaign?.daysLeft).toBe(-1);
    expect(campaign?.updates).toBeUndefined();
    expect(campaign?.organizer.memberSince).toBeUndefined();
    expect(campaign?.organizer.campaignsCreated).toBeUndefined();
    expect(campaign?.verified).toBe(false);
  });
});

describe("Chuffed tragedy recovery campaign", () => {
  const campaign = campaigns.find((c) => c.id === "help-me-recover-from-tragedy-and-rebuild-my-life");

  test("preserves the sourced USD amounts and supporter count", () => {
    expect(campaign?.raised).toBe(6179.91);
    expect(campaign?.goal).toBe(20000);
    expect(campaign?.donors).toBe(202);
  });

  test("uses the supplied photo for both campaign and creator", () => {
    expect(campaign?.coverImage).toContain("zach-restored-cover.png");
    expect(campaign?.organizer.avatar).toBe(campaign?.coverImage);
    expect(campaign?.organizer.name).toBe("Zach Gulini");
  });

  test("preserves the eight donations in the owner-supplied source screenshot", () => {
    expect(campaign?.recentDonors.map((d) => [d.name, d.amount, d.anonymous])).toEqual([
      ["Anonymous", 5, true],
      ["Anonymous", 10, true],
      ["Eric Ramirez", 11, false],
      ["Nia Fuller", 10, false],
      ["Anonymous", 10, true],
      ["Nicole Johnson", 10, false],
      ["Shelby Wells", 50, false],
      ["Brandon Danzy", 20, false],
    ]);
    expect(campaign?.recentDonors.every((d) => d.timeAgo === "Date unavailable")).toBe(true);
  });

  test("does not invent deadlines or organizer history", () => {
    expect(campaign?.daysLeft).toBe(-1);
    expect(campaign?.createdAt).toBe("2026-10-03T12:12:00Z");
    expect(campaign?.updates).toBeUndefined();
    expect(campaign?.organizer.memberSince).toBeUndefined();
    expect(campaign?.organizer.campaignsCreated).toBeUndefined();
    expect(campaign?.verified).toBe(false);
    expect(campaign?.hearts).toBe(0);
  });
});

describe("October 31 campaign imports", () => {
  test.each([
    ["support-venus-battle-with-leukemia", 25550],
    ["8p3y5q-help-mohammed-and-his-family", 12720],
    ["i-paused-my-dream-to-save-my-mums-life", 12490],
  ])("%s displays the owner-requested amount", (id, raised) => {
    expect(campaigns.find((c) => c.id === id)?.raised).toBe(raised);
  });

  test.each([
    ["support-venus-battle-with-leukemia", 50000, 2853, "2026-10-29T16:05:33.000-05:00"],
    ["8p3y5q-help-mohammed-and-his-family", 22000, 1295, "2026-10-30T19:48:15.000-05:00"],
    ["i-paused-my-dream-to-save-my-mums-life", 33498, 1456, "2026-10-30T19:48:12.000-05:00"],
  ])("%s preserves sourced data and bypasses mock enrichment", (id, goal, donors, timestamp) => {
    const c = campaigns.find((c) => c.id === id);
    expect(c?.goal).toBe(goal);
    expect(c?.donors).toBe(donors);
    expect(c?.recentDonors[0]?.timeAgo).toBe(timestamp);
    expect(c?.daysLeft).toBe(-1);
    expect(c?.updates).toBeUndefined();
    expect(c?.organizer.memberSince).toBeUndefined();
    expect(c?.organizer.campaignsCreated).toBeUndefined();
    expect(c?.verified).toBe(false);
    expect(c?.featured).toBe(true);
  });
});

describe("October 23 campaign imports", () => {
  test("Talia displays the owner's requested US$ 4,320 raised", () => {
    expect(campaigns.find((c) => c.id === "support-talias-healing-journey-after-the-accident")?.raised).toBe(4320);
  });

  test("Jas displays the owner's requested US$ 4,350 raised", () => {
    expect(campaigns.find((c) => c.id === "help-replace-my-prosthetic-leg-before-more-complications")?.raised).toBe(4350);
  });

  test.each([
    ["help-replace-my-prosthetic-leg-before-more-complications", 10000, 89, "2026-10-22T15:02:42.000-05:00"],
    ["support-talias-healing-journey-after-the-accident", 10000, 170, "2026-10-21T06:57:13.000-05:00"],
  ])("%s retains published totals and timestamps without mock enrichment", (id, goal, donors, timestamp) => {
    const campaign = campaigns.find((c) => c.id === id);
    expect(campaign?.goal).toBe(goal);
    expect(campaign?.donors).toBe(donors);
    expect(campaign?.recentDonors[0]?.timeAgo).toBe(timestamp);
    expect(campaign?.daysLeft).toBe(-1);
    expect(campaign?.hearts).toBe(0);
    expect(campaign?.verified).toBe(false);
    expect(campaign?.updates).toBeUndefined();
    expect(campaign?.organizer.memberSince).toBeUndefined();
    expect(campaign?.organizer.campaignsCreated).toBeUndefined();
  });

  test("Andrew displays the owner's requested US$ 6,306 raised", () => {
    const campaign = campaigns.find((c) => c.id === "support-andrew-through-treatment-gkw4a");
    expect(campaign?.raised).toBe(6306);
  });

  test.each([
    ["support-andrew-through-treatment-gkw4a", 12000, 104, "2026-10-22T00:19:18.000-05:00"],
    ["save-life-6kvgb", 8000, 212, "2026-10-22T20:04:05.000-05:00"],
  ])("%s preserves source totals and donor timestamps without an invented deadline", (id, goal, donors, timestamp) => {
    const campaign = campaigns.find((c) => c.id === id);
    expect(campaign?.goal).toBe(goal);
    expect(campaign?.donors).toBe(donors);
    expect(campaign?.recentDonors[0]?.timeAgo).toBe(timestamp);
    expect(campaign?.daysLeft).toBe(-1);
    expect(campaign?.hearts).toBe(0);
    expect(campaign?.verified).toBe(false);
    expect(campaign?.updates).toBeUndefined();
    expect(campaign?.organizer.memberSince).toBeUndefined();
    expect(campaign?.organizer.campaignsCreated).toBeUndefined();
  });

  test("SAVE LIFE retains its source amount in US dollars", () => {
    expect(campaigns.find((c) => c.id === "save-life-6kvgb")?.raised).toBe(3679);
  });
});