import { describe, expect, test } from "vitest";
import { campaigns } from "@/data/mockData";

const recovered = [
  ["support-wyatts-battle-against-terminal-cancer", 4],
  ["help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind", 5],
  ["NathansBrainTumor", 4],
  ["d8j8nn-urgent-support-for-my-second-heart-surgery", 2],
  ["get-necessities-for-less-privileged-girls", 1],
  ["help-grayson-reach-his-surgery-goal", 4],
  ["help-deontae-avoid-being-homeless", 2],
  ["help-baby-gio-fight-stage-4-neuroblastoma-cancer", 2],
  ["help-keep-victoria-safely-housed", 1],
  ["save-the-wookie-grace-connolly-relief-fund", 3],
  ["secure-a-safe-home-for-kids-hope-uganda", 3],
  ["4tjb7-ayudemos-a-adrian", 1],
  ["jessicas-journey-to-restore-her-dignity", 1],
] as const;

describe("recovered campaign media", () => {
  for (const [id, count] of recovered) {
    test(`${id} retains its gallery and serves recovered photos from the owning host`, () => {
      const campaign = campaigns.find((item) => item.id === id);
      expect(campaign).toBeDefined();
      expect(campaign?.gallery).toHaveLength(count);
      for (const url of [campaign?.coverImage, ...(campaign?.gallery ?? []), ...(campaign?.storyImages ?? [])]) {
        expect(url).toBeDefined();
        expect(new URL(url ?? "").origin).toBe("https://id-preview--fd21a222-ed18-4591-9bbb-11be70486cdc.lovable.app");
      }
    });
  }
});