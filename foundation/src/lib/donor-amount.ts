import type { Donor } from "@/data/mockData";

/** Preserve source currency unless an explicit documented USD conversion is requested. */
export function formatDonorAmount(donor: Pick<Donor, "amount" | "currency" | "displayUsdRate">): string {
  if (donor.currency && donor.currency !== "USD" && donor.displayUsdRate !== undefined && Number.isFinite(donor.displayUsdRate) && donor.displayUsdRate > 0) {
    return `$${(Math.round(donor.amount * donor.displayUsdRate * 100) / 100).toFixed(2)}`;
  }
  if (donor.currency === "NGN") return `₦${donor.amount.toLocaleString("en-US")} NGN`;
  if (donor.currency === "EUR") return `€${donor.amount.toLocaleString("en-US")} EUR`;
  return `$${donor.amount}`;
}