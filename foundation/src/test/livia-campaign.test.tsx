import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { publicCampaigns } from "@/data/public-campaigns";
import { selectHomepageCampaigns } from "@/data/homepage-campaigns";
import { campaignHistory, donationHighlights } from "@/data/gofundme-history";
import { CampaignDonations, CampaignProgress } from "@/components/site/CampaignHistory";
import cover from "@/assets/livia-hospital-chemotherapy.webp.asset.json";

describe("Livia literal Free Wings import", () => {
  test("registers a single English campaign on the homepage with the indicated photo first", () => {
    const rows = publicCampaigns.filter(c => c.id === "livia");
    expect(rows).toHaveLength(1);
    const c = rows[0];
    expect(c?.lang).toBe("en");
    expect(c?.story).toHaveLength(23);
    expect(c?.coverImage).toContain(cover.url);
    expect(c?.gallery[0]).toBe(c?.coverImage);
    expect(c?.gallery).toHaveLength(5);
    expect(selectHomepageCampaigns(publicCampaigns).filter(c => c.id === "livia")).toHaveLength(1);
  });

  test("retains all 13 original names, amounts, dates and comments without generated normalization", () => {
    const doc = readFileSync("docs/livia-source.md", "utf8");
    const fixture = JSON.parse(doc.split("```json\n")[1]?.split("\n```")[0] ?? "[]") as Array<{ name: string; amountCents: number; confirmedAt: string; comment: string }>;
    expect(fixture).toHaveLength(13);
    expect(campaignHistory("livia")?.donations).toEqual(fixture.map(d => ({
      name: d.name, amount: d.amountCents / 100, currency: "USD", donatedAt: d.confirmedAt, message: d.comment,
    })));
  });

  test("keeps the published aggregate independent from the visible donor amounts and omits invented creation dates", () => {
    const h = campaignHistory("livia");
    expect(h).toMatchObject({ platform: "Free Wings Foundation", raised: 4943, goal: 68000, donationCount: 13 });
    expect(h?.donations.reduce((sum, d) => sum + d.amount, 0)).toBe(1480);
    expect(h?.createdAt).toBeUndefined();
    expect(donationHighlights(h?.donations ?? []).largest?.name).toBe("William Parker");
    expect(donationHighlights(h?.donations ?? []).latest?.name).toBe("Emily Carter");
  });

  test("shows published totals and expands to all 13 copied comments", () => {
    render(<><CampaignProgress id="livia" /><CampaignDonations id="livia" /></>);
    expect(screen.getByText("$4,943")).toBeInTheDocument();
    expect(screen.getByText("raised · goal $68,000")).toBeInTheDocument();
    expect(screen.getByText("13 people already gave")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "See all 13 donations" }));
    expect(screen.getByText("Lauren Phillips")).toBeInTheDocument();
    expect(screen.getByText(/Keeping your family in my thoughts and hoping kindness/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show less" })).toBeInTheDocument();
  });
});