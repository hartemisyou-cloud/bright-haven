import { describe, expect, test } from "vitest";
import { formatDonorAmount } from "@/lib/donor-amount";

describe("donor source currency", () => {
  test("never relabels a euro donation as dollars", () => {
    expect(formatDonorAmount({ amount: 59, currency: "EUR" })).toBe("€59 EUR");
  });
  test("never relabels a naira donation as dollars", () => {
    expect(formatDonorAmount({ amount: 68500, currency: "NGN" })).toBe("₦68,500 NGN");
  });
  test("retains existing USD labels", () => {
    expect(formatDonorAmount({ amount: 22.34 })).toBe("$22.34");
    expect(formatDonorAmount({ amount: 50, currency: "USD" })).toBe("$50");
  });
});