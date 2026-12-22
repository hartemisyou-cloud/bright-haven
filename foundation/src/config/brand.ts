// Centralized brand configuration. Swap logo/name/colors here later.
export const brand = {
  name: "Bright Haven Foundation",
  shortName: "Bright Haven",
  tagline: "Someone is waiting. Your donation can't.",
  mission:
    "We refuse to let families face the impossible alone. Read campaign stories and contact us with questions. Secure checkout · SSL encrypted.",
  ein: "EIN: 00-0000000",
  supportEmail: "contact@brighthavenfoundation.org",
  // Canonical production origin (no trailing slash). Drives canonical, og:url,
  // og:image, JSON-LD and sitemap URLs.
  domain: "https://www.brighthavenfoundation.org",
  legal: {
    entity: "Bright Haven Foundation, Inc.",
    entityType: "Delaware nonprofit corporation",
    taxStatus: "501(c)(3) public charity",
    address: {
      line1: "1209 Orange Street",
      line2: "Suite 200",
      city: "Wilmington",
      state: "DE",
      zip: "19801",
      country: "United States",
    },
    governingState: "Delaware",
    disputeVenue: "New Castle County, Delaware",
    privacyEmail: "contact@brighthavenfoundation.org",
    legalEmail: "contact@brighthavenfoundation.org",
    refundsEmail: "contact@brighthavenfoundation.org",
    trustEmail: "contact@brighthavenfoundation.org",
    dmcaEmail: "contact@brighthavenfoundation.org",
  },
  social: {
    instagram: "https://instagram.com/",
  },
} as const;
