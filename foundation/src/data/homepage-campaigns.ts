import type { PublicCampaign as Campaign } from "@/data/public-campaigns";

/** Owner-imported campaigns and existing homepage priorities, in display order. */
export const HOME_PRIORITY_IDS = [
  "livia",
  "support-wyatts-battle-against-terminal-cancer",
  "help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind",
  "NathansBrainTumor",
  "d8j8nn-urgent-support-for-my-second-heart-surgery",

  "get-necessities-for-less-privileged-girls",
  "help-grayson-reach-his-surgery-goal",
  "help-deontae-avoid-being-homeless",
  "help-baby-gio-fight-stage-4-neuroblastoma-cancer",
  "help-keep-victoria-safely-housed",
  "please-donate-for-lillys-treatment",
  "4tjb7-ayudemos-a-adrian",
  "support-melissas-fight-against-cancer",
  "jessicas-journey-to-restore-her-dignity",
  "help-me-recover-from-tragedy-and-rebuild-my-life",
  "help-louis-get-treatment-and-keep-a-home",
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
  "save-the-wookie-grace-connolly-relief-fund",
  "secure-a-safe-home-for-kids-hope-uganda",
  "help-me-walk-again-urgent-spinal-cord-foot-surgery-fund",
  "help-my-children-survive-in-gaza",
  "help-nicole-fight-cancer-as-a-single-mother",
  "help-angel-fight-leukemia-and-get-his-prosthetic-arms",
  "help-atticus-and-athena-start-their-new-life",
  "nepal-floods-emergency-relief-for-families-and-children",
  "redeemers-hope-orphanage-uganda",
  "help-lilah-fight-rare-brain-cancer",
  "help-samuel-with-his-amc-treatment",
  "help-charmaine-after-her-ex-husband-set-her-on-fire",
  "urgent-help-for-noras-aggressive-facial-cancer",
  "ayuda-a-ollie-a-luchar-contra-su-tumor-cerebral",
  "help-ollie-fight-his-brain-tumor",
  "help-jazlyns-baby-boy-fight-cystic-fibrosis",
  "help-robert-afford-scleral-lenses-and-eye-surgery",
  "help-support-isla-and-her-family",
  "help-joyce-urgent-jaw-tumour-surgery",
  "hope-for-baby-axels-journey",
  "help-namulisa-live-with-eye-cancer",
];

export function homepagePriorityRank(id: string): number {
  const rank = HOME_PRIORITY_IDS.indexOf(id);
  return rank < 0 ? HOME_PRIORITY_IDS.length : rank;
}

/** No fixed-size cap: every owner-imported campaign must remain discoverable. */
export function selectHomepageCampaigns(campaigns: readonly Campaign[]): Campaign[] {
  return campaigns
    .filter((c) => HOME_PRIORITY_IDS.includes(c.id) || c.featured)
    .sort((a, b) => homepagePriorityRank(a.id) - homepagePriorityRank(b.id));
}