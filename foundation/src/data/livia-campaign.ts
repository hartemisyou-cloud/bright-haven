import type { PublicCampaign } from "./public-campaigns";
import type { CampaignHistory } from "./gofundme-history";
import chemotherapy from "@/assets/livia-hospital-chemotherapy.webp.asset.json";
import garden from "@/assets/livia-garden.webp.asset.json";
import outdoors from "@/assets/livia-outdoors.webp.asset.json";
import care from "@/assets/livia-hospital-care.webp.asset.json";
import infusion from "@/assets/livia-hospital-infusion.webp.asset.json";

// Keep media reachable on external deployments, too, using the owning project host.
const mediaUrl = (asset: { url: string }) => new URL(asset.url, "https://id-preview--be3eb6e2-c509-41cb-97a2-6c727b30597f.lovable.app").href;
const cover = mediaUrl(chemotherapy);

/** Fixed source import; no generated donors, dates, messages, or payment state. */
export const liviaCampaign: PublicCampaign = {
  id: "livia",
  title: "Help Livia Through Stage 4 Pancreatic Cancer",
  excerpt: "Imagine hearing that someone you love has Stage 4 pancreatic cancer. Suddenly, the future you once dreamed of becomes filled with fear, uncertainty, and heartbreaking questions.",
  story: [
  "Please Help Livia Fight Stage 4 Pancreatic Cancer",
  "Imagine hearing that someone you love has Stage 4 pancreatic cancer. Suddenly, the future you once dreamed of becomes filled with fear, uncertainty, and heartbreaking questions.",
  "For Livia and their family, this is the devastating reality they are facing.",
  "A diagnosis of Stage 4 pancreatic cancer has changed everything.",
  "The simple things that once brought happiness — waking up beside loved ones, sharing a meal, laughing together, and making plans for tomorrow — have become more precious than ever.",
  "Because when someone you love is facing advanced cancer, you realize just how much every single moment matters.",
  "And while Livia faces this serious illness, their family is struggling with another painful reality: the overwhelming financial burden of medical care.",
  "Imagine watching someone you love go through cancer treatment while worrying about how to afford the next medical bill.",
  "The appointments, medications, treatment-related expenses, and everyday necessities can quickly become more than one family can manage alone.",
  "Their greatest wish is simple: to spend less time worrying about money and more time focusing on care, comfort, and being together.",
  "They are not asking for luxuries. They are asking for help during one of the most difficult moments a family can ever experience.",
  "And that is why we are reaching out to you today.",
  "Your kindness could make a difference.",
  "Your donation can help ease the financial pressure of cancer treatment and give this family much-needed support.",
  "Whether you can give $20, $50, $100, or any amount, your generosity can help them face the challenges ahead.",
  "You may not be able to take away the cancer. But you can help take away some of the financial worry, fear, and loneliness that comes with facing it.",
  "Behind this fundraiser is a real human life. Someone who deserves compassion. Someone who deserves dignity. Someone whose family desperately wants more moments together.",
  "Please, don't let this family face such a heartbreaking journey without support.",
  "If you can donate today, your contribution can help make an incredibly difficult time a little more manageable.",
  "And if you cannot donate, please share this story. Someone who sees it may be able to help.",
  "Every donation matters. Every act of kindness matters. Every moment of support matters.",
  "Please donate today. Help Livia receive the care, comfort, and support they need.",
  "From the bottom of our hearts, thank you for your kindness, your prayers, and your compassion."
],
  category: "Health",
  coverImage: cover,
  gallery: [chemotherapy, garden, outdoors, care, infusion].map(mediaUrl),
  storyImages: [chemotherapy, care, infusion].map(mediaUrl),
  organizer: { name: "David", avatar: cover, location: "" },
  beneficiary: { name: "Livia", relationship: "Beneficiary" },
  featured: true,
  lang: "en",
};

/** Public Free Wings snapshot; independent from donations made through this site's checkout. */
export const liviaHistory: CampaignHistory = {
  platform: "Free Wings Foundation",
  recordedAt: "2026-12-31",
  sourceUrl: "https://www.freewingsfoundation.org/campaigns/livia",
  sourceDoc: "docs/livia-source.md",
  currency: "USD",
  raised: 4943,
  goal: 68000,
  donationCount: 13,
  donations: [
  {
    "name": "Emily Carter",
    "amount": 250.0,
    "currency": "USD",
    "donatedAt": "2026-11-06",
    "message": "Sending strength and love to this family. I hope this helps ease the burden of cancer treatment."
  },
  {
    "name": "James Anderson",
    "amount": 50.0,
    "currency": "USD",
    "donatedAt": "2026-11-06",
    "message": "No one should have to face such a difficult diagnosis alone. Keeping your family in my prayers."
  },
  {
    "name": "Olivia Bennett",
    "amount": 30.0,
    "currency": "USD",
    "donatedAt": "2026-11-06",
    "message": "I hope this small contribution brings some comfort and support during this painful journey."
  },
  {
    "name": "Michael Thompson",
    "amount": 100.0,
    "currency": "USD",
    "donatedAt": "2026-11-05",
    "message": "Wishing your family strength, love, and the care you need through these challenging days."
  },
  {
    "name": "Sarah Mitchell",
    "amount": 20.0,
    "currency": "USD",
    "donatedAt": "2026-11-05",
    "message": "Every family deserves support when facing cancer. Sending love and encouragement."
  },
  {
    "name": "William Parker",
    "amount": 500.0,
    "currency": "USD",
    "donatedAt": "2026-11-05",
    "message": "I hope this donation helps with medical expenses and provides some financial relief."
  },
  {
    "name": "Jessica Morgan",
    "amount": 50.0,
    "currency": "USD",
    "donatedAt": "2026-11-04",
    "message": "Praying for comfort and strength. May more people come together to support this family."
  },
  {
    "name": "Daniel Brooks",
    "amount": 30.0,
    "currency": "USD",
    "donatedAt": "2026-11-04",
    "message": "Sending heartfelt wishes and hoping this fundraiser reaches its goal."
  },
  {
    "name": "Charlotte Evans",
    "amount": 250.0,
    "currency": "USD",
    "donatedAt": "2026-11-03",
    "message": "Cancer is an incredibly difficult journey. Hoping this support makes the days ahead a little easier."
  },
  {
    "name": "Benjamin Foster",
    "amount": 20.0,
    "currency": "USD",
    "donatedAt": "2026-11-03",
    "message": "A small gift with lots of love. Wishing your family peace and encouragement."
  },
  {
    "name": "Rachel Sullivan",
    "amount": 100.0,
    "currency": "USD",
    "donatedAt": "2026-11-02",
    "message": "Hoping these funds help cover treatment and essential everyday expenses."
  },
  {
    "name": "Christopher Hayes",
    "amount": 50.0,
    "currency": "USD",
    "donatedAt": "2026-11-02",
    "message": "Your story deserves to be heard. Sending support to everyone affected by this diagnosis."
  },
  {
    "name": "Lauren Phillips",
    "amount": 30.0,
    "currency": "USD",
    "donatedAt": "2026-11-01",
    "message": "Keeping your family in my thoughts and hoping kindness from others brings some relief."
  }
],
};
