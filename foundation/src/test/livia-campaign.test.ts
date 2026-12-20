import { expect, test } from "vitest";
import { publicCampaigns } from "@/data/public-campaigns";
import { campaignHistory } from "@/data/gofundme-history";
import { preservedDonations } from "@/data/preserved-donations";

const id = "livia";

test("Livia keeps the source title, organizer, beneficiary and five photos", () => {
  const c = publicCampaigns.find((x) => x.id === id);
  expect(c?.title).toBe("Help Livia Through Stage 4 Pancreatic Cancer");
  expect(c?.organizer.name).toBe("David");
  expect(c?.beneficiary?.name).toBe("Livia");
  expect(c?.story).toHaveLength(23);
  expect(c?.gallery).toHaveLength(4);
  expect(c?.coverImage).toContain("livia-garden.webp");
  expect(c?.storyImages).toHaveLength(2);
});

test("Livia keeps the source totals and the six published donations", () => {
  expect(campaignHistory(id)).toMatchObject({ raised: 4943, goal: 68000, donationCount: 13, currency: "USD" });
  expect(preservedDonations(id).map((d) => [d.name, d.amount])).toEqual([
    ["Emily Carter", 250], ["James Anderson", 50], ["Olivia Bennett", 30],
    ["Michael Thompson", 100], ["Sarah Mitchell", 20], ["William Parker", 500],
  ]);
  expect(preservedDonations(id).every((d) => d.message)).toBe(true);
});
