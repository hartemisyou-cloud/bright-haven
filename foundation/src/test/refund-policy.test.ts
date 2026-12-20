import { expect, test } from "vitest";
import { refundPolicy } from "@/config/refund-policy";

test("unmet campaign goals qualify for a full refund", () => {
  expect(refundPolicy.fullRefundConditions).toContain("campaign_goal_not_reached");
  expect(refundPolicy.refundPercentage).toBe(100);
});

test("campaigns found fraudulent qualify for a full refund", () => {
  expect(refundPolicy.fullRefundConditions).toContain("campaign_found_fraudulent");
  expect(refundPolicy.refundPercentage).toBe(100);
});