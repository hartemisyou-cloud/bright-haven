// Donation amount helpers. Checkout is created only via POST /api/create-checkout-session;
// there is no legacy/external checkout fallback.

export const DONATION_PRESETS = [20, 30, 50, 100, 250, 500] as const;

export function donationPresetsFor(_campaignId?: string): readonly number[] {
  return DONATION_PRESETS;
}

export function minDonationFor(_campaignId?: string): number {
  return 5;
}

// Legacy key written by the removed demo checkout; still cleared on return pages
// so no stale donor data lingers in sessionStorage.
const PENDING_KEY = "pending_donation";

export function clearPendingDonation() {
  try {
    sessionStorage.removeItem(PENDING_KEY);
  } catch {
    /* ignore */
  }
}

