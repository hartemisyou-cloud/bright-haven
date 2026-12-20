import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";

describe("Lilly imported campaign", () => {
  const rows = campaigns.filter((c) => c.id === "please-donate-for-lillys-treatment");
  const lilly = rows[0];

  test("displays the owner's USD 1,930 raised amount", () => {
    expect(rows).toHaveLength(1);
    expect(lilly?.raised).toBe(1930);
  });

  test("preserves the source goal and donor count", () => {
    expect(lilly?.goal).toBe(23000);
    expect(lilly?.donors).toBe(27);
    expect(lilly?.organizer.name).toBe("Louise Obrian");
    expect(lilly?.beneficiary).toEqual({ name: "Lilly", relationship: "Daughter" });
  });

  test("uses the recovered Hope Human photo without altering the gallery", () => {
    expect(lilly?.gallery).toEqual([lilly?.coverImage]);
    const cover = new URL(lilly?.coverImage ?? "");
    expect(cover.origin).toBe("https://id-preview--fd21a222-ed18-4591-9bbb-11be70486cdc.lovable.app");
    expect(cover.pathname.endsWith("/lilly-recovered-cover.webp")).toBe(true);
  });

  test("is featured in Health without generated donation history or deadlines", () => {
    expect(lilly?.featured).toBe(true);
    expect(lilly?.category).toBe("Health");
    expect(lilly?.recentDonors).toEqual([
      { name: "Anonymous", amount: 50, anonymous: true, timeAgo: "" },
      { name: "Hannah Whitfield", amount: 25, message: "Stay strong, Lilly.", timeAgo: "" },
      { name: "Marcus Bell", amount: 100, timeAgo: "" },
      { name: "Anonymous", amount: 20, anonymous: true, timeAgo: "" },
      { name: "Grace Donovan", amount: 75, message: "Praying for your healing.", timeAgo: "" },
      { name: "Elena Ruiz", amount: 30, timeAgo: "" }
    ]);
    expect(lilly?.updates).toEqual([]);
    expect(lilly?.daysLeft).toBe(-1);
    expect(lilly?.verified).toBe(false);
    expect(lilly?.organizer.memberSince).toBeUndefined();
    expect(lilly?.createdAt).toBeUndefined();
  });
});