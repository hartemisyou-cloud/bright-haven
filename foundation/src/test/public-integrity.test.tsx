import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { campaigns, type Campaign } from "@/data/mockData";
import { toPublicCampaign } from "@/data/public-campaigns";
import { selectHomepageCampaigns } from "@/data/homepage-campaigns";
import { CampaignImage } from "@/components/site/CampaignImage";
import { campaignSocialImage } from "@/lib/campaign-media";
import mediaManifest from "../../docs/recovered-media-integrity.json";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const fixture = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));
vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options, useLoaderData: () => fixture.current, useSearch: () => ({}) }),
  Link: ({ children, to, params, ...props }: { children: React.ReactNode; to: string; params?: { id: string } }) =>
    <a href={params ? `/campaigns/${params.id}` : to} {...props}>{children}</a>,
  notFound: () => new Error("not found"),
  useNavigate: () => () => {},
}));
vi.mock("@/components/site/SiteLayout", () => ({ SiteLayout: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));
vi.mock("embla-carousel-react", () => ({ default: () => [() => {}, undefined] }));
vi.mock("@/lib/meta-pixel", () => ({ trackMeta: vi.fn() }));
vi.mock("@/lib/attribution", () => ({ getAttribution: () => ({ utm_source: "fixture", utm_campaign: "simulated" }), captureAttribution: vi.fn() }));
import { CampaignCard } from "@/components/site/CampaignCard";
import { DonationSheet } from "@/components/site/DonationSheet";
import { Home } from "@/routes/index";
import { CampaignDetail } from "@/routes/campaigns.$id";
import { MostLoved } from "@/routes/most-loved";
import { publicCampaigns } from "@/data/public-campaigns";

const synthetic: Campaign = {
  ...campaigns[0],
  raised: 987654321, goal: 876543210, donors: 765432109, hearts: 654321098,
  daysLeft: 543210987, verified: true, status: "funded",
  updates: [{ date: "2026-01-01", title: "SYNTHETIC_UPDATE", body: "SYNTHETIC_UPDATE_BODY" }],
  recentDonors: [{ name: "SYNTHETIC_DONOR", amount: 321098765, timeAgo: "just now", message: "SYNTHETIC_MESSAGE" }],
  organizer: { ...campaigns[0].organizer, memberSince: "SYNTHETIC_MEMBERSHIP", campaignsCreated: 432109876 },
};

function assertNoSyntheticFacts() {
  const content = document.body.textContent ?? "";
  for (const marker of ["SYNTHETIC_DONOR", "SYNTHETIC_MESSAGE", "SYNTHETIC_UPDATE", "SYNTHETIC_MEMBERSHIP", "987,654,321", "876,543,210", "765,432,109", "654,321,098", "543210987", "321,098,765"]) {
    expect(content).not.toContain(marker);
  }
}

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("External network forbidden in this test")));
  fixture.current = toPublicCampaign(synthetic) as unknown as Record<string, unknown>;
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe("public campaign facts fail closed", () => {
  test("allowlist never reads legacy financial/history fields, even when they throw", () => {
    const input = { ...synthetic };
    for (const key of ["raised", "goal", "donors", "recentDonors", "updates", "verified", "daysLeft", "hearts", "status", "createdAt", "loved"]) {
      Object.defineProperty(input, key, { get: () => { throw new Error(`Forbidden read: ${key}`); } });
    }
    const result = toPublicCampaign(input);
    expect(Object.keys(result)).not.toEqual(expect.arrayContaining(["raised", "donors"]));
    expect(result.organizer).not.toHaveProperty("memberSince");
    expect(result).not.toHaveProperty("goal");
  });
  test("home does not show synthetic donor/financial facts or David's hardcoded totals", () => {
    const previous = publicCampaigns[0];
    publicCampaigns[0] = synthetic;
    try { render(<Home />); assertNoSyntheticFacts(); }
    finally { publicCampaigns[0] = previous; }
  });
  test("card ignores even an unsanitized synthetic fixture", () => {
    render(<CampaignCard c={synthetic} />); assertNoSyntheticFacts();
  });
  test("campaign desktop/mobile markup never displays synthetic facts", () => {
    fixture.current = synthetic as unknown as Record<string, unknown>;
    render(<CampaignDetail />); assertNoSyntheticFacts();
    expect(document.body.textContent).not.toContain("Fully funded");
  });
  test("drawer contains only the selected donation amount, not campaign totals/history", () => {
    render(<DonationSheet open onOpenChange={() => {}} campaignId={synthetic.id} campaignTitle={synthetic.title} campaignThumb={synthetic.coverImage} initialAmount={50} {...{ raised: synthetic.raised, goal: synthetic.goal }} />);
    assertNoSyntheticFacts();
    expect(screen.getByRole("button", { name: /Donate \$50/ })).toBeEnabled();
  });
  test("ranking does not aggregate synthetic likes or funding", () => {
    const previous = publicCampaigns[0]; publicCampaigns[0] = synthetic;
    try { render(<MostLoved />); assertNoSyntheticFacts(); } finally { publicCampaigns[0] = previous; }
  });
  test("homepage eligibility and order are independent of financial/history values", () => {
    const initial = selectHomepageCampaigns(campaigns).map((c) => c.id);
    const changed = campaigns.map((c) => ({ ...c, raised: 999999999, donors: 999999999, hearts: 999999999, daysLeft: 1, verified: true }));
    expect(selectHomepageCampaigns(changed).map((c) => c.id)).toEqual(initial);
  });
});

describe("campaign photos", () => {
  test("valid photo stays an image after loading", () => {
    render(<CampaignImage src="/images/valid-fixture.jpg" alt="Fixture photo" />);
    const image = screen.getByRole("img", { name: "Fixture photo" }); fireEvent.load(image);
    expect(image).toHaveAttribute("src", "/images/valid-fixture.jpg");
  });
  test("missing src is an accessible fallback, never an empty URL request", () => {
    render(<CampaignImage alt="Organizer" />);
    expect(screen.getByRole("img", { name: "Organizer — photo unavailable" }).tagName).toBe("DIV");
  });
  test("known unavailable host is skipped without an image request", () => {
    render(<CampaignImage src="https://hopeful-campaigns-hub.lovable.app/lost.jpg" alt="Lost" />);
    expect(screen.getByRole("img", { name: "Lost — photo unavailable" }).tagName).toBe("DIV");
  });
  test("failed URLs become fallback across mounted instances and later mounts", async () => {
    const url = "/images/error-fixture.jpg";
    render(<><CampaignImage src={url} alt="Cover" /><CampaignImage src={url} alt="Gallery" /></>);
    fireEvent.error(screen.getByRole("img", { name: "Cover" }));
    await waitFor(() => expect(screen.getByRole("img", { name: "Gallery — photo unavailable" }).tagName).toBe("DIV"));
    cleanup(); render(<CampaignImage src={url} alt="Drawer" />);
    expect(screen.getByRole("img", { name: "Drawer — photo unavailable" }).tagName).toBe("DIV");
  });
  test("social previews omit absent/dead URLs and retain recovered absolute covers", () => {
    expect(campaignSocialImage(undefined)).toEqual([]);
    expect(campaignSocialImage("https://hopeful-campaigns-hub.lovable.app/lost.jpg")).toEqual([]);
    expect(campaignSocialImage(synthetic.coverImage)[0]?.content).toBe(synthetic.coverImage);
  });
  test("all 39 recovered pointers remain byte-identical", () => {
    expect(mediaManifest).toHaveLength(39);
    for (const item of mediaManifest) expect(createHash("sha256").update(readFileSync(item.file)).digest("hex")).toBe(item.sha256);
  });
});