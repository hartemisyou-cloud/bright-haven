import { afterEach, expect, test } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { preservedDonationCatalog, preservedDonations } from "@/data/preserved-donations";
import { CampaignDonations, CampaignProgress } from "@/components/site/CampaignHistory";
import { gofundmeHistory } from "@/data/gofundme-history";
afterEach(cleanup);
test("restores only the 243 literal backup rows across 39 additional campaigns", () => {
  expect(preservedDonationCatalog).toEqual(JSON.parse(readFileSync("docs/preserved-backup-donations.json", "utf8")));
  expect(Object.keys(preservedDonationCatalog)).toHaveLength(39);
  expect(Object.values(preservedDonationCatalog).flat()).toHaveLength(243);
  for (const rows of Object.values(preservedDonationCatalog)) for (const row of rows) {
    expect(row).not.toHaveProperty("message");
    expect(row).not.toHaveProperty("timeAgo");
  }
  expect(preservedDonations("toString")).toEqual([]);
  expect(preservedDonations("eduardo")).toEqual([]);
  expect(Object.values(gofundmeHistory).flatMap(h => h.donations)).toHaveLength(104);
});
test("Henry restores the seven exact amounts and names with owner-confirmed totals $5,850 of $10,000 and 412 donations", () => {
  const id = "please-help-henry-onofighe-fight-lung-cancer";
  const rows = preservedDonations(id);
  expect(rows.map(d => d.amount)).toEqual([49,24,13,35,33,33,49]);
  expect(rows.map(d => d.name)).toEqual(["Anonymous","Anonymous","Nneoma Abatulu","Jade Chamberlain-Trail","Imisioluwa Ajibola","Anita Elizar","Azeez Salu"]);
  expect(rows.every(d => d.currency === "USD" && !d.donatedAt)).toBe(true);
  render(<><CampaignDonations id={id}/><CampaignProgress id={id}/></>);
  expect(document.querySelectorAll("li")).toHaveLength(6);
  fireEvent.click(screen.getByRole("button"));
  expect(document.querySelectorAll("li")).toHaveLength(7);
  expect(screen.getByText("Azeez Salu")).toBeTruthy();
  expect(document.querySelector("time")).toBeNull();
  expect(document.querySelector("[data-campaign-history]")?.textContent).toContain("$5,850");
  expect(screen.getAllByText(/412/).length).toBeGreaterThan(0);
});