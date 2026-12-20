import { expect, test } from "vitest";
import { publicCampaigns } from "@/data/public-campaigns";
import { campaigns } from "@/data/mockData";
import { campaignNarrativeSource, publicNarrativeParagraphs } from "@/data/campaign-narrative";

test("Georgina's conflicting $20,000 and $5,000 targets are omitted while her surgery account is retained", () => {
  const story = publicCampaigns.find((c) => c.id === "d8j8nn-urgent-support-for-my-second-heart-surgery")?.story.join(" ") ?? "";
  expect(story).toContain("severe valve leakage");
  expect(story).not.toMatch(/\$20,000|\$5,000/);
});
test("Mum's £25,000 target and historic receipts are omitted without changing the archive", () => {
  const id = "i-paused-my-dream-to-save-my-mums-life";
  const story = publicCampaigns.find((c) => c.id === id)?.story.join(" ") ?? "";
  expect(story).toContain("kidney failure");
  expect(story).not.toMatch(/£25,000|donation received|everyone who has donated|funds currently available/);
  expect(campaigns.find((c) => c.id === id)?.story.join(" ")).toContain("£25,000");
});
test("Victoria's and Deontae's described uses are organizer purposes rather than site transfer promises", () => {
  for (const [id, purpose] of [["help-keep-victoria-safely-housed", "covering rent"], ["help-deontae-avoid-being-homeless", "housing, moving logistics"]]) {
    const story = publicCampaigns.find((c) => c.id === id)?.story.join(" ") ?? "";
    expect(story).toContain(purpose);
    expect(story).toContain("organizer describes the intended use");
    expect(story).not.toMatch(/The funds raised will go|these funds will be used/);
  }
});
test("receipt/target suppression preserves unrelated documented medical costs", () => {
  expect(publicNarrativeParagraphs(["Treatment costs $50,000. Our goal is $20,000. Donations received helped us."])).toEqual(["Treatment costs $50,000."]);
});
test("source URLs come from explicit notes only, never inferred from a campaign ID", () => {
  expect(campaignNarrativeSource("help-keep-victoria-safely-housed")).toBe("https://www.gofundme.com/f/help-keep-victoria-safely-housed");
  expect(campaignNarrativeSource("4tjb7-ayudemos-a-adrian")).toBe("https://www.gofundme.com/f/4tjb7-ayudemos-a-adrian");
  expect(campaignNarrativeSource("please-donate-for-lillys-treatment")).toBeUndefined();
  expect(campaignNarrativeSource("unknown-campaign")).toBeUndefined();
});