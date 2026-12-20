import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";
import { selectHomepageCampaigns } from "@/data/homepage-campaigns";

const id = "support-wyatts-battle-against-terminal-cancer";
describe("Wyatt source-backed campaign", () => {
  test("retains source fundraising totals", () => {
    const c = campaigns.find(c => c.id === id);
    expect(c?.raised).toBe(61312);
    expect(c?.goal).toBe(100000);
    expect(c?.donors).toBe(2278);
  });
  test("appears once on the homepage", () => {
    expect(selectHomepageCampaigns(campaigns).filter(c => c.id === id)).toHaveLength(1);
  });
  test("retains seven exact recent source donations", () => {
    expect(campaigns.find(c => c.id === id)?.recentDonors).toEqual([
  {
    "name": "Anonymous",
    "amount": 10,
    "currency": "USD",
    "timeAgo": "2026-11-08T20:06:24.000-06:00",
    "anonymous": true
  },
  {
    "name": "Stephany Emert",
    "amount": 25,
    "currency": "USD",
    "timeAgo": "2026-11-08T19:05:50.000-06:00"
  },
  {
    "name": "Kiara Beneus",
    "amount": 10,
    "currency": "USD",
    "timeAgo": "2026-11-08T18:45:28.000-06:00"
  },
  {
    "name": "Kyle Churchill",
    "amount": 25,
    "currency": "USD",
    "timeAgo": "2026-11-08T17:37:47.000-06:00"
  },
  {
    "name": "Jodi Timmons",
    "amount": 50,
    "currency": "USD",
    "timeAgo": "2026-11-08T16:57:18.000-06:00"
  },
  {
    "name": "Alexis Vansant",
    "amount": 10,
    "currency": "USD",
    "timeAgo": "2026-11-08T16:41:50.000-06:00"
  },
  {
    "name": "Jacob Jewett",
    "amount": 10,
    "currency": "USD",
    "timeAgo": "2026-11-08T14:28:01.000-06:00"
  }
]);
  });
  test("has no invented deadline or enrichment", () => {
    const c = campaigns.find(c => c.id === id);
    expect(c?.daysLeft).toBe(-1);
    expect(c?.verified).toBe(false);
    expect(c?.updates).toEqual([]);
    expect(c?.organizer.memberSince).toBeUndefined();
    expect(c?.organizer.campaignsCreated).toBeUndefined();
  });
});
