import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";

const ids = [
  "help-grayson-reach-his-surgery-goal",
  "help-deontae-avoid-being-homeless",
  "help-baby-gio-fight-stage-4-neuroblastoma-cancer",
];

describe("November 4 source campaign imports", () => {
  test("Grayson uses the owner's USD 20,000 goal", () => {
    expect(campaigns.find((c) => c.id === ids[0])?.goal).toBe(20000);
  });

  test("Deontae uses the owner's USD 89,820 raised amount", () => {
    expect(campaigns.find((c) => c.id === ids[1])?.raised).toBe(89820);
  });

  test("Deontae uses the owner's USD 120,000 goal", () => {
    expect(campaigns.find((c) => c.id === ids[1])?.goal).toBe(120000);
  });

  test("Gio retains USD 26,449 raised and the USD 40,000 source goal", () => {
    const c = campaigns.find((c) => c.id === ids[2]);
    expect(c?.raised).toBe(26449);
    expect(c?.goal).toBe(40000);
    expect(c?.donors).toBe(678);
    expect(c?.beneficiary).toEqual({ name: "Shanna Kuenzi" });
  });

  test.each([
    [ids[0], [5, 25, 10, 20, 5, 10, 5], "Brent Veniegas", "2026-11-03T19:01:52.000-06:00"],
    [ids[1], [50, 5, 67, 5, 10, 5, 10], "Emily Gary", "2026-11-03T14:57:24.000-06:00"],
    [ids[2], [5, 5, 10, 11, 25, 5, 13], "Jai Rayner", "2026-11-03T11:30:08.000-06:00"],
  ])("%s preserves seven source donation values and absolute timestamps", (id, amounts, name, date) => {
    const c = campaigns.find((c) => c.id === id);
    expect(c?.recentDonors.map((d) => d.amount)).toEqual(amounts);
    expect(c?.recentDonors[0]?.name).toBe(name);
    expect(c?.recentDonors[0]?.timeAgo).toBe(date);
    expect(c?.recentDonors.every((d) => d.message === undefined)).toBe(true);
  });

  test.each(ids)("%s is unique and bypasses fabricated enrichment", (id) => {
    const rows = campaigns.filter((c) => c.id === id);
    expect(rows).toHaveLength(1);
    const c = rows[0];
    expect(c?.daysLeft).toBe(-1);
    expect(c?.updates).toEqual([]);
    expect(c?.verified).toBe(false);
    expect(c?.organizer.memberSince).toBeUndefined();
    expect(c?.organizer.campaignsCreated).toBeUndefined();
    expect(c?.recentDonors.every((d) => d.timeAgo === "" || Number.isFinite(Date.parse(d.timeAgo)))).toBe(true);
  });
});