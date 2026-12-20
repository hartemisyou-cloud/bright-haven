import { describe, expect, test, vi } from "vitest";
import { readFileSync } from "node:fs";
import { campaigns } from "@/data/mockData";
import { isUnavailableCampaignImage, campaignSocialImage } from "@/lib/campaign-media";
import { purgeStaleClientCaches, BUILD_ID } from "@/lib/cache-buster";
import { applyCached } from "@/i18n/engine";
import manifest from "../../docs/remaining-media-recovery.json";

const host = "https://id-preview--fd21a222-ed18-4591-9bbb-11be70486cdc.lovable.app";
describe("remaining original media recovery", () => {
  test("16 originals retain exact recorded sizes and 11 source replacements are stored separately from legacy provenance", () => {
    expect(manifest).toHaveLength(27);
    expect(manifest.filter((x) => x.kind === "size-compatible original")).toHaveLength(16);
    expect(manifest.filter((x) => x.kind === "same-campaign source replacement")).toHaveLength(11);
    for (const item of manifest) {
      const pointer = JSON.parse(readFileSync(item.pointer_file, "utf8"));
      expect(pointer).toEqual(item.new_pointer);
      expect(pointer.content_type).toMatch(/^image\//);
      expect(pointer.size).toBe(item.size);
      if ("expected_size" in item) expect(pointer.size).toBe(item.expected_size);
      expect(pointer.project_id).not.toBe(item.previous_pointer.project_id);
    }
  });
  for (const [id, prefix, count] of [
    ["help-replace-my-prosthetic-leg-before-more-complications", "prosthetic-leg", 2],
    ["support-talias-healing-journey-after-the-accident", "talia", 5],
  ] as const) {
    test(`${prefix} keeps cover, gallery and organizer in corresponding positions`, () => {
      const c = campaigns.find((x) => x.id === id);
      const url = (file: string) => host + manifest.find((x) => x.file === file)?.new_pointer.url;
      expect(c?.coverImage).toBe(url(`${prefix}-cover.jpg`));
      expect(c?.gallery).toEqual([url(`${prefix}-cover.jpg`), ...Array.from({ length: count }, (_, i) => url(`${prefix}-${i + 1}.jpg`))]);
      expect(c?.organizer.avatar).toBe(url(`${prefix}-organizer.jpg`));
    });
  }
  test("only the three still-unrecoverable objects retain active legacy references after Zach's cover recovery", () => {
    const media = campaigns.flatMap((c) => [c.coverImage, ...c.gallery, ...(c.storyImages ?? []), c.organizer.avatar]);
    const dead = [...new Set(media.filter((u) => u?.includes("hopeful-campaigns-hub")))];
    expect(dead.map((u) => u.split("/").at(-1)).sort()).toEqual(["louis-cover.png", "save-life-cover.jpg", "wyatt-cover.png"]);
    for (const u of dead) { expect(isUnavailableCampaignImage(u)).toBe(true); expect(campaignSocialImage(u)).toEqual([]); }
  });
});

test("stale translations for every language are discarded without clearing attribution or language preference", async () => {
  localStorage.clear();
  localStorage.setItem("hu-lang", "pt");
  localStorage.setItem("hu_attribution", "fixture-attribution");
  localStorage.setItem("hu-build-id", "2026-11-12-public-integrity");
  for (const prefix of ["fh-i18n", "hu-i18n4", "hu-i18n5", "hu-i18n6"]) localStorage.setItem(`${prefix}-pt`, '{"original":"stale"}');
  vi.stubGlobal("caches", { keys: async () => ["old-static"], delete: vi.fn().mockResolvedValue(true) });
  await purgeStaleClientCaches();
  expect(Object.keys(localStorage).filter((k) => /i18n/.test(k))).toEqual([]);
  expect(localStorage.getItem("hu_attribution")).toBe("fixture-attribution");
  expect(localStorage.getItem("hu-lang")).toBe("pt");
  expect(localStorage.getItem("hu-build-id")).toBe(BUILD_ID);
  expect(caches.delete).toHaveBeenCalledWith("old-static");
  vi.unstubAllGlobals();
  localStorage.clear();
});

test("translation cache cannot modify protected footer disclosures", () => {
  localStorage.setItem("hu-i18n6-pt", JSON.stringify({ "Payments through Stripe": "POISONED_TRANSFER_PROMISE" }));
  document.body.innerHTML = '<footer><p data-no-translate>Payments through Stripe</p></footer>';
  applyCached("pt");
  expect(document.querySelector("footer p")?.textContent).toBe("Payments through Stripe");
  document.body.innerHTML = "";
  localStorage.clear();
});