import "@testing-library/jest-dom/vitest";

// Fixed test-mode Stripe key so mode-consistency checks have a deterministic baseline.
process.env["STRIPE_SECRET_KEY"] =
  process.env["STRIPE_SECRET_KEY"] ?? "sk_test_suite_default";

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});
