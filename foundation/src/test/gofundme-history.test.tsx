import { afterEach, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { campaignHistory, gofundmeHistory, donationHighlights, historicalAmount, historicalDate } from "@/data/gofundme-history";
import { CampaignProgress, CampaignDonations } from "@/components/site/CampaignHistory";
import { readFileSync } from "node:fs";

afterEach(cleanup);
const expected = [
  ["support-wyatts-battle-against-terminal-cancer", "2026-11-09", "USD", 61312, 100000, 2278],
  ["help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind", "2026-11-09", "USD", 9263, 12000, 372],
  ["NathansBrainTumor", "2026-11-09", "USD", 22642, 60000, 988],
  ["d8j8nn-urgent-support-for-my-second-heart-surgery", "2026-11-09", "USD", 9551, 10000, 371],
  ["help-grayson-reach-his-surgery-goal", "2026-11-04", "USD", 2994, 60000, 171],
  ["get-necessities-for-less-privileged-girls", "2026-11-04", "EUR", 9733, 10000, 591],
  ["help-deontae-avoid-being-homeless", "2026-11-04", "USD", 269937, 530000, 14986],
  ["help-baby-gio-fight-stage-4-neuroblastoma-cancer", "2026-11-04", "USD", 26449, 40000, 678],
  ["save-the-wookie-grace-connolly-relief-fund", "2026-11-03", "USD", 64945, 75000, 713],
  ["help-keep-victoria-safely-housed", "2026-11-03", "USD", 2787, 4000, 118],
  ["secure-a-safe-home-for-kids-hope-uganda", "2026-11-03", "USD", 5736, 6500, 299],
  ["4tjb7-ayudemos-a-adrian", "2026-11-01", "USD", 15961, 35000, 581],
  ["jessicas-journey-to-restore-her-dignity", "2026-10-31", "USD", 5618, 9000, 144],
] as const;
for (const [id, recordedAt, currency, raised, goal, donationCount] of expected) {
  test(`${id} uses the approved primary-source snapshot, never owner overrides`, () => {
    expect(campaignHistory(id)).toMatchObject({ platform: "GoFundMe", recordedAt, currency, raised, goal, donationCount });
  });
}
test("Wyatt creation and seven donations preserve exact original dates and amounts", () => {
  const h = campaignHistory(expected[0][0]);
  expect(h?.createdAt).toBe("2025-01-22T06:23:16.000-06:00");
  expect(h?.donations).toEqual([
    {name:"Anonymous",amount:10,currency:"USD",donatedAt:"2026-11-08T20:06:24.000-06:00",anonymous:true},
    {name:"Stephany Emert",amount:25,currency:"USD",donatedAt:"2026-11-08T19:05:50.000-06:00"},
    {name:"Kiara Beneus",amount:10,currency:"USD",donatedAt:"2026-11-08T18:45:28.000-06:00"},
    {name:"Kyle Churchill",amount:25,currency:"USD",donatedAt:"2026-11-08T17:37:47.000-06:00"},
    {name:"Jodi Timmons",amount:50,currency:"USD",donatedAt:"2026-11-08T16:57:18.000-06:00"},
    {name:"Alexis Vansant",amount:10,currency:"USD",donatedAt:"2026-11-08T16:41:50.000-06:00"},
    {name:"Jacob Jewett",amount:10,currency:"USD",donatedAt:"2026-11-08T14:28:01.000-06:00"},
  ]);
});
test("largest and latest are determined within the documented list", () => {
  const rows = campaignHistory(expected[0][0])?.donations ?? [];
  expect(donationHighlights([...rows].reverse())).toMatchObject({ largest: {name:"Jodi Timmons",amount:50}, latest:{anonymous:true,amount:10} });
  expect(donationHighlights([{name:"No documented date",amount:5,currency:"USD"}]).latest).toBeUndefined();
});
test("EUR history is not converted to Stripe's USD", () => {
  expect(historicalAmount(9733,"EUR")).toBe("€9,733");
  expect(campaignHistory(expected[5][0])?.donations.map(d=>d.amount)).toEqual([59,89,22,17,44,22,5]);
  expect(campaignHistory(expected[5][0])?.donations.every(d=>d.currency === "EUR")).toBe(true);
});
const recovered = JSON.parse(readFileSync("docs/restored-literal-history.json", "utf8")) as {
  records: Record<string, { donations?: import("@/data/gofundme-history").HistoricalDonation[]; createdAt?: string }>;
};
test("13 campaigns contain exactly 104 documented public donations without generated records", () => {
  expect(Object.keys(gofundmeHistory)).toHaveLength(13);
  expect(Object.values(gofundmeHistory).reduce((n,h)=>n+h.donations.length,0)).toBe(104);
  for (const h of Object.values(gofundmeHistory)) {
    const source = readFileSync(h.sourceDoc,"utf8") + JSON.stringify(recovered.records[Object.keys(gofundmeHistory).find(id => gofundmeHistory[id] === h) ?? ""] ?? {});
    for (const d of h.donations) {
      expect(source).toContain(d.name);
      expect(source).toMatch(new RegExp(`(?:"amount":\\s*${d.amount}(?:,|\\s)|USD ${d.amount}(?:[; .]|$))`));
      if(d.donatedAt) expect(source).toContain(d.donatedAt);
      expect(d).not.toHaveProperty("message"); expect(d).not.toHaveProperty("displayUsdRate");
    }
  }
  expect(campaignHistory(expected[11][0])?.donations).toHaveLength(20);
  expect(campaignHistory(expected[12][0])?.donations).toHaveLength(7);
});
for (const [id, literal] of Object.entries(recovered.records)) {
  test(`${id} matches the immutable documented literal import, including dates and anonymity`, () => {
    const h = campaignHistory(id);
    if (literal.donations) {
      expect(h?.donations.map(d => ({ ...d, anonymous: Boolean(d.anonymous) }))).toEqual(literal.donations.map(d => ({ ...d, anonymous: Boolean(d.anonymous) })));
    }
    if (literal.createdAt) expect(h?.createdAt).toBe(literal.createdAt);
  });
}
test("unknown campaigns fail closed even with prototype keys", () => {
  expect(campaignHistory("david-mobility")?.raised).toBe(6684);
  expect(campaignHistory("eduardo")).toBeUndefined();
  expect(campaignHistory("toString")).toBeUndefined();
});
test("expanded donation list exposes only the recorded subset, never fabricates the full count", () => {
  render(<CampaignDonations id={expected[0][0]}/>);
  expect(document.querySelectorAll("li")).toHaveLength(6);
  fireEvent.click(screen.getByRole("button"));
  expect(document.querySelectorAll("li")).toHaveLength(7);
  fireEvent.click(screen.getByRole("button"));
  expect(document.querySelectorAll("li")).toHaveLength(6);
});
test("Wyatt donation keeps the original November 8 calendar day across the UTC boundary", () => {
  expect(historicalDate("2026-11-08T20:06:24.000-06:00")).toBe("Nov 8, 2026");
});
