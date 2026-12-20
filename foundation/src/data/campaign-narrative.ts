/** Only explicit campaign URLs recorded in source notes; no financial provenance is inferred. */
const sourceUrls: Record<string, string> = {
  "support-wyatts-battle-against-terminal-cancer": "https://www.gofundme.com/f/support-wyatts-battle-against-terminal-cancer",
  "help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind": "https://www.gofundme.com/f/help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind",
  NathansBrainTumor: "https://www.gofundme.com/f/NathansBrainTumor",
  "d8j8nn-urgent-support-for-my-second-heart-surgery": "https://www.gofundme.com/f/d8j8nn-urgent-support-for-my-second-heart-surgery",
  "get-necessities-for-less-privileged-girls": "https://www.gofundme.com/f/get-necessities-for-less-privileged-girls",
  "help-grayson-reach-his-surgery-goal": "https://www.gofundme.com/f/help-grayson-reach-his-surgery-goal",
  "help-deontae-avoid-being-homeless": "https://www.gofundme.com/f/help-deontae-avoid-being-homeless",
  "help-baby-gio-fight-stage-4-neuroblastoma-cancer": "https://www.gofundme.com/f/help-baby-gio-fight-stage-4-neuroblastoma-cancer",
  "help-keep-victoria-safely-housed": "https://www.gofundme.com/f/help-keep-victoria-safely-housed",
  "save-the-wookie-grace-connolly-relief-fund": "https://www.gofundme.com/f/save-the-wookie-grace-connolly-relief-fund",
  "secure-a-safe-home-for-kids-hope-uganda": "https://www.gofundme.com/f/secure-a-safe-home-for-kids-hope-uganda",
  "help-me-walk-again-urgent-spinal-cord-foot-surgery-fund": "https://www.oncrowdr.com/explore/c/help-me-walk-again-urgent-spinal-cord-foot-surgery-fund",
  "4tjb7-ayudemos-a-adrian": "https://www.gofundme.com/f/4tjb7-ayudemos-a-adrian",
  "help-louis-get-treatment-and-keep-a-home": "https://www.paypal.com/pools/c/9trhrBRigW",
  "jessicas-journey-to-restore-her-dignity": "https://www.gofundme.com/f/jessicas-journey-to-restore-her-dignity",
  "help-me-recover-from-tragedy-and-rebuild-my-life": "https://chuffed.org/project/204821-help-me-recover-from-tragedy-and-rebuild-my-life",
  "help-replace-my-prosthetic-leg-before-more-complications": "https://www.gofundme.com/f/help-replace-my-prosthetic-leg-before-more-complications",
  "support-talias-healing-journey-after-the-accident": "https://www.gofundme.com/f/support-talias-healing-journey-after-the-accident",
};

export function campaignNarrativeSource(id: string): string | undefined {
  return sourceUrls[id];
}

export function publicNarrativeParagraphs(story: string[]): string[] {
  return story.flatMap((paragraph) => {
    // Suppress historical receipts and original fundraising targets, not documented medical costs.
    const sentences = paragraph.split(/(?<=[.!?])\s+/);
    const retained = sentences.filter((s) => !/100%.*(?:donations|go).*directly|funds raised have already|donations? (?:already )?received|receiving donations|everyone who has donated|donations are securing|every penny that's donated|funds currently available|(?:goal|milestone|fundraising target).*[£$€]\s*\d|[£$€]\s*\d.*(?:goal|milestone|fundraising target)/i.test(s));
    const text = retained.join(" ")
      .replace(/The funds raised will go toward/g, "The organizer describes the intended use as")
      .replace(/these funds will be used to cover/g, "the organizer describes the intended use as covering")
      .replace(/Every donation—no matter the amount—will go directly and exclusively/g, "Contributions are requested")
      .replace(/Every donation will go directly toward supporting Grace/g, "Contributions are requested to support Grace");
    return text.trim() ? [text] : [];
  });
}