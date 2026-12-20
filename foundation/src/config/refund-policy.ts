// Public policy commitments only; refunds remain handled by support, not automatically issued.
export const refundPolicy = {
  fullRefundConditions: ["campaign_goal_not_reached", "campaign_found_fraudulent"],
  refundPercentage: 100,
  notice: "Your donation is processed through a secure checkout. If the campaign does not reach its goal or is found to be fraudulent, you will receive a full refund.",
} as const;