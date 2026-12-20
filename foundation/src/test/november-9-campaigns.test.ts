import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";

const ids = [
  "help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind",
  "NathansBrainTumor",
  "d8j8nn-urgent-support-for-my-second-heart-surgery"
];

describe("November 9 campaign imports", () => {
  test("Bernadette displays the requested USD 6,280 raised", () => {
    expect(campaigns.find(c => c.id === ids[0])?.raised).toBe(6280);
  });
  test("Georgina displays the requested USD 4,920 raised", () => {
    expect(campaigns.find(c => c.id === ids[2])?.raised).toBe(4920);
  });
  test("Nathan retains the source totals", () => {
    const c = campaigns.find(c => c.id === ids[1]);
    expect(c?.raised).toBe(22642);
    expect(c?.goal).toBe(60000);
    expect(c?.donors).toBe(988);
  });
  test("Bernadette retains source donor records", () => {
    expect(campaigns.find(c => c.id === ids[0])?.recentDonors).toEqual([
  {
    "name": "Anonymous",
    "amount": 6,
    "currency": "USD",
    "timeAgo": "2026-11-07T14:44:26.000-06:00",
    "anonymous": true
  },
  {
    "name": "Anonymous",
    "amount": 15,
    "currency": "USD",
    "timeAgo": "2026-11-06T07:34:00.000-06:00",
    "anonymous": true
  },
  {
    "name": "Anonymous",
    "amount": 15,
    "currency": "USD",
    "timeAgo": "2026-11-05T01:53:22.000-06:00",
    "anonymous": true
  },
  {
    "name": "Clarence Barber",
    "amount": 10,
    "currency": "USD",
    "timeAgo": "2026-11-04T21:52:11.000-06:00"
  },
  {
    "name": "Anonymous",
    "amount": 6,
    "currency": "USD",
    "timeAgo": "2026-11-04T18:09:21.000-06:00",
    "anonymous": true
  },
  {
    "name": "Anonymous",
    "amount": 6,
    "currency": "USD",
    "timeAgo": "2026-11-04T10:57:16.000-06:00",
    "anonymous": true
  },
  {
    "name": "Anonymous",
    "amount": 10,
    "currency": "USD",
    "timeAgo": "2026-11-03T21:45:37.000-06:00",
    "anonymous": true
  }
]);
  });
  test("Nathan retains source donor records", () => {
    expect(campaigns.find(c => c.id === ids[1])?.recentDonors).toEqual([
  {
    "name": "Nancy Neill",
    "amount": 50,
    "currency": "USD",
    "timeAgo": "2026-11-08T18:15:13.000-06:00"
  },
  {
    "name": "Jessica Lanquar",
    "amount": 25,
    "currency": "USD",
    "timeAgo": "2026-11-08T16:59:22.000-06:00"
  },
  {
    "name": "Claudia Abaseaca",
    "amount": 10,
    "currency": "USD",
    "timeAgo": "2026-11-08T16:40:13.000-06:00"
  },
  {
    "name": "Kathleen Wright",
    "amount": 25,
    "currency": "USD",
    "timeAgo": "2026-11-08T14:51:03.000-06:00"
  },
  {
    "name": "Emma Pleyer",
    "amount": 11,
    "currency": "USD",
    "timeAgo": "2026-11-08T12:16:37.000-06:00"
  },
  {
    "name": "Anonymous",
    "amount": 10,
    "currency": "USD",
    "timeAgo": "2026-11-08T07:50:52.000-06:00",
    "anonymous": true
  },
  {
    "name": "Sommer Smith",
    "amount": 15,
    "currency": "USD",
    "timeAgo": "2026-11-08T07:36:57.000-06:00"
  }
]);
  });
  test("Georgina retains source donor records", () => {
    expect(campaigns.find(c => c.id === ids[2])?.recentDonors).toEqual([
  {
    "name": "Marie Fatil",
    "amount": 5,
    "currency": "USD",
    "timeAgo": "2026-11-08T17:53:51.000-06:00"
  },
  {
    "name": "Kikiyin Ajibade",
    "amount": 25,
    "currency": "USD",
    "timeAgo": "2026-11-07T23:03:19.000-06:00"
  },
  {
    "name": "Jovante Anderson",
    "amount": 5,
    "currency": "USD",
    "timeAgo": "2026-11-07T20:57:25.000-06:00"
  },
  {
    "name": "Anonymous",
    "amount": 10,
    "currency": "USD",
    "timeAgo": "2026-11-07T19:12:30.000-06:00",
    "anonymous": true
  },
  {
    "name": "Ashley Foster",
    "amount": 100,
    "currency": "USD",
    "timeAgo": "2026-11-07T10:59:37.000-06:00"
  },
  {
    "name": "Corinne Stojek",
    "amount": 5,
    "currency": "USD",
    "timeAgo": "2026-11-07T07:21:02.000-06:00"
  },
  {
    "name": "Anonymous",
    "amount": 5,
    "currency": "USD",
    "timeAgo": "2026-11-06T13:34:37.000-06:00",
    "anonymous": true
  }
]);
  });
  test.each(ids)("%s is unique and free of fabricated enrichment", id => {
    const rows = campaigns.filter(c => c.id === id);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.daysLeft).toBe(-1);
    expect(rows[0]?.verified).toBe(false);
    expect(rows[0]?.updates).toEqual([]);
    expect(rows[0]?.organizer.memberSince).toBeUndefined();
    expect(rows[0]?.organizer.campaignsCreated).toBeUndefined();
  });
});
