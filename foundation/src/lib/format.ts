// Shared locale-aware formatters. Use these everywhere numbers or currency
// are rendered to keep punctuation consistent (e.g. "2,340 donors", "$145,600").

export function fmtNumber(n: number): string {
  return Number.isFinite(n) ? n.toLocaleString("en-US") : "0";
}

export function fmtUSD(n: number, opts: { cents?: boolean } = {}): string {
  const v = Number.isFinite(n) ? n : 0;
  return v.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: opts.cents ? 2 : 0,
    maximumFractionDigits: opts.cents ? 2 : 0,
  });
}
