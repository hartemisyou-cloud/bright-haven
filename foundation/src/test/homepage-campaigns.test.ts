import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";
import { selectHomepageCampaigns } from "@/data/homepage-campaigns";

const importedIds = [
  "support-wyatts-battle-against-terminal-cancer",
  "help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind",
  "NathansBrainTumor",
  "d8j8nn-urgent-support-for-my-second-heart-surgery",

  "get-necessities-for-less-privileged-girls",
  "help-grayson-reach-his-surgery-goal",
  "help-deontae-avoid-being-homeless",
  "help-baby-gio-fight-stage-4-neuroblastoma-cancer",
  "help-keep-victoria-safely-housed",
  "save-the-wookie-grace-connolly-relief-fund",
  "secure-a-safe-home-for-kids-hope-uganda",
  "help-me-walk-again-urgent-spinal-cord-foot-surgery-fund",
  "please-donate-for-lillys-treatment",
  "4tjb7-ayudemos-a-adrian",
  "help-louis-get-treatment-and-keep-a-home",
  "jessicas-journey-to-restore-her-dignity",
  "help-me-recover-from-tragedy-and-rebuild-my-life",
  "support-venus-battle-with-leukemia",
  "8p3y5q-help-mohammed-and-his-family",
  "i-paused-my-dream-to-save-my-mums-life",
  "help-replace-my-prosthetic-leg-before-more-complications",
  "support-talias-healing-journey-after-the-accident",
  "support-andrew-through-treatment-gkw4a",
  "save-life-6kvgb",
  "every-donation-counts-help-save-a-life",
  "from-ruins-to-hope-mahmouds-appeal-for-a-new-beginning",
  "please-help-henry-onofighe-fight-lung-cancer",
  "help-ross-access-critical-cancer-treatment",
  "help-my-children-survive-in-gaza",
  "help-nicole-fight-cancer-as-a-single-mother",
  "help-angel-fight-leukemia-and-get-his-prosthetic-arms",
  "help-atticus-and-athena-start-their-new-life",
];

describe("Homepage imported campaign coverage", () => {
  const selected = selectHomepageCampaigns(campaigns);
  test.each(importedIds)("includes %s without preview truncation", (id) => {
    expect(selected.filter((c) => c.id === id)).toHaveLength(1);
  });
  test("Louis remains immediately after Zach", () => {
    const index = selected.findIndex((c) => c.id === "help-me-recover-from-tragedy-and-rebuild-my-life");
    expect(index).toBeGreaterThanOrEqual(0);
    expect(selected[index + 1]?.id).toBe("help-louis-get-treatment-and-keep-a-home");
  });
});