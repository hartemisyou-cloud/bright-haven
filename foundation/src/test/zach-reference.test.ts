import { expect, test } from "vitest";
import { publicCampaigns } from "@/data/public-campaigns";
import { campaignHistory } from "@/data/gofundme-history";
import { preservedDonations } from "@/data/preserved-donations";

const id = "help-me-recover-from-tragedy-and-rebuild-my-life";

test("Zach retains the five original paragraphs and both reference gallery positions", () => {
  const campaign = publicCampaigns.find(c => c.id === id);
  expect(campaign?.story).toHaveLength(5);
  expect(campaign?.gallery).toHaveLength(2);
  expect(campaign?.gallery[0]).toBe(campaign?.coverImage);
  expect(campaign?.coverImage).toContain("zach-restored-cover.png");
  expect(campaign?.organizer.avatar).toBe(campaign?.coverImage);
  expect(campaign?.gallery[1]).toContain("zach-hospital-gallery.png");
  expect(campaign?.organizer.name).toBe("Zach Gulini");
});

test("Zach retains exact reference totals, eight literal donations and the valid original creation timestamp", () => {
  expect(campaignHistory(id)).toMatchObject({ raised: 6179.91, goal: 20000, donationCount: 212, currency: "USD", createdAt: "2026-10-03T12:12:00Z" });
  expect(preservedDonations(id).map(d => [d.name, d.amount])).toEqual([
    ["Anonymous", 5], ["Anonymous", 10], ["Eric Ramirez", 11], ["Nia Fuller", 10],
    ["Anonymous", 10], ["Nicole Johnson", 10], ["Shelby Wells", 50], ["Brandon Danzy", 20],
  ]);
});

test("Zach's owner-confirmed count remains 212 even with an empty partial history list", () => {
  const history = campaignHistory(id);
  expect(history?.donations).toHaveLength(0);
  expect(history?.donationCount).toBe(212);
});