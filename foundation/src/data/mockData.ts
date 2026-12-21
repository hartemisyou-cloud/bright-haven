import wyattCoverAsset from "@/assets/wyatt-cover.png.asset.json";
import wyattGofundmeCover from "@/assets/wyatt-gofundme-cover.png.asset.json";
import wyattGofundme1 from "@/assets/wyatt-gofundme-1.jpeg.asset.json";
import wyattGofundme2 from "@/assets/wyatt-gofundme-2.jpeg.asset.json";
import wyattGofundme3 from "@/assets/wyatt-gofundme-3.jpeg.asset.json";
import cancerImage0 from "@/assets/cancer-cover.jpg.asset.json";
import cancerImage1 from "@/assets/cancer-1.jpg.asset.json";
import cancerImage2 from "@/assets/cancer-2.jpg.asset.json";
import cancerImage3 from "@/assets/cancer-3.jpg.asset.json";
import cancerImage4 from "@/assets/cancer-4.jpg.asset.json";
import nathanImage0 from "@/assets/nathan-cover.jpg.asset.json";
import nathanImage1 from "@/assets/nathan-1.jpg.asset.json";
import nathanImage2 from "@/assets/nathan-2.webp.asset.json";
import nathanImage3 from "@/assets/nathan-3.jpg.asset.json";
import heartImage0 from "@/assets/heart-cover.jpg.asset.json";
import heartImage1 from "@/assets/heart-1.jpg.asset.json";
import girlsCoverAsset from "@/assets/girls-cover.jpg.asset.json";
import graysonImage0 from "@/assets/grayson-cover.jpg.asset.json";
import graysonImage1 from "@/assets/grayson-3.jpg.asset.json";
import graysonImage2 from "@/assets/grayson-1.jpg.asset.json";
import graysonImage3 from "@/assets/grayson-2.jpg.asset.json";
import deontaeImage0 from "@/assets/deontae-cover.png.asset.json";
import deontaeImage1 from "@/assets/deontae-1.jpg.asset.json";
import gioImage0 from "@/assets/gio-cover.png.asset.json";
import gioImage1 from "@/assets/gio-1.jpg.asset.json";
import victoriaCoverAsset from "@/assets/victoria-cover.jpg.asset.json";
import victoriaOrganizerAsset from "@/assets/victoria-organizer.jpg.asset.json";
import graceCoverAsset from "@/assets/grace-cover.png.asset.json";
import graceOrganizerAsset from "@/assets/grace-organizer.jpg.asset.json";
import graceOneAsset from "@/assets/grace-1.jpg.asset.json";
import graceTwoAsset from "@/assets/grace-2.jpg.asset.json";
import kidsHopeCoverAsset from "@/assets/kids-hope-cover.jpg.asset.json";
import kidsHopeOrganizerAsset from "@/assets/kids-hope-organizer.jpg.asset.json";
import kidsHopeOneAsset from "@/assets/kids-hope-1.jpg.asset.json";
import kidsHopeTwoAsset from "@/assets/kids-hope-2.jpg.asset.json";
import walkAgainCoverAsset from "@/assets/walk-again-cover.jpg.asset.json";
import lillyCoverAsset from "@/assets/lilly-recovered-cover.webp.asset.json";
import adrianCoverAsset from "@/assets/adrian-cover.png.asset.json";
import adrianOrganizerAsset from "@/assets/adrian-organizer.jpg.asset.json";
import louisCoverAsset from "@/assets/louis-cover.png.asset.json";
import jessicaCoverAsset from "@/assets/jessica-cover.jpg.asset.json";
import jessicaOrganizerAsset from "@/assets/jessica-organizer.jpg.asset.json";
import tragedyRecoveryAsset from "@/assets/zach-restored-cover.png.asset.json";
import zachHospitalGalleryAsset from "@/assets/zach-hospital-gallery.png.asset.json";
import venus_coverAsset from "@/assets/venus-cover.jpg.asset.json";
import mum_coverAsset from "@/assets/mum-cover.png.asset.json";
import mohammed_coverAsset from "@/assets/mohammed-cover.png.asset.json";
import mohammed_1Asset from "@/assets/mohammed-1.jpg.asset.json";
import mohammed_2Asset from "@/assets/mohammed-2.jpg.asset.json";
import mohammed_3Asset from "@/assets/mohammed-3.jpg.asset.json";
import prosthetic_leg_coverAsset from "@/assets/prosthetic-leg-cover.jpg.asset.json";
import prosthetic_leg_organizerAsset from "@/assets/prosthetic-leg-organizer.jpg.asset.json";
import prosthetic_leg_1Asset from "@/assets/prosthetic-leg-1.jpg.asset.json";
import prosthetic_leg_2Asset from "@/assets/prosthetic-leg-2.jpg.asset.json";
import talia_coverAsset from "@/assets/talia-cover.jpg.asset.json";
import talia_organizerAsset from "@/assets/talia-organizer.jpg.asset.json";
import talia_1Asset from "@/assets/talia-1.jpg.asset.json";
import talia_2Asset from "@/assets/talia-2.jpg.asset.json";
import talia_3Asset from "@/assets/talia-3.jpg.asset.json";
import talia_4Asset from "@/assets/talia-4.jpg.asset.json";
import talia_5Asset from "@/assets/talia-5.jpg.asset.json";
import type { CampaignLang } from "@/i18n/campaign-copy";
import andrew_coverAsset from "@/assets/andrew-cover.jpg.asset.json";
import andrew_organizerAsset from "@/assets/andrew-organizer.jpg.asset.json";
import andrew_1Asset from "@/assets/andrew-1.jpg.asset.json";
import andrew_2Asset from "@/assets/andrew-2.jpg.asset.json";
import andrew_3Asset from "@/assets/andrew-3.jpg.asset.json";
import andrew_4Asset from "@/assets/andrew-4.jpg.asset.json";
import andrew_5Asset from "@/assets/andrew-5.jpg.asset.json";
import andrew_6Asset from "@/assets/andrew-6.jpg.asset.json";
import andrew_7Asset from "@/assets/andrew-7.jpg.asset.json";
import save_life_coverAsset from "@/assets/save-life-cover.jpg.asset.json";

// Single source of truth for all mock content. Structured so it can be
// swapped for a real backend (Supabase) without touching the UI.

export type CampaignCategory =
  | "Health"
  | "Children & Family"
  | "Animals & Pets"
  | "Disaster Relief"
  | "Education"
  | "Community"
  | "Environment"
  | "Emergency"
  | "Housing";

export type CampaignStatus = "active" | "urgent" | "funded";

export interface Donor {
  name: string;
  amount: number;
  /** Original source currency; existing site donations default to USD. */
  currency?: "USD" | "NGN" | "EUR";
  /** Optional documented reference rate for USD presentation; source amount is retained. */
  displayUsdRate?: number;
  message?: string;
  timeAgo: string;
  anonymous?: boolean;
}

export interface CampaignUpdate {
  date: string; // ISO
  title: string;
  body: string;
}

export interface Campaign {
  id: string;
  title: string;
  excerpt: string;
  story: string[];
  storyImages?: string[];
  category: CampaignCategory;
  coverImage: string;
  gallery: string[];
  goal: number;
  raised: number;
  donors: number;
  hearts: number;
  daysLeft: number;
  createdAt?: string; // ISO
  organizer: {
    name: string;
    avatar: string;
    location: string;
    memberSince?: string;
    campaignsCreated?: number;
  };
  beneficiary?: { name: string; relationship?: string };
  updates?: CampaignUpdate[];
  verified: boolean;
  status: CampaignStatus;
  recentDonors: Donor[];
  featured?: boolean;
  loved?: boolean;
  /** Fixed publication language for this campaign page (defaults to English). */
  lang?: CampaignLang;
}

export interface Cause {
  id: string;
  name: string;
  category: CampaignCategory;
  description: string;
  image: string;
  campaignsCount: number;
}

export interface EventItem {
  id: string;
  title: string;
  type: "Fundraiser" | "Fair" | "Summit" | "Gala";
  date: string; // ISO
  timeRange: string;
  venue: string;
  city: string;
  image: string;
  past?: boolean;
  recap?: string;
  causeTag?: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string[];
  category: "Stories" | "Fundraising Tips";
  image: string;
  readTime: string;
  date: string;
  author: string;
}

// Image helpers — all assets are served locally from /public/images to
// keep the site 100% self-contained (no external CDN dependencies).
const img = (id: string, w = 1200, h = 800) =>
  `/images/unsplash-${id}-${w}x${h}.jpg`;

const donorSample: Donor[] = [
  { name: "Sarah M.", amount: 50, message: "Sending love and hope.", timeAgo: "2h ago" },
  { name: "Anonymous", amount: 250, anonymous: true, timeAgo: "5h ago" },
  { name: "James P.", amount: 30, message: "Every bit helps!", timeAgo: "1d ago" },
  { name: "Elena R.", amount: 100, timeAgo: "2d ago" },
  { name: "Michael T.", amount: 500, message: "Praying for you.", timeAgo: "3d ago" },
];

const gfm = (id: string) => `/images/gfm-${id}.jpg`;

const sf = (h: string) => `/images/sf-${h}.jpg`;

// Absolute asset URLs also work when the site is deployed outside Lovable.
// Each pointer resolves against the reachable host of the project that owns it.
const importedCampaignHosts: Record<string, string> = {
  "2a552230-4a1f-4f70-a37d-03fc95fb9b5b":
    "https://id-preview--2a552230-4a1f-4f70-a37d-03fc95fb9b5b.lovable.app",
  "fd21a222-ed18-4591-9bbb-11be70486cdc":
    "https://id-preview--fd21a222-ed18-4591-9bbb-11be70486cdc.lovable.app",
};
const importedCampaignImage = (asset: { url: string; project_id?: string }) =>
  new URL(
    asset.url,
    (asset.project_id ? importedCampaignHosts[asset.project_id] : undefined) ??
      "https://hopeful-campaigns-hub.lovable.app",
  ).href;

export const campaigns: Campaign[] = [
  {
    id: "every-donation-counts-help-save-a-life",
    title: "Every Donation Counts: Help Save a Life",
    excerpt:
      "Great is only 23. After six years on dialysis and now heart disease, he desperately needs a kidney transplant to survive.",
    story: [
      "Great is only 23 — please help save his life.",
      "Great has been battling kidney disease since he was just 17. For the past 6 years, he has depended on dialysis to stay alive.",
      "His condition has now become worse, and he has also developed heart disease.",
      "Great lost his father, and his mother has raised him and his sister alone. For years, she has watched her son fight for his life and has done everything she can to keep him going.",
      "Today, Great desperately needs a kidney transplant. The funds will help cover the transplant surgery, hospital care, medications, and essential medical expenses and follow-up treatment after the transplant.",
      "At just 23, Great doesn't want his life to end here. He wants to live, work, take care of his mother, and have a future.",
      "Please help Great get a second chance at life. Even if you cannot donate, please share his story. One share could reach someone who can help save his life.",
    ],
    category: "Health",
    coverImage: "/images/great-1.jpg",
    gallery: ["/images/great-1.jpg", "/images/great-2.jpg", "/images/great-3.jpg"],
    goal: 40000,
    raised: 14909,
    donors: 529,
    hearts: 529,
    daysLeft: 21,
    createdAt: "2026-09-07",
    organizer: {
      name: "Excel Obijeko",
      avatar: "/images/excel-obijeko-organizer.jpg",
      location: "Toronto, ON",
      memberSince: "September 2026",
      campaignsCreated: 1,
    },
    beneficiary: { name: "Great", relationship: "Brother" },
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Anonymous", amount: 5, anonymous: true, timeAgo: "1 day ago" },
      { name: "Idowu Oladejo", amount: 11, timeAgo: "1 day ago" },
      { name: "Roshni Sooriah", amount: 188, timeAgo: "2 days ago" },
      { name: "Lynne Anthony", amount: 30, timeAgo: "2 days ago" },
      { name: "Richard Jaiye-Williams", amount: 14, timeAgo: "2 days ago" },
      { name: "Esther Afolabi", amount: 47, timeAgo: "3 days ago" },
      { name: "Anonymous", amount: 50, anonymous: true, timeAgo: "4 days ago" },
    ],
  },
  {
    id: "from-ruins-to-hope-mahmouds-appeal-for-a-new-beginning",
    title: "From Ruins to Hope: Mahmoud's Appeal for a New Beginning",
    excerpt:
      "Mahmoud lost his wife, two sons and 19 family members in a single airstrike in Gaza. Help the 11 survivors with medical care, food and a path to safety.",
    story: [
      "The devastation in Gaza since October 7, 2023 has taken an unimaginable toll on innocent Palestinian families. This fund is created in memory of Farah Shaheen, a remarkable young woman whose life was cut short by the war, and to bring relief to a Gazan family I have known and loved for more than 17 years.",
      "On October 23, 2023, an airstrike killed 21-year-old Farah, her parents, her siblings, and many members of her extended family. Nineteen lives were lost in a single moment. Four surviving family members remain trapped in Gaza, living in part of a bombed-out house with virtually nothing.",
      "Farah's Uncle Mahmoud, whose wife and two sons were killed in the attack, was miraculously able to exit into Egypt with his two surviving daughters. Mahmoud helped start this campaign and is coordinating the entire project.",
      "The goal of this campaign is to support all 11 survivors — those still in Gaza and those now in Egypt — with medical care and medicine for injuries sustained in the bombing, as well as food and basic living expenses. Their homes, possessions, and livelihoods have been completely destroyed.",
      "Mahmoud's story: \"I am an architect from Gaza, as was my beloved wife, Heba. On October 23, 2023, I lost my wife and our sons, Tarek and Abdullah. Buried under rubble, I dug with my bare hands and pulled out my nephew Yousef, then my daughters Sama and Haya. I stayed with Farah until her final breath.\"",
      "\"For 32 days we slept on the floor, without painkillers, food, or clean water. Five months passed in tents, hunger, and fear. I reached Egypt, but my heart remains in Gaza with those still trapped. Our homes are gone. Our family is shattered. But I am determined to save the survivors.\"",
      "Your donation — large or small — can directly change the course of their lives. It can mean safety, medical care, and the chance to rebuild after losing everything. Thank you for giving, for sharing, and for keeping Farah's memory alive.",
    ],
    category: "Emergency",
    coverImage: "/images/mahmoud-1.jpg",
    gallery: ["/images/mahmoud-1.jpg"],
    goal: 250000,
    raised: 119820,
    donors: 8596,
    hearts: 8596,
    daysLeft: 30,
    createdAt: "2026-08-01",
    organizer: {
      name: "Virginia Schuett",
      avatar: "/images/virginia-schuett-organizer.jpg",
      location: "Seattle, WA",
      memberSince: "2026",
      campaignsCreated: 1,
    },
    beneficiary: { name: "Mahmoud", relationship: "Family friend" },
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Anonymous", amount: 25, anonymous: true, timeAgo: "5 hours ago" },
      { name: "Anonymous", amount: 5, anonymous: true, timeAgo: "6 hours ago" },
      { name: "Ethan van Berkum", amount: 20, timeAgo: "9 hours ago" },
      { name: "Amirudin Ahmad", amount: 10, timeAgo: "16 hours ago" },
      { name: "Kendrick High", amount: 5, timeAgo: "1 day ago" },
      { name: "Jenny Smith", amount: 5, timeAgo: "1 day ago" },
      { name: "Anonymous", amount: 40, anonymous: true, timeAgo: "1 day ago" },
      { name: "Haska Osman", amount: 13, timeAgo: "1 day ago" },
      { name: "Bram Asad", amount: 25, timeAgo: "1 day ago" },
    ],
  },
  {
    id: "please-help-henry-onofighe-fight-lung-cancer",
    title: "Please help Henry Onofighe fight lung cancer",
    excerpt:
      "Henry is battling lung cancer and urgently needs help to continue his treatment. Doctors say chemotherapy combined with radiotherapy is his only option.",
    story: [
      "Every day has been a battle for Henry, and right now he urgently needs help to continue his treatment and stay alive.",
      "With his health worsening, doctors have concluded that chemotherapy combined with radiotherapy is the only treatment option available to him.",
      "The cost of this treatment is beyond what his family can afford alone. Every donation, no matter the size, goes directly toward giving Henry the chance to keep fighting.",
      "Thank you for standing with Henry and his family during this incredibly difficult time. Your kindness and generosity mean more than words can express.",
    ],
    category: "Health",
    coverImage: "/images/henry-onofighe-1.jpg",
    gallery: ["/images/henry-onofighe-1.jpg"],
    goal: 10000,
    raised: 5850,
    donors: 412,
    hearts: 412,
    daysLeft: 21,
    createdAt: "2026-10-04",
    organizer: {
      name: "Michael Anyebe",
      avatar: "/images/henry-organizer.jpg",
      location: "United Kingdom",
      memberSince: "October 2026",
      campaignsCreated: 1,
    },
    beneficiary: { name: "Henry Onofighe", relationship: "Friend" },
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Anonymous", amount: 49, anonymous: true, timeAgo: "2 days ago" },
      { name: "Anonymous", amount: 24, anonymous: true, timeAgo: "2 days ago" },
      { name: "Nneoma Abatulu", amount: 13, timeAgo: "2 days ago" },
      { name: "Jade Chamberlain-Trail", amount: 35, timeAgo: "5 days ago" },
      { name: "Imisioluwa Ajibola", amount: 33, timeAgo: "6 days ago" },
      { name: "Anita Elizar", amount: 33, timeAgo: "6 days ago" },
      { name: "Azeez Salu", amount: 49, timeAgo: "7 days ago" },
    ],
  },
  {
    id: "help-ross-access-critical-cancer-treatment",
    title: "Help Ross Access Critical Cancer Treatment",
    excerpt:
      "Ross is fighting cancer and raising funds to access the critical treatment he urgently needs. Every donation helps him continue the fight.",
    story: [
      "To my lovely supporters, old and new, I wanted to update you on how my week has been.",
      "I was discharged from the Ron Johnson Ward on Monday after spending time there fighting two infections and taking a break from chemotherapy for one cycle. That gave me a genuinely lovely week at home, recovering and rebuilding not only my strength but also my confidence, which has been tested recently.",
      "Monday was my seventh wedding anniversary, so we went out for dinner to celebrate. During the week, I visited Richmond Park with Stanley, my dog, and spent some time in nature. It was calming and restorative in a way I truly needed.",
      "On Saturday, I celebrated a friend's birthday and got dressed up for dinner at his house. On Sunday, I visited Bournemouth, my hometown, to see my mum, dad and extended family. It was the first time I had been back since my diagnosis.",
      "There were many positive moments in one week, and they reminded me exactly what this fight is worth. Throughout all of it, I have been taking care of myself, saving the energy I have for the things that matter most and resting whenever needed.",
      "Now I have until Thursday to prepare for my next round of treatment — full power this time.",
      "Thank you, as always, for standing with me through this. Your support is helping me continue fighting for access to the cancer treatment I urgently need.",
    ],
    category: "Health",
    coverImage: "/images/help-ross-1.webp",
    gallery: ["/images/help-ross-1.webp"],
    goal: 280000,
    raised: 72970,
    donors: 660,
    hearts: 660,
    daysLeft: 14,
    createdAt: "2026-07-01",
    organizer: {
      name: "Ross",
      avatar: "/images/help-ross-1.webp",
      location: "United Kingdom",
      memberSince: "July 2026",
      campaignsCreated: 1,
    },
    beneficiary: { name: "Ross", relationship: "Self" },
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Karen Nguyen", amount: 300, message: "Your story moved us deeply. We hope this small contribution helps make a difference.", timeAgo: "Just now" },
      { name: "Andrew Howard", amount: 500, message: "You are an inspiration. Keep fighting — better days are ahead. Sending prayers from our family.", timeAgo: "12 minutes ago" },
      { name: "Tyler Wilson", amount: 500, message: "Sending so much love and support your way. Every little bit counts, and we believe in you!", timeAgo: "34 minutes ago" },
      { name: "Charles Walker", amount: 50, message: "Thank you for sharing your story. We are honored to be part of your journey. Stay strong!", timeAgo: "1 hour ago" },
      { name: "Jessica Wright", amount: 50, timeAgo: "2 hours ago" },
      { name: "Madison Adams", amount: 500, message: "What an incredible story. So grateful to be able to help in a small way. God bless you.", timeAgo: "2 hours ago" },
      { name: "Lisa Hall", amount: 50, message: "Wishing you all the strength and courage you need. You are not alone in this journey. ❤️", timeAgo: "3 hours ago" },
      { name: "Donald Martin", amount: 500, message: "Sharing this far and wide — you deserve every bit of support coming your way. Stay hopeful!", timeAgo: "5 hours ago" },
      { name: "Steven Miller", amount: 25, message: "Praying for you and your family. Stay strong — this community is behind you all the way.", timeAgo: "1 day ago" },
      { name: "Karen Parker", amount: 100, timeAgo: "2 days ago" },
      { name: "Tyler Phillips", amount: 50, message: "This touched my heart. I hope this donation, however small, brings some comfort and hope.", timeAgo: "2 days ago" },
      { name: "Anna Moore", amount: 500, timeAgo: "3 days ago" },
      { name: "Christopher Green", amount: 1000, timeAgo: "3 days ago" },
    ],
  },
  {
    id: "support-melissas-fight-against-cancer",
    title: "Support Melissa's fight against cancer",
    excerpt:
      "On the way home from her wedding rehearsal dinner, Melissa was T-boned in a serious car accident — and doctors found masses throughout her body. She's 30, newly married, and now facing chemotherapy.",
    story: [
      "Hi, my name is Melissa. Just a few weeks ago, my life changed in a way I never could have imagined. On the way home from my dress rehearsal dinner for my wedding, I was involved in a serious car accident where I was T-boned. I was taken to the emergency room, and during imaging, doctors discovered multiple masses throughout my body — on my chest, near my heart, and in my abdomen.",
      "The ER doctors told us they strongly suspected lymphoma and that further testing was urgently needed. Now they believe I could have undifferentiated spindle cell sarcoma, or possibly both lymphoma and sarcoma. Neither of my biopsies has given definitive results yet.",
      "Within hours, Matt and I had to walk into our own wedding carrying devastating news and so much uncertainty. Shortly after, I began seeing specialists at Vanderbilt and underwent two biopsies — and they are currently stumped.",
      "Looking back, I had been experiencing pain and other symptoms for some time, but I believed they were related to my autoimmune disease. Over the past few weeks my condition has worsened. Simple daily tasks have become painful, and walking has become difficult. I am now preparing to begin chemotherapy and have to have a second biopsy due to other complications.",
      "In addition to everything else, the car accident created another major financial hardship. My car was totaled, and insurance did not cover the full amount owed on the vehicle. I am now left owing money on a car I no longer have — an unexpected expense during an already overwhelming time.",
      "The financial burden has become significant. I am currently unable to work, and while Matt continues working, adding me to his insurance has increased our monthly expenses by nearly $1,000. Between everyday bills, medical expenses related to chemotherapy and treatment, insurance costs, and the remaining balance on my totaled car, we are struggling to stay afloat.",
      "I know my focus right now needs to be on healing, resting, and fighting this disease — not worrying about how we will make ends meet. Asking for help does not come easily to me, but we truly need support during this season.",
      "Any donation, share, or kind word helps more than I can express. Your support will go directly toward medical expenses, insurance costs, transportation needs, and basic living expenses while I undergo treatment. Thank you for being part of our village and for helping us get through this incredibly difficult time. With love and gratitude, Melissa.",
    ],
    storyImages: ["/images/melissa-2.jpg", "/images/melissa-3.jpg"],
    category: "Health",
    coverImage: "/images/melissa-1.jpg",
    gallery: [
      "/images/melissa-1.jpg",
      "/images/melissa-2.jpg",
      "/images/melissa-3.jpg",
      "/images/melissa-4.jpg",
      "/images/melissa-5.jpg",
      "/images/melissa-6.jpg",
    ],
    goal: 100000,
    raised: 65276,
    donors: 1370,
    hearts: 2140,
    daysLeft: 30,
    createdAt: "2026-08-05",
    organizer: {
      name: "Melissa Adams",
      avatar: "/images/melissa-organizer.jpg",
      location: "Tennessee, United States",
      memberSince: "August 2026",
      campaignsCreated: 1,
    },
    beneficiary: { name: "Melissa Adams", relationship: "Self" },
    updates: [
      {
        date: "2026-07-18",
        title: "Thank you — we've reached 65% of our goal",
        body: "Because of 1370 neighbors who showed up this month, we're closer than we ever imagined. Every message left with a donation has been read and shared with the family.",
      },
      {
        date: "2026-07-18",
        title: "Moving forward with the next step",
        body: "This week we were able to move forward with the next step thanks to your support. More detail will come in the next update — for now, just know that momentum is real.",
      },
      {
        date: "2026-08-05",
        title: "We're live — thank you for being here on day one",
        body: "After a week of preparation, verification, and a lot of conversations, we're finally live. Thank you for being here on day one.",
      },
    ],
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Brooks", amount: 30, timeAgo: "5d ago" },
      { name: "Anonymous", amount: 50, anonymous: true, message: "Thank you for sharing this so openly.", timeAgo: "5d ago" },
      { name: "Karen W.", amount: 100, message: "Praying for you and Matt.", timeAgo: "6d ago" },
      { name: "Daniel R.", amount: 25, timeAgo: "1w ago" },
      { name: "Anonymous", amount: 200, anonymous: true, timeAgo: "1w ago" },
    ],
  },
  {
    id: "help-jazlyns-baby-boy-fight-cystic-fibrosis",
    title: "Help baby Liam fight lifelong medical issues!",
    excerpt:
      "Liam is a 6-month-old twin fighting cystic fibrosis. His fund covers his daily care, a safe home setup, and the medical travel his mom can't manage alone.",
    story: [
      "Hello, my name is Jazlyn Carter. I am raising money for my baby boy Liam's treatments and his battle against cystic fibrosis.",
      "Liam is a 6-month-old twin — he has a twin sister and two older siblings. Travel is incredibly hard with three other little ones and no reliable transportation, and his appointments never stop.",
      "This little boy has been through so much in his short almost 7 months of life. Hospital stays, tubes, tests, breathing treatments, and medications that have to be given on time, every single day, without fail.",
      "Cystic fibrosis is lifelong. It means daily airway clearance, enzymes with every feeding, constant infection risk, and specialist visits hours away from home. Missing one is not an option for him.",
      "I want to be able to make sure Liam gets the care he needs, to keep him safe and at home with his brothers and sister — not stuck in a hospital because we couldn't get there in time.",
      "This fund goes straight to Liam's cystic fibrosis care, the equipment and supplies we need to keep him safe at home, and the cost of getting him to every appointment.",
      "If you can give anything at all, it goes directly to keeping my son breathing and thriving. If you can't, please share his story or say a prayer for him. Thank you from the bottom of my heart. 🙏",
    ],
    category: "Children & Family",
    coverImage: gfm("104567211_1781308071776285_r"),
    gallery: [
      gfm("104567211_1781308071776285_r"),
      gfm("104567211_1780916149598889_r"),
      gfm("104567211_1781308053384658_r"),
      gfm("104567211_1781308056203445_r"),
    ],
    goal: 7500,
    raised: 4298,
    donors: 204,
    hearts: 471,
    daysLeft: 21,
    createdAt: "2026-06-03",
    organizer: {
      name: "Jazlyn Carter",
      avatar: "/images/jazlyn-organizer.png",
      location: "Rosedale, IN",
      memberSince: "June 2026",
      campaignsCreated: 1,
    },
    beneficiary: { name: "Liam Carter", relationship: "Son" },
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Lavin Hasan", amount: 20, message: "Praying for baby Liam.", timeAgo: "2 minutes ago" },
      { name: "Callie Martin", amount: 20, timeAgo: "14 minutes ago" },
      { name: "Anonymous", amount: 100, anonymous: true, timeAgo: "28 minutes ago" },
      { name: "Nirmala Gautam", amount: 30, message: "Stay strong, mama.", timeAgo: "1 hour ago" },
      { name: "Derek Holloway", amount: 250, message: "Every child deserves to breathe easy.", timeAgo: "2 hours ago" },
      { name: "Anonymous", amount: 200, anonymous: true, timeAgo: "3 hours ago" },
    ],
  },
  {
    id: "ayuda-a-patricia-con-morfina-y-tratamiento",
    lang: "es",
    title: "Ayuda a Patricia con morfina y tratamiento para su hijo",
    excerpt:
      "Patricia lucha contra un cáncer de tiroides con metástasis pulmonar y lleva 3 días sin morfina porque no tiene dinero para comprarla. Su hijo también perdió la vista de un ojo.",
    story: [
      "Hola, mi nombre es Patricia, y escribo esto con el corazón en la mano porque estoy pasando por un dolor que ya no sé cómo soportar.",
      "Soy madre, soy una mujer humilde y trabajadora, y estoy luchando contra un cáncer de tiroides con metástasis pulmonar. Esta enfermedad me está consumiendo poco a poco, y cada día despierto con miedo de no tener fuerzas para seguir.",
      "El dolor que siento es insoportable. Me duele el pecho, me duele el cuerpo, me falta el aire y hay momentos en los que el sufrimiento es tan fuerte que me desmayo del dolor. Siento como si mi cuerpo ya no pudiera más.",
      "Yo necesito aplicarme 12 ampollas de morfina al día para poder resistir. Pero aun así, hay veces en las que el dolor parece más fuerte que la medicina, como si ya casi no hiciera efecto. No es una vida normal. Es vivir contando las horas, esperando que el dolor baje un poco para poder respirar.",
      "Pero llevo 3 días sin poder aplicarme la morfina porque no tengo dinero para comprarla.",
      "Han sido días muy duros. Días de llanto, de desesperación, de pedirle a Dios que me dé fuerzas porque el dolor me está quebrando. A veces solo me acuesto y oro, porque no sé qué más hacer.",
      "Y como si mi sufrimiento no fuera suficiente, ahora mi hijo mayor también está enfermo.",
      "A mi hijo le dio una infección fuerte en la retina del ojo izquierdo. El doctor me dijo que por esa infección perdió la vista de ese lado, y que le pueden quedar secuelas. Como madre, escuchar eso me destruyó. Yo estoy luchando contra el cáncer, pero también tengo que ver sufrir a mi hijo sin poder darle todo lo que necesita.",
      "Me duele el cuerpo, pero también me duele el alma.",
      "Yo le pido a Dios todos los días que no me abandone, que toque corazones buenos y que me permita seguir viva para mi familia. Tengo fe, pero en este momento necesito ayuda para poder comprar mis ampollas, mis medicinas, pagar consultas, tratamientos y también ayudar a mi hijo con su ojo.",
      "Por favor, amigos, se los pido con todo mi corazón. Si Dios pone en tu corazón ayudarme, cualquier donación, aunque sea pequeña, puede aliviar mi dolor y darme fuerzas para seguir luchando.",
      "Y si no puedes donar, por favor comparte mi historia y deja una oración por mí y por mi hijo.",
      "Dios les bendiga de todo corazón. 🙏💔",
    ],
    category: "Health",
    coverImage: "/images/bff-patricia-1.jpg",
    gallery: ["/images/bff-patricia-1.jpg"],
    goal: 30000,
    raised: 6800,
    donors: 136,
    hearts: 418,
    daysLeft: 9,
    organizer: {
      name: "Patricia Panta",
      avatar: "/images/bff-patricia-organizer.png",
      location: "Piura, Perú",
      memberSince: "mayo de 2026",
    },
    beneficiary: { name: "Patricia Panta", relationship: "Ella misma y su hijo" },
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Olivia Nelson", amount: 500, message: "Estoy orando por ti y por tu hijo.", timeAgo: "Hace 2 minutos" },
      { name: "Tyler Green", amount: 50, timeAgo: "Hace 12 minutos" },
      { name: "Anonymous", amount: 50, anonymous: true, timeAgo: "Hace 25 minutos" },
      { name: "Alexis Robinson", amount: 100, message: "Gracias por compartir tu historia. Mantente fuerte.", timeAgo: "Hace 1 hora" },
      { name: "Mark Moore", amount: 100, message: "Eres una inspiración. Sigue luchando — vienen días mejores.", timeAgo: "Hace 2 horas" },
      { name: "Donald Harris", amount: 20, message: "Dono con amor y esperanza.", timeAgo: "Hace 3 horas" },
    ],
  },
  {
    id: "help-ollie-fight-his-brain-tumor",
    title: "Help Ollie fight his brain tumor",
    excerpt:
      "Ollie has a brain tumor and his seizures are getting more violent. Katherine has already spent everything she had — his treatment can't wait another week.",
    story: [
      "My name is Katherine Miller, and I'm asking for help for my dog, Ollie.",
      "Ollie is my baby, my best friend, and the one who has been by my side for years. He has slept next to me, followed me around the house, comforted me when I cried, and given me his love in moments when I felt completely alone.",
      "Now I'm watching him suffer, and it is destroying me.",
      "It started with small changes. Ollie seemed tired, confused, not himself anymore. Then one day his body suddenly started shaking. He got weak, scared and disoriented, and I froze because I didn't understand what was happening. I held him in my arms while I cried, repeating his name and begging him to stay with me.",
      "Since then he has been having seizures and stroke-like episodes. One moment he is here with me, and the next his body starts shaking uncontrollably, his eyes go blank, he can barely control his movements — and I am helpless, watching my baby suffer in front of me.",
      "Every single time it happens, I think I'm going to lose him.",
      "I have already spent everything I had trying to find out what was wrong. Vet visits, tests, emergency care, scans — I did everything I could, because I couldn't just stand by and watch him get worse.",
      "The vet told me Ollie has a brain tumor and that he needs urgent treatment. This cannot wait. Every seizure puts more stress on his body and can cause more brain damage.",
      "The vet also prescribed phenobarbital to help control the seizures, but the cost of the medication, the follow-up visits, the scans and the treatment is more than I can afford on my own.",
      "If Ollie doesn't get the care he needs soon, the episodes could become more frequent, more violent and harder for his body to survive. He could lose even more control, get weaker, stop eating, struggle to walk — or have a seizure so severe that he never wakes up.",
      "It hurts so much to know that after all these years of loving me unconditionally, money could be the reason I can't save him.",
      "I am not ready to lose my best friend. Please, help me save Ollie. 🙏🐾💔",
    ],
    category: "Animals & Pets",
    coverImage: "/images/bff-ollie-1.jpg",
    gallery: ["/images/bff-ollie-1.jpg"],
    goal: 5000,
    raised: 950,
    donors: 19,
    hearts: 164,
    daysLeft: 6,
    organizer: {
      name: "Katherine Miller",
      avatar: "/images/bff-ollie-organizer.png",
      location: "Kentucky, United States",
      memberSince: "July 2026",
      campaignsCreated: 1,
    },
    beneficiary: { name: "Ollie", relationship: "Her dog" },
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Melissa Martinez", amount: 100, message: "Praying for Ollie. Hang in there, buddy.", timeAgo: "4 minutes ago" },
      { name: "Madison Jones", amount: 30, message: "Stay strong — this community is with you.", timeAgo: "18 minutes ago" },
      { name: "Anonymous", amount: 50, anonymous: true, timeAgo: "35 minutes ago" },
      { name: "Sarah Perez", amount: 100, message: "Thank you for sharing your story. Ollie deserves this fight.", timeAgo: "1h ago" },
      { name: "Harper Gonzalez", amount: 500, message: "No dog should suffer because of money.", timeAgo: "2h ago" },
      { name: "Amanda Baker", amount: 20, timeAgo: "3h ago" },
    ],

  },

  {
    id: "urgent-help-for-noras-aggressive-facial-cancer",
    title: "Urgent help needed for Nora's aggressive facial cancer",
    excerpt:
      "Nora's cancer is eating away at her face. The wound bleeds every day, she can barely eat, and without urgent surgery her son Christopher will lose her.",
    story: [
      "This first photo was taken a few months ago, when my mother was still healthy, smiling, and taking care of us like she always did. What she looks like now is unrecognizable. 💔",
      "My name is Christopher, and I'm writing this from Uganda with a pain I can't even explain. I am the oldest son of my mother, Nora, and I feel like I am watching her disappear in front of me… and I can't do anything to stop it.",
      "It started as something small. Just a wound on her face that we thought would heal. But it didn't. It kept growing. Slowly at first… and then faster and faster, until in a couple of months it became something we could no longer ignore.",
      "Now, that cancer is eating away at her face.",
      "The pain she feels every single day is unbearable. The wound is open, it bleeds constantly, and we don't even have proper medical supplies to clean it. We use old cloths just to try and help her. Sometimes the infection gets worse, and she just sits there… suffering in silence.",
      "She can no longer eat properly. Even trying to swallow causes her extreme pain. Most days, she barely eats anything at all. Her body is getting weaker, thinner… and I can see that she is slowly losing the strength to keep fighting.",
      "There are moments when she tries to speak, but she can't. The tumor has taken so much from her already. She spends most of her time lying down, unable to move, unable to live the life she once had.",
      "My mother is a single mother of seven children. After my father passed away, she carried everything on her own. She worked every day just to make sure we had something to eat. She was strong for all of us. She was everything.",
      "And now… she is the one who needs us.",
      "We live in very poor conditions here in Uganda. We don't have access to proper healthcare, and we have no money for treatment. There are days when we don't even have food. We are completely alone in this.",
      "We recently went to a hospital, and the doctors told us the truth we were afraid to hear. The cancer is aggressive and spreading fast. Without urgent surgery to remove the tumor, she may not survive.",
      "There is a chance to save her… but we cannot afford it.",
      "The surgery she needs is not only to remove the cancer, but also to reconstruct her face so she can live without this constant pain and suffering. But for us, it is impossible to pay for it alone.",
      "Every day I wake up scared that it might be the day I lose my mother. Every day I see her getting worse. And every day, I feel more helpless.",
      "Please… if you are reading this, I am begging you. Don't look away.",
      "Any donation, no matter how small, can help save my mother's life. The money will go toward her surgery, medical care, medication, and basic needs for our family while we fight to keep her alive.",
      "I don't want to lose my mother. We still need her.",
      "Please help us save her. Donate now. 💔",
    ],
    category: "Health",
    coverImage: "/images/bff-nora-1.jpg",
    gallery: ["/images/bff-nora-1.jpg"],
    goal: 20000,
    raised: 10720,
    donors: 214,
    hearts: 486,
    daysLeft: 11,
    organizer: {
      name: "Christopher",
      avatar: "/images/bff-nora-organizer.png",
      location: "Uganda",
      memberSince: "April 2026",
      campaignsCreated: 1,
    },
    beneficiary: { name: "Nora", relationship: "His mother" },
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "David Evans", amount: 100, message: "This touched my heart. Please don't give up on her.", timeAgo: "5 minutes ago" },
      { name: "David Adams", amount: 20, timeAgo: "25 minutes ago" },
      { name: "Angela Flores", amount: 100, message: "Donating with love and hope. May she find strength.", timeAgo: "34 minutes ago" },
      { name: "Samantha Miller", amount: 250, message: "We saw your campaign and couldn't scroll past.", timeAgo: "1 hour ago" },
      { name: "Anna King", amount: 50, message: "Our whole family is rooting for your mother.", timeAgo: "3 hours ago" },
      { name: "Amanda Bell", amount: 500, message: "What an incredible son you are. God bless you both.", timeAgo: "1 day ago" },
    ],
  },

  {
    id: "help-charmaine-after-her-ex-husband-set-her-on-fire",
    title: "Help Charmaine after her ex-husband set her on fire",
    excerpt:
      "Charmaine's ex-husband burned their house down with her inside. She survived with scars, 20% vision in one eye, and a 2-year-old son who has nothing to eat.",
    story: [
      "My name is Rochelle, and I am writing this with a broken heart for my sister Charmaine.",
      "My sister is a disabled single mother, and she survived something no woman should ever have to endure. Her ex-husband, the man who was supposed to protect her, set their house on fire with her inside. Charmaine almost died that day. Her little son, Amari, almost lost his mother forever. By the grace of God, she survived, but her life was never the same again.",
      "The fire left her body covered in scars, constant pain, and weakness. She now has only 20% vision in one eye, and every movement, every attempt to care for her son, reminds her of the brutality of what was done to her. I see her looking in the mirror and feeling ashamed of her own face. I see her trying to be strong for Amari, but I know that inside she is broken.",
      "Now we are living in extreme poverty. My sister can no longer work like before. Her body is damaged, her health is fragile, and every day is a battle just to survive. Amari, who is only 2 years old, does not understand why his mommy cries in silence or why there is sometimes not enough food. They depend on my help, but I cannot carry everything alone.",
      "This is not just poverty. This is a cruel injustice. A man destroyed my sister's life, burned her body, and now she is left fighting alone to survive and raise her son.",
      "We are also fighting for justice. We are seeking help to hold him accountable for what he did, but the process is long, expensive, and emotionally exhausting. While we fight for justice, we are also struggling to survive day by day.",
      "We urgently need help with diapers, food, water, clothes, building materials for a safe roof, medical care, and everything my sister and my nephew need to keep going.",
      "Please, if God touches your heart, help us. Any donation, no matter how small, can give my sister and Amari a chance to rebuild their lives.",
      "If you cannot donate, please share her story and leave a prayer for them. My sister survived the fire, but now she needs help to survive what came after. 🙏💔",
    ],
    storyImages: ["/images/bff-charmaine-2.png", "/images/bff-charmaine-3.png"],
    category: "Health",
    coverImage: "/images/bff-charmaine-1.png",
    gallery: [
      "/images/bff-charmaine-1.png",
      "/images/bff-charmaine-2.png",
      "/images/bff-charmaine-3.png",
    ],
    goal: 20000,
    raised: 4725,
    donors: 94,
    hearts: 312,
    daysLeft: 8,
    organizer: {
      name: "Charmaine",
      avatar: "/images/bff-charmaine-organizer.png",
      location: "St. Catherine, Jamaica",
      memberSince: "July 2026",
      campaignsCreated: 1,
    },
    beneficiary: { name: "Charmaine", relationship: "Herself and her son Amari" },
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Anna Smith", amount: 100, message: "We saw your campaign and couldn't scroll past.", timeAgo: "2 minutes ago" },
      { name: "Donald Williams", amount: 250, message: "What an incredible story. God bless you both.", timeAgo: "5 minutes ago" },
      { name: "Anonymous", amount: 50, anonymous: true, timeAgo: "25 minutes ago" },
      { name: "Isabella Hall", amount: 250, message: "You are an inspiration. Keep fighting — better days are ahead.", timeAgo: "1 hour ago" },
      { name: "Elizabeth Hill", amount: 500, message: "Sending prayers from our family.", timeAgo: "2 hours ago" },
      { name: "Hannah Green", amount: 20, message: "Our whole family is rooting for you.", timeAgo: "3 hours ago" },
    ],
  },

  {
    id: "nepal-floods-emergency-relief-for-families-and-children",
    title: "Nepal floods: emergency relief for families and children",
    excerpt:
      "A glacier collapsed and wiped out entire villages on the Nepal–Tibet border. 389 dead. More than 1,300 missing. Survivors are sleeping in mud with no water, no medicine, no roof.",
    story: [
      "On the morning of August 26, a wall of water came down the mountain without warning. A large section of glacier broke away on the Nepal–Tibet border and sent a torrent through the valleys below. In minutes, homes, roads and bridges were gone. Whole villages simply are not there anymore.",
      "Nepal Police have confirmed 389 people dead and 466 injured. More than 1,300 people are still missing — including over 700 foreign nationals from two dozen countries. 28 police officers who went in to rescue people are among the missing. Search teams are still digging.",
      "A CNN crew that reached one of the devastated zones described what is left in three words: \"It is uninhabitable.\"",
      "The roads used to reach the worst-hit districts — Rasuwa, Nuwakot and Dhading — have been destroyed. Helicopters are the only way in, and teams on foot are pushing through thick mud and debris to reach people who have been waiting days with nothing. The UN has released US$2 million for water, medical kits and emergency shelter, and has said plainly: it is not close to enough.",
      "And it is not over. Three more days of rain are forecast. Landslide debris is piling up into unstable natural dams. Chinese authorities have issued a high-risk warning about a lake on the border that could burst and flood the same valleys again. An earthquake was recorded in Tibet the same week. The people who survived Wednesday could lose everything a second time.",
      "The children are paying for this the hardest. Kids who lost their parents in the water are now sitting in camps with no clean water, no dry clothes, no blankets, and no one left to look for them. Some of them have not eaten a full meal since the flood came through.",
      "We have combined two emergency appeals into one so every dollar moves faster: medical response for flood survivors, and direct aid for the affected children of Nepal. This fund pays for exactly what is missing on the ground right now — clean water, food, blankets, tents, wound care, antibiotics and essential medicines carried in by mobile medical teams working in the districts helicopters can barely reach.",
      "This is not a someday emergency. Every hour that passes, another survivor with an open wound gets an infection that did not need to happen. Another child spends another freezing night outside. Another family gets hit by the next landslide because nobody got them out in time.",
      "Please give today. If you cannot give, share this — the families in Rasuwa, Nuwakot and Dhading do not have a voice loud enough to reach you on their own. 🙏",
    ],
    storyImages: [
      "/images/nepal-2.jpg",
      "/images/nepal-kids-2.jpg",
      "/images/nepal-3.jpg",
      "/images/nepal-kids-3.jpg",
    ],
    category: "Disaster Relief",
    coverImage: "/images/nepal-1.jpg",
    gallery: [
      "/images/nepal-1.jpg",
      "/images/nepal-2.jpg",
      "/images/nepal-kids-1.jpg",
      "/images/nepal-3.jpg",
      "/images/nepal-kids-2.jpg",
      "/images/nepal-4.jpg",
      "/images/nepal-kids-3.jpg",
      "/images/nepal-kids-4.jpg",
    ],
    goal: 45000,
    raised: 15709,
    donors: 411,
    hearts: 1284,
    daysLeft: 10,
    createdAt: "2026-08-27",
    organizer: {
      name: "Sunita Adhikari",
      avatar: "/images/organizers/real-w2.jpg",
      location: "Kathmandu, Nepal",
      memberSince: "August 2026",
      campaignsCreated: 2,
    },
    beneficiary: {
      name: "Flood-hit families and orphaned children",
      relationship: "Rasuwa, Nuwakot and Dhading districts",
    },
    // updates are defined in the `overrides` map (dated Aug 27–29, 2026)
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Rajeev L.", amount: 250, message: "My family is from Nuwakot. Thank you for not looking away.", timeAgo: "2h ago" },
      { name: "Anonymous", amount: 100, anonymous: true, timeAgo: "5h ago" },
      { name: "Megan Foster", amount: 50, message: "Those children broke my heart. Please get them blankets.", timeAgo: "10h ago" },
      { name: "Thomas Reid", amount: 500, message: "Saw the footage coming out of Rasuwa. Sending what I can right now.", timeAgo: "1d ago" },
      { name: "Priya Sharma", amount: 30, message: "Praying for everyone still missing.", timeAgo: "1d ago" },
      { name: "Daniel Whitfield", amount: 250, message: "Clean water first. God bless the teams on the ground.", timeAgo: "2d ago" },
    ],
  },

  {
    id: "help-samuel-with-his-amc-treatment",
    title: "Help Samuel fight AMC — a single father asking for help",
    excerpt:
      "Samuel was born with Arthrogryposis Multiplex Congenita (AMC). His dad is raising him completely alone — working, caring, fighting — and the treatment bills are more than one man can carry.",
    story: [
      "My name is Daniela. I'm Samuel's aunt, and I'm writing this for my brother Daniel — Samuel's dad and his only parent. He works day and night for this boy, so I'm the one asking for help on his behalf.",
      "Samuel was born with Arthrogryposis Multiplex Congenita (AMC) — a condition that stiffens and locks his joints and keeps his muscles from developing the way they should. From his very first day, his little body has had to fight for every movement other children make without thinking.",
      "His mother left when the diagnosis got hard. Since then it's been just the two of us. I work every hour I can, and every dollar goes to Samuel — his specialist appointments, his physical therapy, his braces and splints, the helmet that protects his head, the adapted equipment he needs just to sit, sleep and grow safely.",
      "I am not ashamed to say it: I cannot do this alone anymore. AMC doesn't pause. Every month without therapy, Samuel's joints stiffen a little more, and some of that loss is permanent. The doctors are clear — consistent treatment now is the difference between a boy who learns to move, stand and one day walk with support, and a boy whose body closes in on him while we wait.",
      "We are raising $5,000 to cover Samuel's essential treatment: weekly physical therapy sessions, orthopedic follow-ups, new splints and braces as he grows, and the transport to get him to every single appointment. Nothing extra. Nothing wasted. Every dollar goes directly to his care.",
      "If you've ever watched someone you love struggle and felt helpless, you know what my days feel like. Samuel smiles through all of it — through the pain, the exercises, the long drives. He doesn't know we're behind on bills. He just knows his dad is there. I want to keep being able to say that.",
      "🙏 Every donation, no matter how small, brings us closer to the treatment Samuel needs this month. If you cannot donate, please share this fundraiser — it could reach someone who can change this little boy's future.",
      "💙 Please stand with Samuel. And if you can, stand with a father who refuses to give up on his son.",
    ],
    storyImages: ["/images/samuel-2.jpg", "/images/samuel-1.jpg"],
    category: "Health",
    coverImage: "/images/samuel-2.jpg",
    gallery: ["/images/samuel-2.jpg", "/images/samuel-1.jpg"],
    goal: 5000,
    raised: 1976,
    donors: 45,
    hearts: 168,
    daysLeft: 23,
    createdAt: "2026-08-06",
    organizer: {
      name: "Daniela Mercer",
      avatar: "/images/organizers/real-w4.jpg",
      location: "Columbus, Ohio, United States",
      memberSince: "August 2026",
      campaignsCreated: 1,
    },
    beneficiary: {
      name: "Samuel Mercer",
      relationship: "Organizer's nephew — son of her brother Daniel",
    },
    updates: [
      {
        date: "2026-08-28",
        title: "45 donors in the first weeks — thank you",
        body: "We just crossed $1,976. Samuel started his new round of physical therapy this week and his therapist says he's fighting hard. We still need $3,024 to cover the full treatment plan — please keep sharing.",
      },
      {
        date: "2026-08-20",
        title: "New splints fitted — insurance won't cover them",
        body: "Samuel was fitted for new hand and ankle splints as he grows. The quote came back higher than expected and insurance denied the claim. This campaign is now covering that gap too.",
      },
    ],
    verified: true,
    status: "urgent",
    recentDonors: [
      { name: "Sean Sebastian", amount: 20, timeAgo: "12 minutes ago" },
      { name: "Anonymous", amount: 20, message: "Supporting you, cute little guy ❤️", anonymous: true, timeAgo: "34 minutes ago" },
      { name: "Lindsey B.", amount: 30, timeAgo: "1 hour ago" },
      { name: "Kevin Ziegler", amount: 100, message: "Sam, the world is full of kindness and love. It'll find you.", timeAgo: "2 hours ago" },
      { name: "Anonymous", amount: 250, message: "Cute little guy, all these little babies deserve the world and more! God bless them 🙏🏼", anonymous: true, timeAgo: "3 hours ago" },
      { name: "Patrick M.", amount: 50, timeAgo: "2 days ago" },
    ],
  },

  {
    id: "help-lilah-fight-rare-brain-cancer",
    title: "Lilah, 3, danced through brain cancer — now she's fighting for every child who can't",
    excerpt:
      "On the day her baby brother was born, Lilah had a seizure. Doctors found a tumor eating her brain. She was one year old. She survived surgeries, chemo and radiation — and she danced through all of it. But the next child diagnosed with ATRT may not be so lucky. Research is the only thing that changes that.",
    story: [
      "On February 24, 2025, Katelynn gave birth to her son William. It should have been the happiest day of their lives. Instead, it became the day their daughter Lilah's body suddenly went stiff, her eyes rolled back, and she stopped responding.",
      "In the same hospital where a new baby was being welcomed, doctors were telling Lilah's parents something no parent can survive hearing: there was a mass in her brain. It was large. It was aggressive. And it was already stealing her.",
      "The diagnosis was ATRT — atypical teratoid rhabdoid tumor. A name most people cannot pronounce. A cancer so rare and so brutal that when a family hears it, they are usually told to prepare for the worst. Most children do not survive it. The ones who do survive because strangers before them funded the research that built the treatment.",
      "Lilah was one year old when surgeons cut open her skull to remove the tumor. Then came five rounds of chemotherapy so toxic it destroys adult bodies. High-dose chemo with stem-cell rescue. Six weeks of proton radiation. Infections. Fevers. Nights when her parents didn't know if she would see morning.",
      "And through all of it, Lilah danced.",
      "In a hospital gown with tubes attached to her tiny body, she danced for the nurses. She danced in the hallway. She walked into appointments clutching a slice of pizza, smiling like she owned the room. Sweet. Silly. Fiercely mighty. That is who she is.",
      "In mid-December, her family got the words they had prayed for: no evidence of disease. Her spine MRI was clear. Lilah had beaten a monster that kills most children it touches.",
      "But here is the truth that keeps her mother awake at night: ATRT comes back. It comes back for too many children. And when it does, there is almost nothing left to try. The only way to change that ending is research — and research needs money.",
      "Every 2 minutes, somewhere in the world, another child is diagnosed with cancer. Somewhere tonight, a mother is being told her baby has a mass in their brain. That family will stand in the same hallway Lilah's family stood in. They will cry the same tears. They will beg the same God. And whether their child lives or dies will depend, in part, on whether people like us decided to fund the science that saves them.",
      "Lilah's life was saved by research paid for by people who never knew her name. Now her family is asking you to pay it forward — for the next Lilah. For the child who is being diagnosed right now while you read this.",
      "\"I pray every night,\" her mother says, \"let me see the beautiful woman I know she will become. And let her save someone else too.\"",
      "🎗️ Please donate. $20. $50. $100. Whatever your heart allows. Every dollar funds childhood cancer research — the trials, the labs, the science that turns a death sentence into a second chance. If you cannot give, share this page. One share can reach the person who saves a child's life.",
    ],
    storyImages: ["/images/lilah-2.jpg", "/images/lilah-1.jpg"],
    category: "Health",
    coverImage: "/images/lilah-2.jpg",
    gallery: ["/images/lilah-2.jpg", "/images/lilah-1.jpg"],
    goal: 5000,
    raised: 521,
    donors: 24,
    hearts: 203,
    daysLeft: 124,
    createdAt: "2026-01-01",
    organizer: {
      name: "Kelly Sawyer",
      avatar: "/images/organizers/real-w1.jpg",
      location: "Madison, North Carolina, United States",
      memberSince: "January 2026",
      campaignsCreated: 1,
    },
    beneficiary: {
      name: "Lilah Sawyer",
      relationship: "Organizer's daughter",
    },
    updates: [
      {
        date: "2026-08-29",
        title: "New goal: $5,000 to fund the research that saves the next child",
        body: "We raised our goal because Lilah's fight isn't over — and neither is the fight for every child facing ATRT. $5,000 will directly support childhood cancer research: the labs, trials and science that turn diagnoses like Lilah's into survival stories. She danced through cancer. Help us make sure the next child gets to dance too.",
      },
      {
        date: "2026-08-14",
        title: "$521 raised so far — every dollar is research",
        body: "Lilah is doing beautifully — running, dancing, and bossing her baby brother around. Every dollar of this campaign goes to childhood cancer research so more kids get the ending Lilah got. Please keep sharing.",
      },
      {
        date: "2026-07-02",
        title: "Latest scans: still no evidence of disease",
        body: "Lilah's most recent scans remain clear — her spine MRI is completely clean. We cried happy tears in the parking lot. This is what research made possible. Now we fight for the next family.",
      },
    ],
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Emily Follett", amount: 50, message: "In honor of Josefine. Lilah, you are pure sunshine.", timeAgo: "8 minutes ago" },
      { name: "Emil Yonchev", amount: 30, timeAgo: "21 minutes ago" },
      { name: "Anonymous", amount: 100, message: "My son had ATRT. Fund the research. Please.", anonymous: true, timeAgo: "47 minutes ago" },
      { name: "Elizabeth Beard", amount: 20, timeAgo: "1 hour ago" },
      { name: "Katelynn Smoot", amount: 20, message: "For our mighty girl. Keep dancing, Lilah.", timeAgo: "3 hours ago" },
      { name: "Anonymous", amount: 50, message: "No child should ever hear this diagnosis. Take this.", anonymous: true, timeAgo: "5 hours ago" },
    ],
  },



  {
    id: "redeemers-hope-orphanage-uganda",
    title: "40 orphans in Uganda are out of food — Redeemer's Hope is their only family",
    excerpt:
      "At Redeemer's Hope Orphanage in Uganda, children who lost both parents wake up every day to empty shelves. No clean water, no medicine, no school fees — just a small team of volunteers refusing to let them give up.",
    story: [
      "There are children in this world who have no one. No mother. No father. No one coming. In Uganda, dozens of them end up at the same small door: Redeemer's Hope Orphanage.",
      "These children lost their parents to disease, poverty and tragedy — and now they are struggling with the most basic needs a human being can have: clean water, one real meal a day, clothes without holes, a roof that doesn't leak when it rains, a classroom to sit in, and medicine when fever comes at night.",
      "The team at Redeemer's Hope has given everything they have. They stretch every shilling until it breaks. They skip their own meals so the children eat. But love doesn't pay for rice, and faith doesn't buy antibiotics. They cannot do this alone anymore — and the children's needs don't wait for a better month.",
      "When a child at the orphanage gets sick, there is no insurance card. There is no emergency fund. There is a volunteer holding a feverish child and praying someone, somewhere, decides to care. Tonight, that someone could be you.",
      "Every dollar raised here goes directly to the orphanage: food for the month ahead, clean water, school fees so these kids aren't condemned to repeat the poverty that orphaned them, clothing, bedding, and the essential healthcare that stands between a treatable infection and a funeral no child should ever need.",
      "For these children, hope isn't a feeling — it's a plate of food, a safe bed, a school uniform. Things you can literally buy for them today.",
      "🙏 Please donate whatever you can. $20 feeds a child. $100 stocks the medicine shelf. And if you cannot give, share this page — one share can reach the person who changes forty lives at once.",
    ],
    storyImages: ["/images/redeemers-hope-1.jpg"],
    category: "Children & Family",
    coverImage: "/images/redeemers-hope-1.jpg",
    gallery: ["/images/redeemers-hope-1.jpg"],
    goal: 10000,
    raised: 5470,
    donors: 248,
    hearts: 312,
    daysLeft: 12,
    createdAt: "2025-03-06",
    organizer: {
      name: "Grace Nabirye",
      avatar: "/images/organizers/real-w3.jpg",
      location: "Jinja, Uganda",
      memberSince: "March 2025",
      campaignsCreated: 1,
    },
    beneficiary: {
      name: "Redeemer's Hope Orphanage",
      relationship: "Orphanage in Uganda",
    },
    updates: [
      {
        date: "2026-08-21",
        title: "248 donors — we raised the goal to $10,000",
        body: "You responded so fast that we hit the original $6,000 target in days. Because the need is still urgent, we raised the goal to $10,000 so we can cover the next three months of food, clean water, school fees and medicine for all 40 children. Every dollar still goes directly to the orphanage.",
      },
      {
        date: "2026-07-30",
        title: "Clean water tank repaired",
        body: "Thanks to your donations, the orphanage's water tank was repaired and refilled. The children now have clean drinking water every day. Next priority: medicine supplies before the rainy season.",
      },
    ],
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Kauser N.", amount: 100, message: "These children deserve the world. God bless them.", timeAgo: "6 minutes ago" },
      { name: "Giuseppina P.", amount: 30, timeAgo: "18 minutes ago" },
      { name: "Akhona M.", amount: 50, message: "From South Africa with love. Keep fighting for them.", timeAgo: "41 minutes ago" },
      { name: "Juliette P.", amount: 20, timeAgo: "1 hour ago" },
      { name: "Qasim P.", amount: 20, timeAgo: "3 hours ago" },
      { name: "Anonymous", amount: 250, message: "Feed them. No child should sleep hungry tonight.", anonymous: true, timeAgo: "6 hours ago" },
    ],
  },



  {
    id: "ayuda-a-ollie-a-luchar-contra-su-tumor-cerebral",
    lang: "es",
    title: "Ayuda a Ollie a luchar contra su tumor cerebral",
    excerpt:
      "Ollie tiene un tumor cerebral y sus convulsiones son cada vez más violentas. Katherine ya gastó todo lo que tenía — su tratamiento no puede esperar otra semana.",
    story: [
      "Mi nombre es Katherine Miller y estoy pidiendo ayuda para mi perro, Ollie.",
      "Ollie es mi bebé, mi mejor amigo y quien ha estado a mi lado durante años. Ha dormido cerca de mí, me ha seguido por toda la casa, me ha consolado cuando lloraba y me ha dado su amor en momentos en los que me sentía completamente sola.",
      "Pero ahora estoy viendo cómo sufre, y eso me está destrozando.",
      "Todo comenzó con pequeños cambios. Ollie parecía cansado, confundido y ya no era él mismo. Entonces, un día, su cuerpo comenzó a temblar repentinamente. Se puso débil, asustado y desorientado, y yo me quedé paralizada porque no entendía qué estaba ocurriendo. Lo sostuve entre mis brazos mientras lloraba, repetía su nombre y le rogaba que se quedara conmigo.",
      "Desde entonces, ha estado sufriendo convulsiones y episodios similares a derrames cerebrales. En un momento está aquí conmigo y, al siguiente, su cuerpo comienza a temblar de manera incontrolable, su mirada se pierde, apenas puede controlar sus movimientos y yo me siento impotente viendo a mi bebé sufrir frente a mí.",
      "Cada vez que sucede, pienso que voy a perderlo.",
      "Ya he gastado todo lo que tenía tratando de descubrir qué le ocurría. Consultas veterinarias, pruebas, atención de emergencia y exámenes: hice todo lo que pude porque no podía quedarme de brazos cruzados viendo cómo empeoraba.",
      "El veterinario me dijo que Ollie tiene un tumor cerebral y que necesita tratamiento urgente. Esto no puede esperar. Cada convulsión somete su cuerpo a más estrés y podría causarle más daño cerebral.",
      "El veterinario también le recetó fenobarbital para ayudar a controlar las convulsiones, pero el costo del medicamento, las consultas de seguimiento, los exámenes y el tratamiento es más de lo que puedo pagar por mi cuenta.",
      "Si Ollie no recibe pronto la atención que necesita, los episodios podrían volverse más frecuentes, más violentos y más difíciles de superar para su cuerpo. Podría perder aún más el control, debilitarse, dejar de comer, tener dificultades para caminar o sufrir una convulsión tan grave que quizá no vuelva a despertar.",
      "Me duele muchísimo saber que, después de tantos años amándome incondicionalmente, el dinero podría ser la razón por la que no pueda salvarlo.",
      "No estoy preparada para perder a mi mejor amigo. Por favor, ayúdenme a salvar a Ollie. 🙏🐾💔",
    ],
    storyImages: ["/images/bff-ollie-2.jpg", "/images/bff-ollie-3.jpg"],
    category: "Animals & Pets",
    coverImage: "/images/bff-ollie-1.jpg",
    gallery: ["/images/bff-ollie-1.jpg", "/images/bff-ollie-2.jpg", "/images/bff-ollie-3.jpg"],
    goal: 5000,
    raised: 950,
    donors: 19,
    hearts: 164,
    daysLeft: 6,
    organizer: {
      name: "Katherine Miller",
      avatar: "/images/bff-ollie-organizer.png",
      location: "Kentucky, Estados Unidos",
      memberSince: "julio de 2026",
      campaignsCreated: 1,
    },
    beneficiary: { name: "Ollie", relationship: "Su perro" },
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Melissa Martinez", amount: 100, message: "Estoy orando por Ollie. Aguanta, campeón.", timeAgo: "Hace 4 minutos" },
      { name: "Madison Jones", amount: 30, message: "Mantente fuerte — esta comunidad está contigo.", timeAgo: "Hace 18 minutos" },
      { name: "Anonymous", amount: 50, anonymous: true, timeAgo: "Hace 35 minutos" },
      { name: "Sarah Perez", amount: 100, message: "Gracias por compartir tu historia. Ollie merece esta lucha.", timeAgo: "Hace 1 hora" },
      { name: "Harper Gonzalez", amount: 500, message: "Ningún perrito debería sufrir por falta de dinero.", timeAgo: "Hace 2 horas" },
      { name: "Amanda Baker", amount: 20, timeAgo: "Hace 3 horas" },
    ],
  },



  {
    id: "help-robert-afford-scleral-lenses-and-eye-surgery",
    title: "Help Robert afford scleral lenses and eye surgery",
    excerpt: "Robert survived Stevens-Johnson Syndrome as a child, but it destroyed most of his vision. A specialist can save his one good eye — insurance covers none of it.",
    story: [
      "My name is Robert Brooks, and I'm asking for help because I am scared of losing the little vision I have left.",
      "When I was a child, I survived Stevens-Johnson Syndrome, a rare and life-threatening disease that almost took my life. I survived, but it damaged my eyes and left me living with very limited vision. I only have one good eye left — the other is badly damaged.",
      "Since then, my life has never been normal. Simple things that other people do without thinking are hard for me. Reading, walking outside, recognizing faces, getting around safely, cooking, working, and living independently all take so much effort. Some days I feel trapped inside my own body, trying to survive a world I can barely see.",
      "All of this has also triggered severe anxiety and depression. The constant fear of losing more vision, the frustration of depending on others, and the loneliness of living in darkness have taken a heavy toll on my mind. There are days when the panic attacks are so strong that I can barely breathe, and the depression makes me feel like I am drowning in hopelessness. I have tried so many medications, but many of them either did not help or made me feel worse. I feel alone, overwhelmed, and exhausted from trying to be strong all the time.",
      "But now I finally found a specialist in New York who can help me. I need two things urgently: specialized scleral lenses that can dramatically improve my vision and reduce the 20+ eye drops I take every day, and a complex surgery on my only good eye to try to restore better sight.",
      "The problem is that my insurance will not cover any of it, and the cost is six figures. The follow-up appointments are every six weeks, and I can't afford all of that on my own. I've held on to this dream of seeing better for 33 years, and every time I get close, it gets pulled away.",
      "I am a strong person, but there is only so much a person can take. I don't want to live with this burden my whole life. I just want a chance to see better.",
      "I am not asking for luxury. I am asking for a chance to see better, live with more independence, and not feel so alone in this fight. Please, if God touches your heart, help me get this surgery and the specialized lenses. Any donation, no matter how small, brings me one step closer to saving my eyes.",
      "If you cannot donate, please share my story and say a prayer for me. I am tired, I am scared, and I need help urgently. 🙏",
    ],
    category: "Health",
    coverImage: "/images/bff-robert-eyes-1.png",
    gallery: ["/images/bff-robert-eyes-1.png", "/images/bff-robert-eyes-2.png"],
    goal: 20000,
    raised: 5435,
    donors: 118,
    hearts: 392,
    daysLeft: 24,
    organizer: { name: "Robert Brooks", avatar: "/images/robert-organizer.png", location: "Williamsport, PA" },
    beneficiary: { name: "Robert Brooks", relationship: "Self" },
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Anonymous", amount: 20, anonymous: true, message: "Praying your sight is restored.", timeAgo: "6 min ago" },
      { name: "Diane Kessler", amount: 30, message: "You are not alone, Robert.", timeAgo: "24 min ago" },
      { name: "Owen Marchetti", amount: 50, timeAgo: "48 min ago" },
      { name: "Priya Raghunath", amount: 100, message: "Hoping the surgery changes everything.", timeAgo: "1h ago" },
      { name: "Anonymous", amount: 250, anonymous: true, timeAgo: "2h ago" },
      { name: "Gregory Alsop", amount: 500, message: "Keep holding on. Help is coming.", timeAgo: "3h ago" },
    ],
  },
  {

    id: "help-support-isla-and-her-family",
    title: "Help support Isla's journey through leukaemia",
    excerpt: "Two-year-old Isla was just diagnosed with acute lymphoblastic leukaemia. Help her parents stay by her side through treatment.",
    story: [
      "Our dear friends Gena and Riley have just received the most devastating news a parent could ever imagine — their beautiful 2-year-old daughter Isla has been diagnosed with B-cell acute lymphoblastic leukaemia.",
      "In an instant, their world has been turned upside down. Isla has already begun intensive treatment, and the road ahead will be long and incredibly tough.",
      "Gena and Riley are also parents to 5-year-old Flynn, and Gena is currently 35 weeks pregnant, with baby number three due in just a few weeks. In the middle of this unimaginable storm, they are doing everything they can to hold their little family together.",
      "We are hoping to raise enough to cover Riley's income — so he can step away from work and be fully present with Isla during her treatment, and support Gena as she prepares to give birth. Your donations will go directly toward medical expenses, everyday bills, and caring for Flynn and their soon-to-arrive newborn.",
      "This is a family who would never ask for help — but they desperately need it right now. Any amount, big or small, will make a real difference. And if you can't give, please share this with your community. Every show of support counts.",
    ],
    category: "Health",
    coverImage: gfm("92186769_1751024351724427_r"),
    gallery: [
      gfm("92186769_1751024351724427_r"),
      gfm("92186769_1751024018368813_r"),
      gfm("92186769_1751024293245126_r"),
      gfm("92186769_1751024315397860_r"),
    ],
    goal: 80000,
    raised: 21312,
    donors: 233,
    hearts: 604,
    daysLeft: 26,
    organizer: { name: "Jorgia Bellamy", avatar: "/images/organizers/f9.jpg", location: "Austin, TX" },
    beneficiary: { name: "Isla", relationship: "Daughter of Gena & Riley" },
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Anonymous", amount: 20, anonymous: true, message: "Sending strength to little Isla.", timeAgo: "8 min ago" },
      { name: "Valentina Navarro", amount: 30, message: "Praying for your family.", timeAgo: "35 min ago" },
      { name: "Suleka Kastin", amount: 50, timeAgo: "50 min ago" },
      { name: "Marcus Hensley", amount: 100, message: "Stay strong, Isla.", timeAgo: "1h ago" },
      { name: "Anonymous", amount: 250, anonymous: true, timeAgo: "2h ago" },
      { name: "Rachel Lindqvist", amount: 500, message: "So much love from our family to yours.", timeAgo: "3h ago" },
    ],
  },
  {
    id: "save-jazzys-life-brain-cancer",
    title: "Save Jazzy's life from brain cancer & homelessness",
    excerpt: "Jazzy is fighting an aggressive brain tumor while her family faces losing their home. Help cover treatment and shelter.",
    story: [
      "Jazzy was diagnosed with an aggressive brain tumor earlier this year. Between chemotherapy, radiation, and specialist visits, her family has fallen behind on rent and is now days away from being evicted.",
      "Her parents left their jobs to care for her full-time. Every ounce of energy goes into getting Jazzy to her next appointment, her next scan, her next infusion.",
      "Funds raised will go directly toward medical bills, transportation to the cancer center, and keeping a roof over Jazzy's head while she fights for her life.",
      "Any contribution — no matter how small — brings this family one step closer to stability and healing. Thank you for standing with Jazzy.",
    ],
    category: "Health",
    coverImage: "/images/gfm-103899599_1779234005640833.png",
    gallery: ["/images/gfm-103899599_1779234005640833.png"],
    goal: 75000, raised: 18420, donors: 312, hearts: 640, daysLeft: 22,
    organizer: { name: "Jasmine's Family", avatar: "/images/organizers/f2.jpg", location: "Los Angeles, CA" },
    beneficiary: { name: "Jazzy", relationship: "Daughter" },
    verified: true, status: "urgent", recentDonors: donorSample, featured: true,
  },
  {
    id: "julian-liver-transplant",
    title: "Help us prepare Julián for his liver transplant",
    excerpt: "Julián needs a life-saving liver transplant. His family is raising funds for hospital costs, travel, and post-op care.",
    story: [
      "Julián was born with a rare liver condition and, after years of specialist care, doctors have determined he needs a full liver transplant to survive.",
      "His family will need to relocate near the transplant center for months of pre-op evaluations, the surgery itself, and a long recovery.",
      "Every dollar helps cover medical costs not paid by insurance, lodging near the hospital, and the specialized nutrition and medication Julián will need before and after surgery.",
      "Thank you for walking alongside Julián and his family in the hardest chapter of their lives.",
    ],
    category: "Children & Family",
    coverImage: "/images/gfm-105770239_1783372668541870.jpg",
    gallery: ["/images/gfm-105770239_1783372668541870.jpg"],
    goal: 45000, raised: 12680, donors: 347, hearts: 512, daysLeft: 30,
    organizer: { name: "Familia de Julián", avatar: "/images/organizers/m2.jpg", location: "Miami, FL" },
    beneficiary: { name: "Julián", relationship: "Son" },
    verified: true, status: "urgent", recentDonors: donorSample, featured: true,
  },
  {
    id: "for-alana-with-love",
    title: "For Alana with Love",
    excerpt: "In June, three-year-old Alana's world changed. Help her parents Mara and Ryan cover medical care and recovery.",
    story: [
      "This fundraiser is for Mara, Ryan, and their three-year-old daughter Alana Mercer. In June, their world changed when their beautiful, bright girl was diagnosed with a serious illness.",
      "Alana's treatment plan requires long hospital stays and specialized care that stretches far beyond what insurance covers.",
      "Funds will go directly to medical expenses, travel to and from the pediatric hospital, and everyday costs so Mara and Ryan can focus on being with Alana.",
    ],
    category: "Children & Family",
    coverImage: sf("X30xX6S0TyGqHELCJMP6kw"), gallery: [sf("X30xX6S0TyGqHELCJMP6kw")],
    goal: 50000, raised: 24300, donors: 486, hearts: 720, daysLeft: 35,
    organizer: { name: "Alana Mercer", avatar: "/images/organizers/f1.jpg", location: "Boston, MA" },
    beneficiary: { name: "Alana Mercer", relationship: "Daughter of Mara & Ryan" },
    verified: true, status: "active", recentDonors: donorSample, loved: true,
  },
  {
    id: "pat-behan-als",
    title: "Support Pat Holloway in his fight against ALS",
    excerpt: "Diagnosed with ALS at 34, Pat and his family need help with home modifications, adaptive equipment, and care.",
    story: [
      "In May 2022, at just 34 years old, Patrick 'Pat' Behan was diagnosed with ALS (amyotrophic lateral sclerosis) — also known as Lou Gehrig's disease.",
      "ALS is a progressive disease with no cure. Pat and his family are focused on maintaining quality of life through adaptive equipment, home modifications, and specialized care.",
      "Every donation helps cover the mounting costs of ALS care that insurance does not — from wheelchairs and communication devices to full-time caregiving.",
    ],
    category: "Health",
    coverImage: sf("DyTEZMD3TaeShpHHKNzbQA"), gallery: [sf("DyTEZMD3TaeShpHHKNzbQA")],
    goal: 100000, raised: 48200, donors: 612, hearts: 890, daysLeft: 60,
    organizer: { name: "Behan Holloway", avatar: "/images/organizers/m1.jpg", location: "Chicago, IL" },
    beneficiary: { name: "Pat Holloway", relationship: "Friend & family" },
    verified: true, status: "active", recentDonors: donorSample, featured: true,
  },
  {
    id: "find-cure-mecfs",
    title: "Find a cure for ME/CFS",
    excerpt: "Whitney's annual birthday fundraiser supports Dr. Ronald W. Davis's research into ME/CFS, a devastating chronic illness.",
    story: [
      "Welcome to my birthday fundraiser to find a cure for ME/CFS. Over the last 4 years, we have raised over $185,000 for Ronald W. Davis's research team at Stanford.",
      "ME/CFS (myalgic encephalomyelitis / chronic fatigue syndrome) affects millions worldwide, leaving many bedridden and unable to work. There is currently no cure and few effective treatments.",
      "Every dollar raised goes directly to the Open Medicine Foundation to accelerate research toward diagnostics and treatment.",
    ],
    category: "Health",
    coverImage: sf("fZTKoE8kR020dIsIaHTlpg"), gallery: [sf("fZTKoE8kR020dIsIaHTlpg")],
    goal: 60000, raised: 41200, donors: 428, hearts: 502, daysLeft: 45,
    organizer: { name: "Whitney Callister", avatar: "/images/organizers/f6.jpg", location: "Palo Alto, CA" },
    verified: true, status: "active", recentDonors: donorSample,
  },
  {
    id: "kari-erickson-medical",
    title: "Kari Lindholm medical support",
    excerpt: "Kari is in the middle of a clinical trial. Help her family cover treatment cycles, travel, and lost wages.",
    story: [
      "Kari is nearing the end of cycle 2 of her clinical trial. She just completed the medication portion and is now in a 7-day grace window before the next round of scans.",
      "The trial has offered new hope, but it also means constant travel, missed work, and rising out-of-pocket costs for her family.",
      "Your donation helps cover cycles of treatment, transportation to the trial center, and daily living while Kari focuses on healing.",
    ],
    category: "Health",
    coverImage: sf("pjzCDbO3S9yaAZQSUAyhXw"), gallery: [sf("pjzCDbO3S9yaAZQSUAyhXw")],
    goal: 40000, raised: 15600, donors: 218, hearts: 340, daysLeft: 28,
    organizer: { name: "CJ Ledoux", avatar: "/images/organizers/f10.jpg", location: "Minneapolis, MN" },
    beneficiary: { name: "Kari Lindholm", relationship: "Friend" },
    verified: true, status: "urgent", recentDonors: donorSample,
  },
  {
    id: "baby-conor-support",
    title: "Support for baby Conor",
    excerpt: "Newborn Conor arrived unexpectedly during a family visit to the U.S. Help cover NICU and international care.",
    story: [
      "I'm writing on behalf of my sister Lindsey, her husband Sean, and their newborn son Conor Seamas. While visiting the U.S. from London for the holidays, Lindsey went into early labor.",
      "Conor is now in the NICU and the family is navigating both American medical bills and an extended stay far from home.",
      "Funds will help cover hospital costs, extended lodging, and safely getting baby Conor home to London when he is strong enough to travel.",
    ],
    category: "Children & Family",
    coverImage: sf("xv4Hp1HMQHmbHRoYCS6TgA"), gallery: [sf("xv4Hp1HMQHmbHRoYCS6TgA")],
    goal: 35000, raised: 9800, donors: 156, hearts: 240, daysLeft: 20,
    organizer: { name: "Hilary Ashmore", avatar: "/images/organizers/f3.jpg", location: "New York, NY" },
    beneficiary: { name: "Baby Conor", relationship: "Nephew" },
    verified: true, status: "urgent", recentDonors: donorSample,
  },
  {
    id: "caitie-sokley",
    title: "Standing with Caitie Marrow",
    excerpt: "Caitie has been hospitalized since October 31, spending most of that time in the ICU. Her family needs support.",
    story: [
      "As many of you know, Caitie has been in the hospital since October 31 — nearly 50 days at last count. Almost the entire time has been spent in the ICU.",
      "Her family is by her side around the clock, taking unpaid leave and stretched thin by mounting costs.",
      "Every donation helps with medical bills not covered by insurance, lodging near the hospital, and everyday support so the family can stay focused on Caitie's recovery.",
    ],
    category: "Health",
    coverImage: sf("xBxkDH5qSsCZqXbfNxTZ7w"), gallery: [sf("xBxkDH5qSsCZqXbfNxTZ7w")],
    goal: 55000, raised: 32400, donors: 401, hearts: 580, daysLeft: 15,
    organizer: { name: "Patrick Marrow", avatar: "/images/organizers/m3.jpg", location: "Atlanta, GA" },
    beneficiary: { name: "Caitie Marrow", relationship: "Daughter" },
    verified: true, status: "urgent", recentDonors: donorSample, loved: true,
  },
  {
    id: "randy-medical-dental",
    title: "Medical and dental support for Randy",
    excerpt: "Randy is a soloist with the Oklahoma City Ballet facing steep medical and dental costs. Help him get back on his feet.",
    story: [
      "Hi, my name is Randolph — most people know me as Randy. I'm a soloist with the Oklahoma City Ballet and your favorite bartender at Broadway 10.",
      "This year I've been hit with unexpected medical and dental costs that have completely outpaced what my insurance covers.",
      "Any support helps me get back to full health, back on stage, and back behind the bar. Thank you for being part of my extended family.",
    ],
    category: "Health",
    coverImage: sf("qLbmeKpbQba4_jmoBpcmvw"), gallery: [sf("qLbmeKpbQba4_jmoBpcmvw")],
    goal: 15000, raised: 6420, donors: 148, hearts: 210, daysLeft: 25,
    organizer: { name: "Randolph Escobedo", avatar: "/images/organizers/m8.jpg", location: "Oklahoma City, OK" },
    verified: true, status: "active", recentDonors: donorSample,
  },
  {
    id: "christmas-for-charlotte",
    title: "Christmas for Charlotte",
    excerpt: "Help brighten Charlotte's holidays as she and her family navigate the weight of a serious childhood illness.",
    story: [
      "In a world where innocence and laughter go hand in hand, it's hard to fathom the devastating weight of illness — especially when it touches the life of a child.",
      "This fundraiser is a way to lift some of that weight off Charlotte's family this Christmas, covering treatment costs, travel, and giving them a chance to just be together as a family.",
      "Every gift helps this little girl feel loved, seen, and hopeful during a season that should be full of magic.",
    ],
    category: "Children & Family",
    coverImage: sf("gSlFtzNOTSOUeAwjnDxJMA"), gallery: [sf("gSlFtzNOTSOUeAwjnDxJMA")],
    goal: 20000, raised: 8900, donors: 194, hearts: 320, daysLeft: 18,
    organizer: { name: "Bethie Vaughn", avatar: "/images/organizers/f5.jpg", location: "Nashville, TN" },
    beneficiary: { name: "Charlotte", relationship: "Family friend" },
    verified: true, status: "active", recentDonors: donorSample,
  },
  {
    id: "standing-with-mieke",
    title: "Standing with Mieke",
    excerpt: "Mieke's cancer stopped responding to Brukinsa. The family is raising funds for the next line of treatment.",
    story: [
      "Since our last update, we learned that Brukinsa (zanubrutinib) is no longer effective at controlling Mieke's cancer. Her care team is moving to the next line of treatment.",
      "The Takahara family is rallying around Mieke as she prepares for new therapies, additional hospital stays, and specialist consultations.",
      "Every gift helps cover the medications, travel, and support Mieke and her family need in this next chapter of her fight.",
    ],
    category: "Health",
    coverImage: sf("htgV5UkGQamksOh2l5Tm8g"), gallery: [sf("htgV5UkGQamksOh2l5Tm8g")],
    goal: 80000, raised: 51200, donors: 528, hearts: 710, daysLeft: 40,
    organizer: { name: "Liesbet Vandroog", avatar: "/images/organizers/f7.jpg", location: "Seattle, WA" },
    beneficiary: { name: "Mieke Takahara", relationship: "Family friend" },
    verified: true, status: "active", recentDonors: donorSample, featured: true,
  },
  {
    id: "charlotte-recovering-rebuilding",
    title: "Recovering & rebuilding — Charlotte's story",
    excerpt: "Charlotte's parents Logan and Jordyn have already shown incredible strength. Help their family rebuild after a devastating year.",
    story: [
      "Charlotte's story begins with two parents, Logan and Jordyn, who have already learned more about strength and perseverance than most families ever have to.",
      "After a devastating year of medical challenges, the family is now in a phase of rebuilding — physically, emotionally, and financially.",
      "Your donation helps cover ongoing therapy for Charlotte, home adjustments, and stability while Logan and Jordyn keep showing up for their daughter.",
    ],
    category: "Children & Family",
    coverImage: sf("TQ67OU73RRSFeXk8D1agwg"), gallery: [sf("TQ67OU73RRSFeXk8D1agwg")],
    goal: 45000, raised: 17400, donors: 268, hearts: 390, daysLeft: 32,
    organizer: { name: "Mason Ashford", avatar: "/images/organizers/m9.jpg", location: "Denver, CO" },
    beneficiary: { name: "Charlotte", relationship: "Family friend" },
    verified: true, status: "active", recentDonors: donorSample,
  },
  {
    id: "gift-of-grace",
    title: "The gift of Grace",
    excerpt: "Fifteen-month-old Gracie has shown extraordinary courage. Help her family cover the specialist care she needs.",
    story: [
      "Sweet Grace Mae ('Gracie') Lindquist is just 15 months old and has shown more courage in her short life than most of us will ever know.",
      "Since birth, Gracie has needed round-the-clock specialist care, multiple procedures, and constant monitoring — all while her family pours everything they have into her recovery.",
      "Your gift helps cover Gracie's medical bills, travel to appointments, and gives her family a little room to breathe.",
    ],
    category: "Children & Family",
    coverImage: sf("Vl3AxOOwRGq5znnHKJsRSg"), gallery: [sf("Vl3AxOOwRGq5znnHKJsRSg")],
    goal: 30000, raised: 14200, donors: 302, hearts: 450, daysLeft: 24,
    organizer: { name: "Mikaela Thorsen", avatar: "/images/organizers/f1.jpg", location: "Dallas, TX" },
    beneficiary: { name: "Grace Mae Lindquist", relationship: "Niece" },
    verified: true, status: "active", recentDonors: donorSample, loved: true,
  },
  {
    id: "cameron-accessible-life",
    title: "Cameron's accessible life fund",
    excerpt: "Cameron acquired a serious infection at birth. Help fund adaptive equipment and accessible living for his growing needs.",
    story: [
      "In 2020, Matt and Olivia Adams welcomed their second son, Cameron. Shortly after Cam's birth, it was discovered that he had contracted a serious infection that has shaped every day of his life since.",
      "As Cameron grows, so do his needs for adaptive equipment, home modifications, and specialized therapy.",
      "This fund is dedicated to giving Cameron a life full of access, opportunity, and dignity. Thank you for being part of his village.",
    ],
    category: "Children & Family",
    coverImage: sf("CGPHEUlCS3G37YXjUSLQsA"), gallery: [sf("CGPHEUlCS3G37YXjUSLQsA")],
    goal: 60000, raised: 28900, donors: 372, hearts: 480, daysLeft: 50,
    organizer: { name: "Allie Kestrel", avatar: "/images/organizers/f6.jpg", location: "Columbus, OH" },
    beneficiary: { name: "Cameron Whitlock", relationship: "Nephew" },
    verified: true, status: "active", recentDonors: donorSample,
  },
  {
    id: "savannah-healing-journey",
    title: "Support Savannah's healing journey",
    excerpt: "Savannah was brutally attacked in North Carolina and is now recovering from severe injuries. Help her family through recovery.",
    story: [
      "Sweet Savannah was brutally attacked in North Carolina on June 14 and is now suffering from severe injuries. Her recovery will be long and demanding.",
      "The family has had to relocate near the trauma center and pause almost everything else to be with Savannah every step of the way.",
      "Your gift covers medical costs, therapy, and safe housing as Savannah heals — physically and emotionally.",
    ],
    category: "Health",
    coverImage: sf("ntEZvai5SUmpBo7mrBttLQ"), gallery: [sf("ntEZvai5SUmpBo7mrBttLQ")],
    goal: 70000, raised: 39800, donors: 512, hearts: 690, daysLeft: 20,
    organizer: { name: "Kyle Rautio", avatar: "/images/organizers/m10.jpg", location: "Charlotte, NC" },
    beneficiary: { name: "Savannah", relationship: "Family friend" },
    verified: true, status: "urgent", recentDonors: donorSample, featured: true,
  },
  {
    id: "hector-lung-transplant",
    title: "Hector needs a lung transplant",
    excerpt: "After severe complications from influenza A, Hector needs a life-saving lung transplant. Help his family fund the fight.",
    story: [
      "Hector tested positive for influenza A on 03/28/22. Two days later he was admitted to Integris Hospital, and within hours was intubated with fluctuating blood pressure.",
      "The damage to his lungs is severe and his medical team has determined he needs a full lung transplant to survive long-term.",
      "The costs of transplant evaluation, surgery, and post-op care are staggering. Every donation brings Hector closer to a second chance.",
    ],
    category: "Health",
    coverImage: sf("z9N0yGaORz2efCElY1upOQ"), gallery: [sf("z9N0yGaORz2efCElY1upOQ")],
    goal: 150000, raised: 62400, donors: 704, hearts: 950, daysLeft: 55,
    organizer: { name: "Hector Villalba", avatar: "/images/organizers/m2.jpg", location: "Oklahoma City, OK" },
    verified: true, status: "urgent", recentDonors: donorSample, featured: true,
  },
  {
    id: "dan-thienes-recovery",
    title: "Support Dan's recovery after serious accident",
    excerpt: "Dan was in a serious car accident and will be out of work for months. Help friends and family cover the gap.",
    story: [
      "Our friend Dan Corliss recently experienced a serious car accident that will keep him out of work for the next several months.",
      "While we're respecting his privacy on medical details, what we can say is that Dan's road to recovery is long and the bills are already stacking up.",
      "Every donation helps cover medical costs, rent, and living expenses while Dan focuses on healing.",
    ],
    category: "Health",
    coverImage: sf("cqbTEIeWQeaSnvFbK1648A"), gallery: [sf("cqbTEIeWQeaSnvFbK1648A")],
    goal: 25000, raised: 11200, donors: 214, hearts: 280, daysLeft: 30,
    organizer: { name: "Beth Carrow", avatar: "/images/organizers/f1.jpg", location: "Milwaukee, WI" },
    beneficiary: { name: "Dan Corliss", relationship: "Friend" },
    verified: true, status: "active", recentDonors: donorSample,
  },
  {
    id: "itamar-rehabilitation",
    title: "Itamar rehabilitation support",
    excerpt: "A family caught up in war needs long-term rehabilitation support. Stand with Itamar and his family.",
    story: [
      "In the midst of this bloody war, which has touched practically every Israeli on some level, we have found ourselves personally involved in Itamar's long road to rehabilitation.",
      "Itamar's care requires extended hospital stays, specialized therapy, and adaptive equipment that stretches far beyond what his family can cover.",
      "Every donation helps fund the rehab, equipment, and support Itamar needs to rebuild his life.",
    ],
    category: "Health",
    coverImage: sf("_aUlST3fRA-dRKS9KKOFYg"), gallery: [sf("_aUlST3fRA-dRKS9KKOFYg")],
    goal: 90000, raised: 34600, donors: 388, hearts: 520, daysLeft: 45,
    organizer: { name: "David Barkai", avatar: "/images/organizers/m4.jpg", location: "Tel Aviv, IL" },
    beneficiary: { name: "Itamar", relationship: "Family friend" },
    verified: true, status: "active", recentDonors: donorSample,
  },
  {
    id: "kinslee-fight-leukemia",
    title: "Help Kinslee fight leukemia",
    excerpt: "After months of unexplained symptoms, 10-year-old Kinslee was diagnosed with lymphoblastic leukemia. Help her family fight.",
    story: [
      "After months of unexplained symptoms, 10-year-old Kinslee Braddock was diagnosed with lymphoblastic leukemia.",
      "She is now in an intensive treatment protocol with frequent hospital stays, chemotherapy, and long recovery windows between cycles.",
      "Every dollar helps her family cover medical bills, travel to the children's hospital, and simply be present with Kinslee through every step.",
    ],
    category: "Children & Family",
    coverImage: sf("DXOEpqU2SmmCVakcZc6GRA"), gallery: [sf("DXOEpqU2SmmCVakcZc6GRA")],
    goal: 50000, raised: 22800, donors: 356, hearts: 500, daysLeft: 28,
    organizer: { name: "Johnathan Feldman", avatar: "/images/organizers/m6.jpg", location: "Phoenix, AZ" },
    beneficiary: { name: "Kinslee Braddock", relationship: "Family friend" },
    verified: true, status: "urgent", recentDonors: donorSample, loved: true,
  },
  {
    id: "lindsay-kervick-als",
    title: "Lindsay Danforth's ALS fund",
    excerpt: "Lindsay is a chiropractor and beloved friend. ALS is trying to cut in — help her family through what's next.",
    story: [
      "'Still adjusting spines and attitudes, even with ALS trying to cut in.' Most of you know Lindsay — the woman who could make you laugh even on your worst day.",
      "Life has unfortunately handed Lindsay and her family an ALS diagnosis, and with it a mountain of costs for adaptive equipment, in-home care, and modifications.",
      "Every donation helps Lindsay keep living life fully — surrounded by the people she loves.",
    ],
    category: "Health",
    coverImage: sf("0WsXKV-_R9aVI_PAgehYmw"), gallery: [sf("0WsXKV-_R9aVI_PAgehYmw")],
    goal: 80000, raised: 36200, donors: 442, hearts: 610, daysLeft: 40,
    organizer: { name: "Kristopher Danforth", avatar: "/images/organizers/m12.jpg", location: "Portland, OR" },
    beneficiary: { name: "Lindsay Danforth", relationship: "Sister-in-law" },
    verified: true, status: "active", recentDonors: donorSample,
  },
  {
    id: "ryders-rehab",
    title: "Ryder's rehab at Apex Brain Center",
    excerpt: "Ryder is receiving specialized brain treatment at Apex Brain Center in Asheville. Help fund the next phase of care.",
    story: [
      "Thank you to everyone whose donations have made it possible for Ryder to receive treatment at the Apex Brain Center in Asheville, NC.",
      "Ryder is now in the next phase of his care, which requires ongoing sessions, evaluations, and extended stays away from home.",
      "Your continued support helps cover treatment costs, lodging, and travel as Ryder keeps making incredible progress.",
    ],
    category: "Health",
    coverImage: sf("poSGBS_yTUOS6M2tYGawig"), gallery: [sf("poSGBS_yTUOS6M2tYGawig")],
    goal: 40000, raised: 21400, donors: 296, hearts: 380, daysLeft: 33,
    organizer: { name: "Janet Cobbett", avatar: "/images/organizers/f5.jpg", location: "Asheville, NC" },
    beneficiary: { name: "Ryder", relationship: "Grandson" },
    verified: true, status: "active", recentDonors: donorSample,
  },
  {
    id: "seans-accident",
    title: "Sean's recovery from a head-on collision",
    excerpt: "Sean was in a serious head-on collision. Help cover his medical bills and long recovery.",
    story: [
      "Sean was in a head-on collision when another driver swerved into his lane. His injuries are severe and his recovery will take many months.",
      "Between hospital stays, surgeries, and lost income, the bills have already outpaced what his family can absorb.",
      "Every donation helps Sean focus on getting better instead of on the mounting stack of medical statements.",
    ],
    category: "Health",
    coverImage: sf("XdK__mHWSpiYeUnfFjbsXQ"), gallery: [sf("XdK__mHWSpiYeUnfFjbsXQ")],
    goal: 45000, raised: 19600, donors: 268, hearts: 340, daysLeft: 26,
    organizer: { name: "Kim Halloran", avatar: "/images/organizers/f10.jpg", location: "St. Louis, MO" },
    beneficiary: { name: "Sean", relationship: "Son" },
    verified: true, status: "urgent", recentDonors: donorSample,
  },
  {
    id: "lillie-gets-to-walk",
    title: "Lillie gets to walk",
    excerpt: "What would you do to give your child the chance to walk? Help Lillie get the specialized therapy she needs.",
    story: [
      "What would you do to give your child a chance to walk? That's the why behind our ask. We want to give our Lillie the chance to walk.",
      "Lillie is our sweet, funny, determined girl who needs specialized therapy and equipment to reach her mobility goals.",
      "Your donation helps cover the intensive therapy sessions, orthotics, and adaptive gear Lillie needs to keep moving forward — one step at a time.",
    ],
    category: "Children & Family",
    coverImage: sf("iutK4XcfQEGIr75bjPBRzQ"), gallery: [sf("iutK4XcfQEGIr75bjPBRzQ")],
    goal: 35000, raised: 16800, donors: 322, hearts: 470, daysLeft: 30,
    organizer: { name: "Lillie's Family", avatar: "/images/organizers/f6.jpg", location: "Kansas City, MO" },
    beneficiary: { name: "Lillie", relationship: "Daughter" },
    verified: true, status: "active", recentDonors: donorSample, loved: true,
  },
  {
    id: "help-hollis-heal",
    title: "Help Hollis heal",
    excerpt: "Hollis's family needs another round of support as travel and medical bills continue to pile up.",
    story: [
      "We are in need of another round of help for this sweet girl and her family. The bills have started flowing in, and the cost of travel back and forth from the specialty hospital is unrelenting.",
      "Hollis is fighting bravely, and her family is doing everything they can to keep pace with her care.",
      "Your gift helps cover the medical bills, travel costs, and everyday needs of this incredible family.",
    ],
    category: "Children & Family",
    coverImage: sf("CYQgyMkjT2erMlTZTG0EDQ"), gallery: [sf("CYQgyMkjT2erMlTZTG0EDQ")],
    goal: 30000, raised: 12400, donors: 236, hearts: 340, daysLeft: 22,
    organizer: { name: "Lilah Fairbanks", avatar: "/images/organizers/f3.jpg", location: "Cincinnati, OH" },
    beneficiary: { name: "Hollis", relationship: "Family friend" },
    verified: true, status: "active", recentDonors: donorSample,
  },
  {
    id: "baby-bowen-heart-warrior",
    title: "Baby Bowen — heart warrior",
    excerpt: "Bowen was born with a severe heart condition. Help Chasen and Markie cover his cardiac care.",
    story: [
      "Chasen and Markie welcomed Bowen Mark Ashcroft to the world on 11/20/23. At 24 weeks, they learned that Bo had a severe heart condition that would require surgery shortly after birth.",
      "Since then, Bowen has been in and out of the cardiac unit and needs specialized ongoing care — and likely more procedures ahead.",
      "Every donation helps cover Bowen's medical care, travel to the children's heart center, and the immense weight this young family is carrying.",
    ],
    category: "Children & Family",
    coverImage: sf("PfEnQr15QlmJF_gDYzrenA"), gallery: [sf("PfEnQr15QlmJF_gDYzrenA")],
    goal: 55000, raised: 23400, donors: 342, hearts: 460, daysLeft: 35,
    organizer: { name: "Brittany Kessler", avatar: "/images/organizers/f7.jpg", location: "Birmingham, AL" },
    beneficiary: { name: "Bowen Ashcroft", relationship: "Nephew" },
    verified: true, status: "active", recentDonors: donorSample, featured: true,
  },
  {
    id: "ella-rose",
    title: "For Ella Rose",
    excerpt: "Two-month-old Ella Rose needs specialized care. Help her family through the beginning of a long journey.",
    story: [
      "My niece, Ella Rose, just turned two months old. Since her birth, her family has been navigating specialist appointments, tests, and unexpected diagnoses.",
      "This fundraiser exists to help Ella's parents focus on caring for her instead of on the paperwork and bills.",
      "Every gift is a hug around this new little family. Thank you for standing with Ella Rose from the very beginning.",
    ],
    category: "Children & Family",
    coverImage: sf("p51bHyb0RX6mE0g9jmDchA"), gallery: [sf("p51bHyb0RX6mE0g9jmDchA")],
    goal: 25000, raised: 8600, donors: 168, hearts: 240, daysLeft: 20,
    organizer: { name: "Josie Havlin", avatar: "/images/organizers/f6.jpg", location: "Omaha, NE" },
    beneficiary: { name: "Ella Rose", relationship: "Niece" },
    verified: true, status: "active", recentDonors: donorSample,
  },
  {
    id: "gabriel-5-years-new-chance-to-fight",
    title: "Gabriel, age 5: a new chance to fight",
    excerpt: "At just 5 years old, Gabriel has already beaten an eye cancer and a brain tumor. Now a new tumor has appeared — his family is seeking a second opinion abroad.",
    story: [
      "Gabriel is only 5 years old and has already faced battles no child should have to face. At 4 months old he was diagnosed with retinoblastoma, a childhood eye cancer.",
      "After overcoming that first battle, his family received devastating news: Gabriel had developed a brain tumor (pineoblastoma). Roughly 11 months of treatment followed, marked by fear, pain, and unwavering faith.",
      "Recently, the family was told that a new tumor has appeared. Doctors at home said curative options may no longer exist. Gabriel's parents refuse to give up before trying everything within their reach.",
      "Funds will help cover domestic and international travel, hospital-adjacent lodging, additional exams, and any treatments a specialized center may accept.",
      "Every contribution — no matter how small — helps this family go further. Thank you for believing in Gabriel.",
    ],
    category: "Children & Family",
    coverImage: gfm("106202593_1784541668547153"),
    gallery: [gfm("106202593_1784541668547153")],
    goal: 6500,
    raised: 5460,
    donors: 225,
    hearts: 812,
    daysLeft: 14,
    organizer: { name: "Mary Prentiss", avatar: "/images/organizers/f5.jpg", location: "Boston, MA" },
    beneficiary: { name: "Gabriel", relationship: "Son of Ana Raquel Carvalho" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
    featured: true,
    loved: true,
  },
  {
    id: "prosthesis-medical-expenses-rodrigo",
    title: "Prosthesis and medical expenses for Rodrigo",
    excerpt: "Rodrigo, 24, suffered a traumatic amputation after a motorcycle accident. Help him get a prosthesis and walk again.",
    story: [
      "Hi, my name is Rodrigo. On May 20, 2026 I was in a serious motorcycle accident. I sustained an open fracture and traumatic amputation that unfortunately resulted in the loss of my right foot and part of my leg.",
      "In this very difficult moment I'm asking for help to acquire a prosthesis so I can rebuild my life. I'm 24 years old and have a whole future ahead of me.",
      "The prosthesis and rehabilitation care are far beyond what I can afford. Every contribution makes an enormous difference.",
    ],
    category: "Health",
    coverImage: gfm("105910191_1783726603539525"),
    gallery: [gfm("105910191_1783726603539525"), gfm("105910191_1783726556612374")],
    goal: 5500,
    raised: 1781,
    donors: 131,
    hearts: 342,
    daysLeft: 21,
    organizer: { name: "Rodrigo Carvalho", avatar: "/images/organizers/m8.jpg", location: "Newark, NJ" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
  },
  {
    id: "catarina-help-me-live",
    title: "Catarina: help me live",
    excerpt: "For 7 years, Catarina has been fighting a refractory autoimmune disease. Complementary treatments gave her quality of life — she wants to resume them.",
    story: [
      "Hi, my name is Catarina. For 7 years my life has been marked by a constant fight against an autoimmune disease considered refractory.",
      "I've been through hospital stays, exams, surgeries, medication, side effects, and a lot of fear. I've been treated at multiple hospitals and gone through splenectomy, Rituximab, Romiplostim, and every other therapy available to me.",
      "As if that weren't enough, I was recently diagnosed with endometriosis on top of everything. Complementary treatments have given me quality of life, energy, and presence for my son. It was the year I felt I was living, not just surviving.",
      "I'm creating this campaign because I would like to resume those complementary treatments alongside my medical care. Any help makes a difference.",
    ],
    category: "Health",
    coverImage: gfm("104788247_1781013584424807"),
    gallery: [gfm("104788247_1781013584424807")],
    goal: 15000,
    raised: 2350,
    donors: 153,
    hearts: 289,
    daysLeft: 40,
    organizer: { name: "Catarina Bellamy", avatar: "/images/organizers/f2.jpg", location: "Providence, RI" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
  },
  {
    id: "sergio-pancreatic-cancer",
    title: "Sérgio: urgent surgery to fight pancreatic cancer",
    excerpt: "Diagnosed with pancreatic cancer, Sérgio needs a complex surgery not available in the public system with the urgency required.",
    story: [
      "Fighting for my life: I never thought I'd have to write this, but life throws unexpected challenges. I was recently diagnosed with pancreatic cancer — a relentless disease, and time is my greatest enemy.",
      "The only hope for a cure and complete tumor removal is a highly complex surgery. Due to the severity and specificity of my case, this procedure isn't available in the public system with the urgency needed and is only performed in private hospitals.",
      "The cost is far beyond what I and my family can afford. I'm setting pride aside to ask for help covering the surgery, hospitalization, and follow-up treatments.",
      "Every contribution, no matter how small, makes an enormous difference. Every share is renewed hope. Thank you from the bottom of my heart.",
    ],
    category: "Health",
    coverImage: gfm("104255687_1780407999751197"),
    gallery: [gfm("104255687_1780407999751197"), gfm("104255687_1780388806138834")],
    goal: 40000,
    raised: 1936,
    donors: 37,
    hearts: 198,
    daysLeft: 12,
    organizer: { name: "Sergio A. Valcarce", avatar: "/images/organizers/m2.jpg", location: "Miami, FL" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
    featured: true,
  },
  {
    id: "babita-help-to-survive-cancer",
    title: "Help Babita survive stage IV cancer",
    excerpt: "Babita has been fighting stage IV cancer for over a year. Treatments every 21 days plus daily medication are financially devastating.",
    story: [
      "Hi, my name is Nishan Bhattarai. I am fundraising for my friend and coworker's wife, Babita Sherpa. She has been fighting stage IV cancer since last year.",
      "The treatment is very expensive — she has to receive treatment every 21 days and take medicine every single day. The costs have quickly become unbearable for the family.",
      "I am fundraising in the hopes that she will recover and get healthy soon. Every donation and every prayer helps. Thank you so much for your kindness.",
    ],
    category: "Health",
    coverImage: gfm("104161985_1779788525380353"),
    gallery: [gfm("104161985_1779788525380353"), gfm("104161985_1779788457145422")],
    goal: 6500,
    raised: 643,
    donors: 16,
    hearts: 74,
    daysLeft: 30,
    organizer: { name: "Nishan Bhattarai", avatar: "/images/organizers/m5.jpg", location: "Queens, NY" },
    beneficiary: { name: "Babita Sherpa", relationship: "Friend's wife" },
    verified: true,
    status: "active",
    recentDonors: [
      { name: "Sarah M.", amount: 50, message: "Sending love and hope.", timeAgo: "2h ago" },
      { name: "Anonymous", amount: 250, anonymous: true, timeAgo: "5h ago" },
      { name: "James P.", amount: 30, message: "Every bit helps!", timeAgo: "1d ago" },
      { name: "Elena R.", amount: 100, timeAgo: "2d ago" },
      { name: "Michael T.", amount: 20, message: "Praying for you.", timeAgo: "3d ago" },
    ],
  },
  {
    id: "leonor-foxg1-syndrome",
    title: "Help Leonor: a little fighter with FOXG1 syndrome",
    excerpt: "Leonor, 8, lives with the rare FOXG1 syndrome. Her family needs support for intensive therapies, assistive devices, and travel.",
    story: [
      "It's infinitely hard for us to ask for help. But today we've reached a point where we can't do it alone. Our wonderful daughter Leonor is 8 years old and lives with the rare FOXG1 syndrome — a genetic disease affecting only a handful of children worldwide.",
      "Leonor cannot speak and needs 24-hour support. Every small step forward is the result of countless hours of therapy, hard work, and patience. Walking, speaking, eating on her own, or playing — all are daily challenges.",
      "We need support for specialized intensive therapies, medical assistive devices, and travel to doctors and specialized therapy centers. Every dollar is a new opportunity for our daughter.",
      "If you can't help financially, sharing our story is already a huge help. From the bottom of our hearts, thank you for standing with Leonor.",
    ],
    category: "Children & Family",
    coverImage: gfm("105305639_1784669052906618"),
    gallery: [gfm("105305639_1784669052906618"), gfm("105305639_1782208685907668")],
    goal: 4500,
    raised: 100,
    donors: 6,
    hearts: 42,
    daysLeft: 55,
    organizer: { name: "Leonor Bastos", avatar: "/images/organizers/f8.jpg", location: "Cambridge, MA" },
    beneficiary: { name: "Leonor", relationship: "Daughter" },
    verified: true,
    status: "active",
    recentDonors: [
      { name: "Sarah M.", amount: 50, message: "Sending love and hope.", timeAgo: "2h ago" },
      { name: "James P.", amount: 30, message: "Every bit helps!", timeAgo: "1d ago" },
      { name: "Elena R.", amount: 20, timeAgo: "2d ago" },
    ],
  },
  {
    id: "francisco-urgent-hip-surgery",
    title: "Urgent hip surgery for Mr. Francisco",
    excerpt: "Francisco is hospitalized after a hip fracture. His family needs to purchase the surgical materials the hospital doesn't have available.",
    story: [
      "Hi, my name is Diana and I'm raising funds to help my grandfather, Francisco Solano, who is hospitalized after suffering a hip fracture.",
      "For him to undergo urgent surgery, our family must purchase the surgical materials the hospital doesn't have available: a DEN nail, orthopedic instruments, and a Flat Panel — at an approximate cost of $1,500.",
      "Beyond surgery, we also need to cover hospitalization expenses: adult diapers, wipes, food, a mattress pad, and other essentials we bring to the hospital every day.",
      "On behalf of our entire family, thank you for your solidarity, your prayers, and your support. God bless you.",
    ],
    category: "Health",
    coverImage: gfm("105922231_1783772586870412"),
    gallery: [gfm("105922231_1783772586870412"), gfm("105922231_1783772403950084")],
    goal: 1500,
    raised: 175,
    donors: 4,
    hearts: 28,
    daysLeft: 7,
    organizer: { name: "Diana Arriaga", avatar: "/images/organizers/f2.jpg", location: "Houston, TX" },
    beneficiary: { name: "Francisco Solano", relationship: "Grandfather" },
    verified: true,
    status: "urgent",
    recentDonors: [
      { name: "Sarah M.", amount: 50, message: "Sending love and hope.", timeAgo: "2h ago" },
      { name: "Anonymous", amount: 100, anonymous: true, timeAgo: "5h ago" },
      { name: "James P.", amount: 20, message: "Every bit helps!", timeAgo: "1d ago" },
    ],
  },
  {
    id: "anita-emilio-preeclampsia",
    title: "Anita and Emilio's recovery after preeclampsia",
    excerpt: "After a delivery complicated by severe preeclampsia, Anita and baby Emilio need support to recover.",
    story: [
      "Anita's pregnancy took a frightening turn when she developed severe preeclampsia. Baby Emilio arrived earlier than expected, and both mother and son needed intensive medical care.",
      "The family is now facing a long recovery for Anita, follow-up care for Emilio, and mounting medical bills. Every donation helps them focus on healing instead of paperwork.",
      "Thank you for standing with this young family during the most fragile weeks of their lives.",
    ],
    category: "Children & Family",
    coverImage: gfm("105351813_1782405397630710"),
    gallery: [gfm("105351813_1782405397630710"), gfm("105351813_1782405180494842")],
    goal: 12000,
    raised: 67,
    donors: 4,
    hearts: 19,
    daysLeft: 45,
    organizer: { name: "Diana Salcedo", avatar: "/images/organizers/f8.jpg", location: "Denver, CO" },
    beneficiary: { name: "Anita & baby Emilio", relationship: "Sister & nephew" },
    verified: true,
    status: "urgent",
    recentDonors: [
      { name: "James P.", amount: 30, message: "Every bit helps!", timeAgo: "1d ago" },
      { name: "Elena R.", amount: 20, timeAgo: "2d ago" },
    ],
  },
  {
    id: "baby-sofia-hydrocephalus",
    title: "Help baby Sofia fight hydrocephalus",
    excerpt: "Sofia's infected VP shunt must be removed and replaced urgently. Every donation brings her one step closer to healing.",
    story: [
      "My name is Jeannely Castano, and I am organizing this fundraiser on behalf of my baby cousin, Sofia Gwendolyn A. Indita, and her family.",
      "Since birth, Sofia has been courageously battling congenital hydrocephalus. Last year, she underwent surgery to have a ventriculoperitoneal (VP) shunt placed to relieve the pressure caused by excess fluid in her brain.",
      "On July 3, 2026, Sofia was admitted to the hospital after developing serious complications. Her scalp became severely damaged and infected, exposing her VP shunt. Doctors say the infected shunt must be removed and replaced urgently.",
      "Your support will help cover VP shunt replacement surgery, hospital bills, CT scans and lab tests, medications, and follow-up recovery. Every contribution brings Sofia one step closer to healing.",
    ],
    category: "Children & Family",
    coverImage: gfm("105726481_1783258910322641"),
    gallery: [gfm("105726481_1783258910322641"), gfm("105726481_1783258958657697")],
    goal: 2000,
    raised: 70,
    donors: 2,
    hearts: 15,
    daysLeft: 5,
    organizer: { name: "Jeannely Castano", avatar: "/images/organizers/f2.jpg", location: "Jersey City, NJ" },
    beneficiary: { name: "Baby Sofia Gwendolyn", relationship: "Cousin" },
    verified: true,
    status: "urgent",
    recentDonors: [
      { name: "Sarah M.", amount: 50, message: "Sending love and hope.", timeAgo: "2h ago" },
      { name: "Anonymous", amount: 20, anonymous: true, timeAgo: "5h ago" },
    ],
    featured: true,
  },
  {
    id: "idris-congenital-heart-tga",
    title: "Surgery for Idris — congenital heart disease (TGA)",
    excerpt: "Idris, 1 year old, was born with Transposition of the Great Arteries. He needs urgent surgery abroad to save his life.",
    story: [
      "Hi, my name is Sara Almeida and I'm here asking for help for my 1-year-old son Idris. Idris was born with severe congenital heart disease — Transposition of the Great Arteries (TGA).",
      "This means his heart formed with the main arteries switched, causing blood to circulate the wrong way. Doctors said he needs urgent surgery. Every day without treatment is a serious risk to his life.",
      "We're seeking specialized treatment abroad, because this type of surgery isn't available to us here. Funds raised will go toward the cardiac surgery, hospitalization, medications, exams, travel, and treatment.",
      "Every amount helps: $20 helps with medications, $100 helps with exams, $500 brings us closer to surgery. A single share can reach someone who can save Idris. From the heart, thank you.",
    ],
    category: "Children & Family",
    coverImage: gfm("104059739_1779558149677276"),
    gallery: [gfm("104059739_1779558149677276"), gfm("104059739_1782328768619606")],
    goal: 2000,
    raised: 28,
    donors: 2,
    hearts: 11,
    daysLeft: 9,
    organizer: { name: "Sara Almeida", avatar: "/images/organizers/f9.jpg", location: "Atlanta, GA" },
    beneficiary: { name: "Idris", relationship: "Son" },
    verified: true,
    status: "urgent",
    recentDonors: [
      { name: "James P.", amount: 20, message: "Every bit helps!", timeAgo: "1d ago" },
    ],
  },
  {
    id: "grandma-pulmonary-fibrosis",
    title: "Help grandma face pulmonary fibrosis",
    excerpt: "A grandmother with pulmonary fibrosis needs oxygen, physical therapy, overnight caregivers, and an anti-bedsore bed.",
    story: [
      "Hi, my name is Dama and I'm trying every means possible to raise funds for this grandmother who has pulmonary fibrosis. It's an incurable disease and she has little time left.",
      "In addition to medical treatment, she needs resources for oxygen rental, physical therapy, overnight caregivers, special meals, an anti-bedsore bed, and other basic supplies for her daily care.",
      "She urgently needs our help. Any contribution, no matter how small, helps make her final months ones of dignity and the care she deserves.",
    ],
    category: "Health",
    coverImage: gfm("105841547_1783547017345979"),
    gallery: [gfm("105841547_1783547017345979"), gfm("105841547_1783547304596614")],
    goal: 8000,
    raised: 0,
    donors: 0,
    hearts: 6,
    daysLeft: 60,
    organizer: { name: "Dama Fuentes", avatar: "/images/organizers/f8.jpg", location: "San Antonio, TX" },
    beneficiary: { name: "Grandma Dama", relationship: "Family member" },
    verified: true,
    status: "urgent",
    recentDonors: [],
  },
  {
    id: "david-mobility",
    title: "Help David get the mobility he deserves",
    excerpt: "David needs adapted equipment to regain autonomy and mobility in his daily life.",
    story: [
      "David is a special person facing severe mobility limitations. With the right equipment, he can regain independence and live day-to-day life with dignity again.",
      "This campaign is meant to fund an adapted motorized wheelchair, home modifications, and ongoing physical therapy support. Every gesture helps David take another step forward.",
      "More than 160 people are already walking alongside David and his family. Thank you for believing in him.",
    ],
    category: "Health",
    coverImage: gfm("105864051_1783612320699838"),
    gallery: [gfm("105864051_1783612320699838"), gfm("105864051_1783612345494027"), gfm("105864051_1783612360632870")],
    goal: 55000,
    raised: 6684,
    donors: 167,
    hearts: 421,
    daysLeft: 38,
    organizer: { name: "Alexander Pettit", avatar: "/images/organizers/m6.jpg", location: "Sacramento, CA" },
    beneficiary: { name: "David", relationship: "Friend" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
    featured: true,
    loved: true,
  },
  {
    id: "help-mia-fight-leukemia",
    title: "Help Mia Fight Leukemia",
    excerpt: "8-year-old Mia needs urgent treatment. Every dollar brings her closer to recovery.",
    story: [
      "Mia is a bright, joyful 8-year-old who loves painting and her rescue puppy, Coco. In March she was diagnosed with acute leukemia, and her family is now facing months of intensive treatment far from home.",
      "Funds raised will cover chemotherapy co-pays, travel to the specialty hospital, and lodging for her parents so they can stay by her side. Every contribution — big or small — makes a real difference for this family.",
      "Thank you for believing in Mia. Updates will be shared here as her journey continues.",
    ],
    category: "Health",
    coverImage: img("1518818419601-72c8673f5852"),
    gallery: [img("1518818419601-72c8673f5852"), img("1576091160399-112ba8d25d1d"), img("1559757148-5c350d0d3c56")],
    goal: 50000,
    raised: 32450,
    donors: 412,
    hearts: 1289,
    daysLeft: 18,
    organizer: { name: "Rachel Norquist", avatar: "/images/organizers/f10.jpg", location: "Austin, TX" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
    featured: true,
    loved: true,
  },
  {
    id: "rebuild-lincoln-elementary",
    title: "Rebuild Lincoln Elementary After the Fire",
    excerpt: "Our beloved school burned down last month. Help us rebuild for 340 students.",
    story: [
      "In October, a fire destroyed the main building of Lincoln Elementary. No one was hurt, but 340 students lost their classrooms, books, and belongings.",
      "We are working with the district and local families to rebuild — new supplies, temporary classrooms, and a permanent renovation. Your gift keeps these kids learning.",
    ],
    category: "Education",
    coverImage: img("1523240795612-9a054b0db644"),
    gallery: [img("1523240795612-9a054b0db644"), img("1580582932707-520aed937b7b")],
    goal: 120000,
    raised: 87200,
    donors: 1104,
    hearts: 892,
    daysLeft: 34,
    organizer: { name: "Lincoln PTA", avatar: "/images/organizers/f5.jpg", location: "Portland, OR" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
    featured: true,
    loved: true,
  },
  {
    id: "shelter-for-100-rescue-dogs",
    title: "Shelter for 100 Rescue Dogs",
    excerpt: "Our no-kill shelter is at capacity. Help us build a new wing for animals in need.",
    story: [
      "Paws & Hope has taken in 100 dogs this year alone. We need to expand our shelter to keep them warm, fed, and cared for while they wait for forever homes.",
    ],
    category: "Animals & Pets",
    coverImage: img("1450778869180-41d0601e046e"),
    gallery: [img("1450778869180-41d0601e046e"), img("1587300003388-59208cc962cb")],
    goal: 25000,
    raised: 22100,
    donors: 587,
    hearts: 2103,
    daysLeft: 12,
    organizer: { name: "Paws & Hope", avatar: "/images/organizers/dog1.jpg", location: "Denver, CO" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
    featured: true,
    loved: true,
  },
  {
    id: "hurricane-relief-florida",
    title: "Hurricane Relief for Coastal Florida Families",
    excerpt: "Families lost everything. We are providing food, shelter, and rebuilding kits.",
    story: [
      "After the storm, hundreds of families in coastal Florida were left without homes. We are coordinating direct aid — meals, temporary housing, and rebuilding kits.",
    ],
    category: "Disaster Relief",
    coverImage: img("1547683905-f686c993aae5"),
    gallery: [img("1547683905-f686c993aae5")],
    goal: 200000,
    raised: 145600,
    donors: 2340,
    hearts: 1567,
    daysLeft: 22,
    organizer: { name: "Coastal Relief Network", avatar: "/images/organizers/f10.jpg", location: "Tampa, FL" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
    featured: true,
    loved: true,
  },
  {
    id: "clean-water-appalachia",
    title: "Clean Water for Rural Appalachia",
    excerpt: "Bring safe drinking water to 12 rural communities across Kentucky and West Virginia.",
    story: ["Twelve rural communities still lack reliable clean water. This project installs filtration systems and repairs wells."],
    category: "Community",
    coverImage: img("1548839140-29a749e1cf4d"),
    gallery: [img("1548839140-29a749e1cf4d")],
    goal: 75000,
    raised: 41200,
    donors: 623,
    hearts: 812,
    daysLeft: 45,
    organizer: { name: "Appalachia Water Project", avatar: "/images/organizers/m7.jpg", location: "Lexington, KY" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
    loved: true,
  },
  {
    id: "meals-for-veterans",
    title: "Warm Meals for 500 Veterans This Winter",
    excerpt: "Home-cooked meals delivered weekly to homebound veterans in our community.",
    story: ["Our volunteer cooks prepare and deliver hot meals to homebound veterans every week — help us reach 500 this winter."],
    category: "Community",
    coverImage: img("1544025162-d76694265947"),
    gallery: [img("1544025162-d76694265947")],
    goal: 18000,
    raised: 12400,
    donors: 289,
    hearts: 623,
    daysLeft: 28,
    organizer: { name: "Homefront Meals", avatar: "/images/organizers/m9.jpg", location: "San Diego, CA" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
  },
  {
    id: "art-therapy-for-teens",
    title: "Art Therapy for Teens in Foster Care",
    excerpt: "Weekly art therapy sessions helping foster teens process trauma and build confidence.",
    story: ["Every Saturday, our licensed art therapists work with teens in foster care to help them heal through creativity."],
    category: "Children & Family",
    coverImage: img("1513475382585-d06e58bcb0e0"),
    gallery: [img("1513475382585-d06e58bcb0e0")],
    goal: 15000,
    raised: 15000,
    donors: 342,
    hearts: 987,
    daysLeft: 0,
    organizer: { name: "Bright Canvas", avatar: "/images/organizers/f7.jpg", location: "Chicago, IL" },
    verified: true,
    status: "funded",
    recentDonors: donorSample,
    loved: true,
  },
  {
    id: "solar-panels-community-center",
    title: "Solar Panels for the Riverside Community Center",
    excerpt: "Cut energy costs so we can keep our doors open to families in need.",
    story: ["Our community center serves 400 families weekly. Solar panels will cut our energy bill so we can serve more."],
    category: "Environment",
    coverImage: img("1509391366360-2e959784a276"),
    gallery: [img("1509391366360-2e959784a276")],
    goal: 40000,
    raised: 18700,
    donors: 234,
    hearts: 412,
    daysLeft: 60,
    organizer: { name: "Riverside Center", avatar: "/images/organizers/f6.jpg", location: "Sacramento, CA" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
  },
  {
    id: "adaptive-bikes-for-kids",
    title: "Adaptive Bikes for Kids With Disabilities",
    excerpt: "Custom bikes give kids with disabilities the freedom to ride with their friends.",
    story: ["Custom adaptive bikes cost $2,500 each. Help us reach 20 kids on the waitlist this year."],
    category: "Children & Family",
    coverImage: img("1571068316344-75bc76f77890"),
    gallery: [img("1571068316344-75bc76f77890")],
    goal: 50000,
    raised: 34500,
    donors: 456,
    hearts: 1103,
    daysLeft: 30,
    organizer: { name: "Ride Together", avatar: "/images/organizers/f3.jpg", location: "Minneapolis, MN" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
    featured: true,
    loved: true,
  },
  {
    id: "emergency-surgery-for-luna",
    title: "Emergency Surgery for Luna",
    excerpt: "Our rescue kitten needs urgent surgery to walk again.",
    story: ["Luna was found by the roadside with a broken spine. Surgery costs $6,800 and every hour matters."],
    category: "Animals & Pets",
    coverImage: img("1592194996308-7b43878e84a6"),
    gallery: [img("1592194996308-7b43878e84a6")],
    goal: 7000,
    raised: 5100,
    donors: 187,
    hearts: 543,
    daysLeft: 5,
    organizer: { name: "Whiskers Rescue", avatar: "/images/organizers/f11.jpg", location: "Seattle, WA" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
  },
  {
    id: "food-pantry-restock",
    title: "Restock the Northside Food Pantry",
    excerpt: "Empty shelves, growing need. Help us feed 200 families this month.",
    story: ["Demand at our pantry has doubled. Your gift restocks shelves and keeps families fed."],
    category: "Community",
    coverImage: img("1488521787991-ed7bbaae773c"),
    gallery: [img("1488521787991-ed7bbaae773c")],
    goal: 12000,
    raised: 8900,
    donors: 312,
    hearts: 456,
    daysLeft: 20,
    organizer: { name: "Northside Pantry", avatar: "/images/organizers/f4.jpg", location: "Detroit, MI" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
  },
  {
    id: "housing-for-single-moms",
    title: "Transitional Housing for Single Moms",
    excerpt: "Safe, affordable homes and job training for moms rebuilding their lives.",
    story: ["Our program provides transitional housing and job coaching for single moms escaping unsafe situations."],
    category: "Housing",
    coverImage: img("1560448204-e02f11c3d0e2"),
    gallery: [img("1560448204-e02f11c3d0e2")],
    goal: 85000,
    raised: 47300,
    donors: 512,
    hearts: 723,
    daysLeft: 40,
    organizer: { name: "Safe Harbor Homes", avatar: "/images/organizers/f10.jpg", location: "Boston, MA" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
    loved: true,
  },
  {
    id: "coding-camp-for-girls",
    title: "Free Coding Camp for Girls Ages 10-14",
    excerpt: "A summer of coding, robotics, and confidence — completely free for participants.",
    story: ["Two-week intensive coding camp for 60 girls. Your gift covers laptops, meals, and expert instructors."],
    category: "Education",
    coverImage: img("1573164713988-8665fc963095"),
    gallery: [img("1573164713988-8665fc963095")],
    goal: 32000,
    raised: 21400,
    donors: 267,
    hearts: 634,
    daysLeft: 25,
    organizer: { name: "Girls Who Build", avatar: "/images/organizers/f4.jpg", location: "Atlanta, GA" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
  },
  {
    id: "wildfire-recovery-california",
    title: "Wildfire Recovery for Sonoma Families",
    excerpt: "Rebuilding homes and lives after devastating wildfires swept through Sonoma County.",
    story: ["Direct grants and rebuilding support for 40 families who lost their homes to the wildfires."],
    category: "Disaster Relief",
    coverImage: img("1602491453631-e2a5ad90a131"),
    gallery: [img("1602491453631-e2a5ad90a131")],
    goal: 150000,
    raised: 92000,
    donors: 1834,
    hearts: 1245,
    daysLeft: 15,
    organizer: { name: "Sonoma Rebuild Fund", avatar: "/images/organizers/m12.jpg", location: "Santa Rosa, CA" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
    featured: true,
  },
  {
    id: "diabetes-supplies-for-kids",
    title: "Diabetes Supplies for Uninsured Kids",
    excerpt: "Insulin and monitors for kids whose families cannot afford them.",
    story: ["Monthly supplies for 30 uninsured children with Type 1 diabetes."],
    category: "Health",
    coverImage: img("1631815589968-fdb09a223b1e"),
    gallery: [img("1631815589968-fdb09a223b1e")],
    goal: 22000,
    raised: 9800,
    donors: 178,
    hearts: 389,
    daysLeft: 50,
    organizer: { name: "Kids First Health", avatar: "/images/organizers/f9.jpg", location: "Phoenix, AZ" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
  },
  {
    id: "reforest-oregon-trails",
    title: "Reforest Oregon's Beloved Trails",
    excerpt: "Plant 10,000 native trees along trails destroyed by last summer's fires.",
    story: ["Volunteer-led reforestation, planting native species along 40 miles of trail."],
    category: "Environment",
    coverImage: img("1441974231531-c6227db76b6e"),
    gallery: [img("1441974231531-c6227db76b6e")],
    goal: 30000,
    raised: 16700,
    donors: 298,
    hearts: 512,
    daysLeft: 55,
    organizer: { name: "Green Trails PDX", avatar: "/images/organizers/f7.jpg", location: "Portland, OR" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
  },
  {
    id: "prosthetic-for-veteran",
    title: "New Prosthetic for a Wounded Veteran",
    excerpt: "Help Marcus walk again with a modern prosthetic leg his insurance won't cover.",
    story: ["Marcus served two tours overseas. His insurance denied coverage for the modern prosthetic he needs."],
    category: "Health",
    coverImage: img("1519452575417-564c1401ecc0"),
    gallery: [img("1519452575417-564c1401ecc0")],
    goal: 45000,
    raised: 38200,
    donors: 623,
    hearts: 1456,
    daysLeft: 10,
    organizer: { name: "Sarah Ocampo", avatar: "/images/organizers/f8.jpg", location: "San Antonio, TX" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
    loved: true,
  },
  {
    id: "music-lessons-title-i-schools",
    title: "Free Music Lessons in Title I Schools",
    excerpt: "Bring instruments and instruction to 8 under-resourced elementary schools.",
    story: ["Instruments, sheet music, and weekly instruction from professional musicians for 400 kids."],
    category: "Education",
    coverImage: img("1514320291840-2e0a9bf2a9ae"),
    gallery: [img("1514320291840-2e0a9bf2a9ae")],
    goal: 28000,
    raised: 11200,
    donors: 156,
    hearts: 298,
    daysLeft: 42,
    organizer: { name: "Sound Foundations", avatar: "/images/organizers/f5.jpg", location: "Nashville, TN" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
  },
  {
    id: "senior-companions-program",
    title: "Companions for Isolated Seniors",
    excerpt: "Weekly visits, groceries, and friendship for 150 seniors living alone.",
    story: ["Our trained companions visit isolated seniors weekly — a lifeline of connection and support."],
    category: "Community",
    coverImage: img("1447069387593-a5de0862481e"),
    gallery: [img("1447069387593-a5de0862481e")],
    goal: 20000,
    raised: 14300,
    donors: 245,
    hearts: 501,
    daysLeft: 35,
    organizer: { name: "Never Alone Project", avatar: "/images/organizers/m12.jpg", location: "Philadelphia, PA" },
    verified: true,
    status: "active",
    recentDonors: donorSample,
  },
  {
    id: "help-namulisa-live-with-eye-cancer",
    title: "Help Namulisa live with eye cancer",
    excerpt: "At 13, Namulisa is losing her sight to retinoblastoma. Help her family afford the chemotherapy and surgery she urgently needs.",
    story: [
      "Hi, my name is Maddy and I am fundraising to help Namulisa live with the medical condition she has. At only 13 years old, her world is slowly fading into a blur of shadows. Instead of chasing butterflies in the fields near her village, she wakes up every morning to sharp, stabbing pain radiating through her head.",
      "The diagnosis is retinoblastoma — eye cancer. What started as a strange white glow in her pupil, first noticed by her grandmother under the dim light of a kerosene lamp, has become a protruding mass that has stolen her sight and her smile.",
      "Her family, already struggling to put food on the table, is heartbroken. Her grandmother has sold their only two goats to pay for the initial consultations, but the cost of the life-saving chemotherapy and surgery needed to stop the cancer from reaching her brain is a mountain they cannot climb alone.",
      "\"I just want to go back to school,\" Namulisa whispers, her hand instinctively covering her bandaged face. \"I don't want the dark to take the rest of me.\"",
      "Namulisa urgently needs financial assistance for medical bills, transport to the city hospital, personal needs, and specialized care. Your kindness could be the light that guides her out of the darkness. Thank you.",
    ],
    category: "Health",
    coverImage: gfm("100878883_1784798171177900"),
    gallery: [gfm("100878883_1784798171177900")],
    goal: 10000,
    raised: 2952,
    donors: 198,
    hearts: 421,
    daysLeft: 30,
    organizer: { name: "Maddalena Ferraro", avatar: "/images/organizers/f5.jpg", location: "New York, NY" },
    beneficiary: { name: "Namulisa", relationship: "Child in need" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
    featured: true,
  },
  {
    id: "hope-for-baby-axels-journey",
    title: "Hope for Baby Axel's journey",
    excerpt: "Baby Axel is fighting a serious illness. Help his family cover hospital bills, medication, and the treatment he needs to survive.",
    story: [
      "As a parent, nothing is more difficult than watching a child face a serious illness. Every day brings new challenges — hospital visits, medical tests, treatments, and uncertainty. What should be a time filled with laughter, milestones, and happy memories has instead become a journey of courage, strength, and hope.",
      "Axel is currently receiving ongoing medical care and requires continued treatment, medications, specialist appointments, and regular monitoring. The emotional and financial strain of providing this care has become overwhelming, but giving up is not an option.",
      "This fundraiser was created to help cover the costs of medical treatment, hospital bills, medications, diagnostic tests, transportation to appointments, and other essential expenses needed throughout this journey. Every contribution, no matter the size, goes directly toward making sure Axel receives the care he needs.",
      "The support of family, friends, kind strangers, and the wider community means more than words can express. Whether through a donation or simply sharing this fundraiser, every act of kindness brings hope and helps lighten the burden during an incredibly difficult time.",
      "Thank you for taking the time to read Axel's story and for being part of this journey. Your generosity and support make a real difference and provide hope for brighter days ahead.",
    ],
    category: "Health",
    coverImage: gfm("106503803_1785279619189768_r"),
    gallery: [gfm("106503803_1785279619189768_r")],
    goal: 7500,
    raised: 560,
    donors: 6,
    hearts: 84,
    daysLeft: 28,
    organizer: { name: "Matovu Kagimu", avatar: "/images/organizers/m11.jpg", location: "Houston, TX" },
    beneficiary: { name: "Axel", relationship: "Son" },
    verified: true,
    status: "urgent",
    recentDonors: [
      { name: "Hannah Rowntree", amount: 20, message: "Praying for baby Axel every day.", timeAgo: "12 min ago" },
      { name: "Saul Mercer", amount: 30, timeAgo: "40 min ago" },
      { name: "Anonymous", amount: 250, anonymous: true, message: "Stay strong, little fighter.", timeAgo: "55 min ago" },
      { name: "James Ardley", amount: 50, message: "Sending love from Texas.", timeAgo: "1h ago" },
      { name: "Marcus Dunhill", amount: 30, timeAgo: "2h ago" },
      { name: "Priya Raghunathan", amount: 100, message: "Hope brighter days come soon.", timeAgo: "3h ago" },
    ],
    featured: true,
  },

  {
    id: "help-joyce-urgent-jaw-tumour-surgery",
    title: "Help Joyce access urgent surgery for a severe jaw tumour",
    excerpt: "Joyce is fighting an aggressive jaw tumour that returned worse than before. Without urgent surgery, she loses everything — help save her.",
    story: [
      "Hi, my name is Stephanie, and I am raising funds for Joyce Koyenum Adaeze's urgent treatment for ameloblastoma — a rare and aggressive tumour of the lower jaw.",
      "I came across Joyce's videos online and was deeply moved by her situation. So many people who saw her story wanted to help, but needed a safer way to send support from abroad. That's why this campaign exists.",
      "Joyce previously underwent surgery, but the condition has returned — and this time it's more advanced. She urgently needs specialist medical treatment to remove the tumour and prevent further progression. Her care will involve major surgery and any additional treatment her medical team deems necessary.",
      "Right now, Joyce cannot work. The tumour has caused significant facial disfigurement, impacting every part of her daily life. To fund her first surgery, she had to sell almost everything she owned. She has nothing left to sell — only hope that strangers will care.",
      "Every dollar raised goes directly toward her surgery, specialist medical care and follow-up, transportation to hospital appointments, and essential living expenses during treatment and recovery. Medical documentation and updates will be shared throughout the process.",
      "Any support — no matter the size — brings Joyce closer to the treatment that could save her life. Thank you for your kindness.",
    ],
    category: "Health",
    coverImage: gfm("103752985_1778935640456737"),
    gallery: [
      gfm("103752985_1778935640456737"),
      "/images/joyce-2.jpg",
      "/images/joyce-3.jpg",
      "/images/joyce-4.jpg",
      "/images/joyce-5.jpg",
    ],
    goal: 15000,
    raised: 10221,
    donors: 773,
    hearts: 892,
    daysLeft: 21,
    organizer: { name: "Stephanie Ekwueme", avatar: "/images/organizers/f11.jpg", location: "London, UK" },
    beneficiary: { name: "Joyce Koyenum Adaeze", relationship: "Woman fighting jaw cancer" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
    featured: true,
  },
  {
    id: "support-taras-cancer-treatment",
    title: "Support Tara's cancer treatment",
    excerpt: "Tara is fighting cancer. Her fund covers treatment costs, travel to appointments, and groceries while she battles for her life.",
    story: [
      "Tara is facing the fight of her life. Cancer treatment is brutal, exhausting, and relentless — and the bills don't stop while she's in it.",
      "This fund covers her cancer treatment costs, travel to and from hospital appointments, and everyday essentials like groceries so she can focus on healing instead of surviving.",
      "Every dollar buys her more strength, more time, more hope. Please stand with Tara — she is not alone in this fight.",
    ],
    category: "Health",
    coverImage: gfm("98902991_177157652734331"),
    gallery: [gfm("98902991_177157652734331")],
    goal: 60000,
    raised: 55157,
    donors: 2304,
    hearts: 2410,
    daysLeft: 24,
    organizer: { name: "Tara Lindqvist", avatar: "/images/organizers/f3.jpg", location: "Portland, OR" },
    beneficiary: { name: "Tara", relationship: "Self" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
  },
  {
    id: "help-and-shelter-the-vulnerable",
    title: "Help and shelter the vulnerable",
    excerpt: "120 children, widows, elderly, and disabled people in Uganda are running out of food and shelter. They need us — right now.",
    story: [
      "What would you do if 120 vulnerable people depended on hope alone to survive?",
      "In Uganda, that is the reality for the children, widows, elderly, and disabled individuals cared for by Wabigalo Divine Child Care community-based organization. They are not asking for comfort. They are asking for food, shelter, safety, and a chance to live.",
      "Every dollar goes straight to meals, safe shelter, medicine, and daily protection for the people who need it most. Please help us keep this door open.",
    ],
    category: "Emergency",
    coverImage: gfm("104047029_1779524373978647"),
    gallery: [gfm("104047029_1779524373978647")],
    goal: 6500,
    raised: 3750,
    donors: 226,
    hearts: 312,
    daysLeft: 42,
    organizer: { name: "Kim Ntambi", avatar: "/images/organizers/f4.jpg", location: "Brooklyn, NY" },
    beneficiary: { name: "Wabigalo community", relationship: "120 vulnerable people in Uganda" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
  },
  {
    id: "together-for-teddy",
    title: "Together for Teddy — help save a 3-year-old from cancer",
    excerpt: "Teddy, 3, is battling aggressive childhood cancer. His life-saving maintenance treatment was pulled — his family is funding it themselves.",
    story: [
      "For the last year, our three-year-old son Teddy has been battling neuroblastoma, a rare and aggressive childhood cancer.",
      "He has come so far. But we've now hit a devastating setback. The maintenance treatment that helps prevent his cancer coming back has been unexpectedly withdrawn. Complications from his treatment mean Teddy has already lost part of the protection he had. The only way we can now get him what he needs is to fund it ourselves.",
      "Teddy is at high risk of his cancer returning, and for children who relapse, survival rates are heartbreakingly low. This treatment is what stands between our son and that risk. We're asking for your help to give him the very best chance of beating this for good.",
      "Every single dollar raised goes towards Teddy's ongoing treatment and the costs that come with it. Thank you, from the bottom of our hearts, for anything you can give — and for sharing Teddy's story.",
    ],
    category: "Health",
    coverImage: gfm("105889711_1783675694946411"),
    gallery: [gfm("105889711_1783675694946411")],
    goal: 320000,
    raised: 105000,
    donors: 3328,
    hearts: 3510,
    daysLeft: 55,
    organizer: { name: "Sarah Bramwell", avatar: "/images/organizers/f1.jpg", location: "Manchester, UK" },
    beneficiary: { name: "Teddy Bramwell", relationship: "3-year-old son" },
    verified: true,
    status: "urgent",
    recentDonors: donorSample,
    featured: true,
  },
  {
    id: "help-cassiel-fight-stage-4-neuroblastoma",
    title: "Help Cassiel fight stage 4 neuroblastoma",
    excerpt:
      "Cassiel is just a baby. He had barely learned to take his first wobbly steps when a hard, swollen belly and endless screaming revealed stage 4 neuroblastoma. His family is begging for one act of kindness to keep him alive.",
    story: [
      "My name is Sandra, and I am Cassiel's mom. I am writing this from a hospital chair that has become my bed, my desk, and my prayer bench.",
      "A few months ago, my biggest worry was whether Cassiel would walk before his first birthday. He was still so little — wobbly on his feet, falling after one or two steps, giggling when I caught him. He could not even run. He was just learning what it meant to be a big boy.",
      "Then the screaming started.",
      "He cried like he was being hurt, but I could not find the wound. His tiny belly grew hard and swollen. He stopped wanting his bottle. He stopped smiling. He stopped trying to stand.",
      "Doctor after doctor. ER after ER. Every test came back with the same confused faces — until the scans came back. Stage 4 neuroblastoma. A tumor wrapped around his abdomen. Cancer already spreading through a body that has only been on this earth a short time.",
      "Those words split my life in half. Before them, I was a mother worrying about diapers, first steps, and lullabies. After them, I became a mother begging strangers to help me save my baby.",
      "Cassiel has already started chemotherapy. He is brave beyond words. But he is still so small. He does not understand why his body hurts. Why nurses wake him up. Why I cry when I think he is asleep.",
      "Neuroblastoma does not give families time. The treatment plan ahead is brutal and expensive: more chemo, possible surgery, stem-cell transplant, radiation, and immunotherapy that can cost hundreds of thousands of dollars.",
      "Insurance helps, but it does not cover everything. It does not cover the trips to the specialist center. It does not cover the hotel rooms when we cannot go home between treatments. It does not cover the experimental options that might become his only hope when standard treatment stops working.",
      "We are not asking for luxury. We are asking for time. Every dollar here buys another day of treatment, another chance for the medicine to work, another week that Cassiel gets to be a baby instead of a patient number.",
      "I have heard people say, 'I only have $20.' To you I say: $20 is medicine. $50 is a meal when I cannot leave his bedside. $100 is gas to get him to the hospital for a scan that decides what happens next. $250 is a night in the room near treatment when he is too weak to travel home.",
      "And if you cannot give, please share. One share reached the person who gave us our first $500. One share might reach the doctor, the survivor, the miracle we are praying for.",
      "Cassiel is still fighting. When he is not in pain, he reaches for my hand. He tries to smile at the nurses. He is still learning to trust a world that keeps hurting him. But he trusts me — and I am asking you, with everything I have, not to let him down.",
      "Please, help us stand with Cassiel. Every donation, every prayer, every share is a step toward healing. One act of kindness really can change everything. It might be the one that saves him. 🙏💛",
    ],
    storyImages: ["/images/cassiel-2.jpg"],
    category: "Health",
    coverImage: "/images/cassiel-1.jpg",
    gallery: ["/images/cassiel-1.jpg", "/images/cassiel-2.jpg"],
    goal: 100000,
    raised: 24750,
    donors: 612,
    hearts: 1248,
    daysLeft: 18,
    createdAt: "2026-08-14",
    organizer: {
      name: "Sandra Vargas",
      avatar: "/images/organizers/cassiel-mom.jpg",
      location: "Miami, FL",
      memberSince: "August 2026",
      campaignsCreated: 1,
    },
    beneficiary: {
      name: "Cassiel Vargas",
      relationship: "Organizer's son",
    },
    updates: [
      {
        date: "2026-08-30",
        title: "Cassiel started his second round of chemo",
        body: "He is tired and nauseous, but his doctors say he is responding. We are so grateful for every message and every prayer. Please keep sharing — we still have a long road ahead.",
      },
      {
        date: "2026-08-24",
        title: "We reached $20,000 in under two weeks",
        body: "I never imagined 500 strangers would stand beside us. You are giving Cassiel more than money — you are giving us hope on the hardest days. Thank you from the bottom of our hearts.",
      },
    ],
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Anonymous", amount: 500, anonymous: true, timeAgo: "3 minutes ago" },
      { name: "Marisol T.", amount: 250, message: "Stay strong, little warrior. We are praying for you.", timeAgo: "12 minutes ago" },
      { name: "James R.", amount: 100, timeAgo: "38 minutes ago" },
      { name: "Anonymous", amount: 50, anonymous: true, timeAgo: "1 hour ago" },
      { name: "The Carter Family", amount: 250, message: "For Cassiel and every child fighting cancer.", timeAgo: "3 hours ago" },
      { name: "Lisa M.", amount: 20, message: "I only have a little, but I give it with love.", timeAgo: "5 hours ago" },
    ],
  },
  {
    id: "help-my-children-survive-in-gaza",
    title: "Help my children survive in Gaza",
    excerpt:
      "My daughter told me her stomach hurts. It wasn't sickness — it was hunger. I held her while she cried herself to sleep. Every donation means food, water, medicine and a chance to get my children out alive.",
    story: [
      "My name is Wafaa. I am a mother in Gaza, and I am writing this with my phone at 3% battery, sitting on the floor beside my children while the sky shakes above us.",
      "Last night my little girl pressed her face into my shoulder and said, \"Mama, my stomach hurts.\" I checked her for fever. I looked for a wound. There was nothing to find. The pain was hunger. There was no food left to give her. I held her and I cried in the dark so she would not see my face.",
      "That is what this war has done to us. My children no longer ask for toys. They ask for bread. They ask if the bombing will stop before morning. They wake up screaming and hide in corners of a room that has no windows left in it.",
      "I have three children who urgently need medication and medical care. The hospitals near us are destroyed or so overwhelmed that a child with an infection waits behind a hundred people with shrapnel wounds. Medicine that used to cost almost nothing is now impossible to find at any price.",
      "My brother was hit during the war and lost his hand. He was the one who used to carry water for all of us. Now he needs treatment and a prosthetic limb just to live with dignity again — around $50,000 that our family will never have on its own.",
      "Food is scarce. Clean water is rationed by the litre. We boil what we can find. We eat once a day, and on the worst days the children eat and the adults do not.",
      "We are trying to evacuate 19 adults and 9 children from Gaza before it is too late. The crossing costs are brutal: about $12,500 for each man, $8,500 for each woman, $3,000 for each child. Every day we wait, another name on that list may not need a ticket anymore.",
      "I am not asking for comfort. I am asking for survival. $20 is flour, rice and clean water for my children this week. $50 is the medication one of them needs and cannot get. $100 is a step closer to carrying a child across the border to safety. $250 helps move one more child out of the range of the bombs.",
      "If you cannot give, please share. A share costs you nothing and it is how strangers found us in the first place. Someone reading this because of you may be the reason my children see next month.",
      "I do not know how to end a message like this except with the truth: my children are alive right now. While you read this, they are breathing, and they are hungry, and they are scared. Please do not scroll past them.",
      "From the bottom of our hearts — thank you for standing with us when hope feels so far away. 🤍🇵🇸",
    ],
    storyImages: ["/images/gaza-child-sitting.png", "/images/gaza-child-pink.png"],
    category: "Emergency",
    coverImage: "/images/gaza-children-together.png",
    gallery: [
      "/images/gaza-children-together.png",
      "/images/gaza-child-sitting.png",
      "/images/gaza-child-crying.png",
      "/images/gaza-child-pink.png",
    ],
    goal: 30000,
    raised: 6780,
    donors: 157,
    hearts: 934,
    daysLeft: 12,
    createdAt: "2026-08-11",
    organizer: {
      name: "Wafaa",
      avatar: "/images/gaza-children-together.png",
      location: "Gaza / Family sponsor in Italy",
      memberSince: "August 2026",
      campaignsCreated: 1,
    },
    beneficiary: {
      name: "Wafaa's children and family",
      relationship: "Organizer's family — 9 children, 19 adults",
    },
    updates: [
      {
        date: "2026-08-31",
        title: "We found flour today — the first in six days",
        body: "Your donations paid for flour, lentils and clean water. The children ate twice today. I cannot explain what that felt like. We are still far from the evacuation costs, so please keep sharing.",
      },
      {
        date: "2026-08-24",
        title: "One of my children has an infection and no antibiotics",
        body: "We waited most of the day at a clinic and were sent home with nothing. If we can raise enough to buy medication on the private market, we will. This is why every single donation matters right now.",
      },
      {
        date: "2026-08-11",
        title: "Campaign is live — 157 strangers already stood with us",
        body: "I did not think anyone would listen. Thank you to every person who gave $1, $5 or $10. You are keeping my family alive while we try to get out.",
      },
    ],
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Anonymous", amount: 20, anonymous: true, timeAgo: "3 minutes ago" },
      { name: "Rana T.", amount: 30, message: "Praying for your children, Wafaa. Free Palestine.", timeAgo: "45 minutes ago" },
      { name: "Lay Kh", amount: 20, timeAgo: "1 hour ago" },
      { name: "Anonymous", amount: 50, anonymous: true, message: "No child should feel hunger. Sending what I can.", timeAgo: "1 hour ago" },
      { name: "Hansa A.", amount: 20, timeAgo: "2 hours ago" },
      { name: "Emmanuel T.", amount: 30, message: "I wish I could give more. Stay strong.", timeAgo: "3 hours ago" },
      { name: "Anonymous", amount: 100, anonymous: true, timeAgo: "10h ago" },
      { name: "Sofia R.", amount: 50, message: "Get your family out. We are with you.", timeAgo: "1d ago" },
    ],
  },
  {
    id: "help-nicole-fight-cancer-as-a-single-mother",
    title: "Help Nicole fight cancer as a single mother",
    excerpt:
      "Nicole is a single mother with cancer. There is no second parent, no second income, no backup plan. If she misses treatment, her children lose the only person they have.",
    story: [
      "My name is Nicole. I am a single mother, and I am fighting cancer alone.",
      "I never wanted to be the person asking strangers for help. I worked. I paid my bills. I was the one who showed up for everyone else. Then the diagnosis came, and everything I had built started falling apart in weeks.",
      "There is no second parent in this house. No second income. When I am in the infusion chair, nobody is earning. When I am too weak to stand, my kids are the ones bringing me water and pretending they are not scared.",
      "Chemotherapy takes everything. The nausea, the exhaustion, the days I cannot get off the bathroom floor. And on top of that: co-pays, prescriptions, the rides to the cancer center, the rent that does not pause because I am sick.",
      "Last month I had to choose between a prescription and groceries. I bought the groceries, because my children eat first. Skipping medication is how a treatable cancer becomes a terminal one — and I know that, and I still had to make that choice.",
      "I am not asking for a comfortable life. I am asking for time with my children. Time to see them grow up. Time to be their mother instead of a patient they visit.",
      "Here is exactly what your help does: $20 buys the anti-nausea medication that lets me keep food down. $50 covers a co-pay or a ride to the cancer center. $100 fills the fridge for a week when I cannot work. $250 keeps the lights on and the rent current so my kids are not moved out of their home in the middle of treatment.",
      "If you cannot give, please share. Every share reaches someone who can, and that is how I have made it this far at all.",
      "To everyone who has already helped: you have no idea what it means to be a mother who was drowning and felt someone reach for her hand. Thank you. Please don't stop now. 🙏",
      "— Nicole",
    ],
    storyImages: ["/images/nicole-story.png", "/images/nicole-avatar.jpg", "/images/nicole-cover.png"],
    category: "Health",
    coverImage: "/images/nicole-story.png",
    gallery: ["/images/nicole-story.png", "/images/nicole-avatar.jpg", "/images/nicole-cover.png"],
    goal: 25000,
    raised: 3120,
    donors: 84,
    hearts: 512,
    daysLeft: 21,
    createdAt: "2026-08-19",
    organizer: {
      name: "Nicole",
      avatar: "/images/nicole-avatar.jpg",
      location: "Orlando, FL",
      memberSince: "August 2026",
      campaignsCreated: 1,
    },
    beneficiary: {
      name: "Nicole",
      relationship: "Organizer — single mother in treatment",
    },
    updates: [
      {
        date: "2026-08-30",
        title: "I made it to this week's treatment",
        body: "Because of your donations I could pay the co-pay and the ride. I was shaking in the waiting room, but I got there. That is entirely because of you.",
      },
      {
        date: "2026-08-22",
        title: "The fridge is full for the first time in weeks",
        body: "My kids ate a real dinner tonight and I got to sit at the table with them. Thank you to every single person who gave.",
      },
      {
        date: "2026-08-19",
        title: "Campaign is live",
        body: "I was ashamed to write this page. I am doing it anyway, for my children. Please share it if you can.",
      },
    ],
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Anonymous", amount: 50, anonymous: true, timeAgo: "4 min ago" },
      { name: "Denise W.", amount: 30, message: "Single mom here too. You are not alone, Nicole.", timeAgo: "12 min ago" },
      { name: "Anonymous", amount: 20, anonymous: true, timeAgo: "38 min ago" },
      { name: "Marcus R.", amount: 100, message: "For your kids. Keep fighting.", timeAgo: "1h ago" },
      { name: "Anonymous", amount: 20, anonymous: true, timeAgo: "3h ago" },
      { name: "Grace L.", amount: 50, message: "Praying for a full recovery.", timeAgo: "5h ago" },
      { name: "The Alvarez Family", amount: 250, message: "No mother should choose between medicine and food.", timeAgo: "1d ago" },
    ],
  },
  {
    id: "help-angel-fight-leukemia-and-get-his-prosthetic-arms",
    lang: "es",
    title: "Ayuda a Ángel a vencer la leucemia y a tener por fin sus manitas",
    excerpt:
      "Ángel tiene 8 años. Nació sin brazos y hace once meses le diagnosticaron leucemia linfoblástica aguda. Lleva casi un año dentro de un cuarto de hospital. Está luchando por su vida — y está pidiendo unas manitas.",
    story: [
      "Hola. Soy la mamá de Ángel y quiero contarles un poco sobre mi hijo.",
      "\"Hola, me llamo Ángel. Tengo 8 años. Hace como once meses los doctores me dijeron que tengo leucemia linfoblástica. También nací con algo que se llama amelia bilateral — no tengo brazos. Nunca he tenido manitas.\"",
      "Él aprendió a hacer todo con los pies. Dibujar. Escribir. Comer. Bañarse. Limpiarse en el baño. Todo lo que el resto del mundo hace sin pensar, mi hijo tuvo que inventar cómo hacerlo — con los pies, solo, a los 3, a los 5, a los 8 años.",
      "Y ahora, además de eso, está luchando contra el cáncer. Cada mañana es una batalla para que su cuerpo sobreviva otra ronda de quimioterapia. Hay días con fiebre. Días con infecciones. Días en los que el dolor gana y él llora y no hay nada que yo pueda hacer más que abrazarlo.",
      "\"Hay días en los que me pongo muy malito y días en los que no aguanto el dolor y lloro, pero mi mamá siempre está aquí conmigo. Lo que más me duele es no estar con mi hermano. Él es mi mejor amigo, el que me ayuda con todo cuando mi mamá tiene que trabajar para traer comida a casa.\"",
      "Llevamos once meses viviendo dentro de este hospital. Yo duermo aquí, a su lado. Su hermano mayor está solo en casa mientras esto pasa, esperándonos. Los doctores dicen que el tratamiento va a durar años.",
      "Esto es lo que estoy pidiendo, con honestidad y sin esconder nada: dinero para sus prótesis de brazos y dinero para los gastos del hospital que nunca paran — los medicamentos, la comida, el transporte, la renta que sigue corriendo mientras yo no puedo trabajar porque no puedo dejar solo a mi hijo.",
      "Esto es exactamente lo que logra tu donación: $20 compran el medicamento que lo saca de una noche mala. $50 cubren un día de comida y transporte para los dos aquí en el hospital. $100 pagan los insumos del hospital por una semana. $250 nos acercan de verdad a las prótesis de brazos que él ha querido toda su vida.",
      "\"Quiero una vida normal. Correr, saltar, comer todo lo que ahora no puedo comer y, sobre todo, volver a estar los tres juntos. Gracias, y ojalá pueda tocar su corazón y me ayuden con un granito.\" ♥️",
      "Si no puedes donar, por favor comparte esta página. Así fue como los desconocidos nos encontraron, y los desconocidos son la única razón por la que seguimos de pie.",
      "— Áridai, mamá de Ángel",
    ],
    storyImages: ["/images/angel-cover.jpg", "/images/angel-2.jpg", "/images/angel-3.jpg"],
    category: "Health",
    coverImage: "/images/angel-cover.jpg",
    gallery: [
      "/images/angel-cover.jpg",
      "/images/angel-2.jpg",
      "/images/angel-3.jpg",
      "/images/angel-4.jpg",
      "/images/angel-5.jpg",
    ],
    goal: 22000,
    raised: 17900,
    donors: 1192,
    hearts: 2410,
    daysLeft: 18,
    createdAt: "2026-05-07",
    organizer: {
      name: "Áridai Rivera Fosado",
      avatar: "/images/organizers/angel-mom.jpg",
      location: "Querétaro, México",
      memberSince: "Mayo 2026",
      campaignsCreated: 1,
    },
    beneficiary: {
      name: "Ángel Antonio, 8 años",
      relationship: "Hijo de la organizadora — leucemia + amelia bilateral",
    },
    updates: [
      {
        date: "2026-08-30",
        title: "Ángel terminó otro ciclo de quimioterapia",
        body: "Estuvo débil durante cuatro días, pero lo logró. Sus donaciones pagaron el medicamento que le bajó la fiebre. Me pidió darle las gracias a cada uno por su nombre — le dije que eran demasiados.",
      },
      {
        date: "2026-07-22",
        title: "Nos reunimos con el especialista en prótesis",
        body: "Por primera vez tenemos una cotización real y un plan real para sus brazos. Ver su carita cuando lo midieron es algo que nunca voy a olvidar.",
      },
      {
        date: "2026-05-07",
        title: "La campaña está activa",
        body: "Tenía miedo de pedir ayuda. Lo hago por mi hijo. Por favor comparte su historia si puedes.",
      },
    ],
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Anonymous", amount: 50, anonymous: true, timeAgo: "hace 6 min" },
      { name: "Lucía M.", amount: 30, message: "Eres el niño más valiente del mundo, Ángel.", timeAgo: "hace 24 min" },
      { name: "Anonymous", amount: 20, anonymous: true, timeAgo: "hace 51 min" },
      { name: "Carlos H.", amount: 100, message: "Por sus manitas. No te rindas.", timeAgo: "hace 1 h" },
      { name: "Anonymous", amount: 20, anonymous: true, timeAgo: "hace 3 h" },
      { name: "Marisol V.", amount: 50, message: "Un abrazo enorme para ti y tu mamá.", timeAgo: "hace 6 h" },
      { name: "Familia Duarte", amount: 250, message: "Ningún niño debería luchar tanto. Estamos contigo.", timeAgo: "hace 1 día" },
      { name: "Anonymous", amount: 100, anonymous: true, timeAgo: "hace 2 días" },
    ],
  },
  {
    id: "help-atticus-and-athena-start-their-new-life",
    title: "Help Atticus & Athena start their new life",
    excerpt:
      "Atticus was born with half a heart. He has lived his entire life inside a hospital and may need a transplant to survive. When he finally comes home, his parents need a home to bring him to.",
    story: [
      "Atticus, my great-grandson, was born with Hypoplastic Left Heart Syndrome on July 19, 2025 — a heart missing its entire left side.",
      "He has never known a home. Since the day he was born he has been at UF Shands Pediatric Hospital in Gainesville, Florida. He has already survived open heart surgery. The doctors are doing everything they can, but Atticus may still need a heart transplant to live.",
      "His mother, Athena, is our granddaughter. She has not left his side. She lives at the Ronald McDonald House so she can be there every single day, and his father Isaiah works without stopping to keep them afloat. They are 20-something years old, holding a baby's life together in a hospital corridor.",
      "Here is the part that keeps us up at night: when Atticus is finally cleared to leave that hospital, there is nowhere for him to go.",
      "They need a safe place to live. They need a bed, a crib, furniture, the basic things that make a room a home. Athena needs a reliable car, because a child with half a heart does not get to miss appointments — the drive to the cardiologist is not optional, it is his life.",
      "This is what your help buys: $20 covers gas for one trip to the hospital. $50 buys essentials for the nursery. $100 goes toward the first month's deposit on a safe apartment. $250 puts real furniture in an empty room so a fragile baby has somewhere to come home to.",
      "We are not asking for luxury. We are asking that after everything this baby has survived, he gets to leave the hospital and go home — to an actual home.",
      "If there is anything you can do, it would mean the world. And if you cannot give, please share this page and keep our family in your thoughts. Thank you for reading Atticus's story.",
      "— Atticus's great-grandmother",
    ],
    storyImages: ["/images/atticus-cover.jpg", "/images/atticus-2.jpg", "/images/atticus-3.jpg"],
    category: "Health",
    coverImage: "/images/atticus-cover.jpg",
    gallery: [
      "/images/atticus-cover.jpg",
      "/images/atticus-2.jpg",
      "/images/atticus-3.jpg",
      "/images/atticus-4.jpg",
      "/images/atticus-5.jpg",
      "/images/atticus-6.png",
    ],
    goal: 10000,
    raised: 4878,
    donors: 88,
    hearts: 641,
    daysLeft: 24,
    createdAt: "2026-05-24",
    organizer: {
      name: "Scott Owen",
      avatar: "/images/atticus-3.jpg",
      location: "Daytona Beach, FL",
      memberSince: "May 2026",
      campaignsCreated: 1,
    },
    beneficiary: {
      name: "Atticus & Athena",
      relationship: "Organizer's great-grandson and granddaughter",
    },
    updates: [
      {
        date: "2026-09-01",
        title: "Atticus had a good week",
        body: "His numbers held steady and he smiled at his mom for the first time in days. The transplant team is still evaluating, but this week we got to breathe.",
      },
      {
        date: "2026-08-12",
        title: "Thank you — 88 people have stood with this baby",
        body: "Your donations have already gone toward gas, meals at the hospital and the first pieces of a nursery. Athena cried when we told her.",
      },
      {
        date: "2026-05-24",
        title: "Campaign is live",
        body: "We started this so that when Atticus is finally discharged, there is a home waiting for him. Please share it.",
      },
    ],
    verified: true,
    status: "urgent",
    featured: true,
    recentDonors: [
      { name: "Anonymous", amount: 30, anonymous: true, timeAgo: "9 min ago" },
      { name: "Brittany S.", amount: 50, message: "Heart mom here. Atticus is a fighter.", timeAgo: "40 min ago" },
      { name: "Anonymous", amount: 20, anonymous: true, timeAgo: "2h ago" },
      { name: "Kevin M.", amount: 100, message: "For the nursery. Bring him home.", timeAgo: "5h ago" },
      { name: "Anonymous", amount: 20, anonymous: true, timeAgo: "10h ago" },
      { name: "The Whitfield Family", amount: 250, message: "Praying for a heart for Atticus.", timeAgo: "1d ago" },
      { name: "Dana P.", amount: 50, timeAgo: "2d ago" },
    ],
  },
];




// Source imports retain archival fields; public presentation uses an explicit allowlist.
campaigns.unshift(
{
  "id": "support-wyatts-battle-against-terminal-cancer",
  "lang": "en",
  "title": "Support Wyatt's Battle Against Terminal Cancer",
  "excerpt": "Support Wyatt and his family with medical bills, treatments, medications and reliable transportation during his terminal cancer battle.",
  "story": [
    "Dear friends and family,",
    "My beloved husband Wyatt has been fighting a courageous battle with terminal cancer for the past year and three months. This devastating diagnosis has turned our lives upside down as we navigate the immense physical, emotional, and financial challenges that come with a serious illness. As the medical bills continue to pile up at an alarming rate, we are finding ourselves in an increasingly dire situation. Wyatt is no longer able to work due to his declining health, and my income alone is not enough to keep up with the mounting costs of his treatments, medications, and frequent hospital stays. To make matters worse, our aging vehicle has finally given out, leaving us without reliable transportation to get Wyatt to his critical doctor's appointments. We are humbly reaching out to our loved ones in our time of great need, as we desperately require financial assistance to help us weather this overwhelming crisis. Any contribution, no matter the size, would be an immense blessing and would help ease the heavy burden we are carrying. We are forever grateful for the love, prayers, and support you have shown us throughout this difficult journey. Thank you from the bottom of our hearts for considering our plea for help during this trying time.",
    "With love and gratitude,",
    "Wyatt, Joy, and the kids!"
  ],
  "category": "Health",
  "goal": 100000,
  "raised": 61312,
  "donors": 2278,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2025-01-22T06:23:16.000-06:00",
  "organizer": {
    "name": "Joy Walker",
    "avatar": importedCampaignImage(wyattCoverAsset),
    "location": "Vancouver, WA"
  },
  "verified": false,
  "status": "active",
  "recentDonors": [
    {
      "name": "Anonymous",
      "amount": 10,
      "currency": "USD",
      "timeAgo": "2026-11-08T20:06:24.000-06:00",
      "anonymous": true
    },
    {
      "name": "Stephany Emert",
      "amount": 25,
      "currency": "USD",
      "timeAgo": "2026-11-08T19:05:50.000-06:00"
    },
    {
      "name": "Kiara Beneus",
      "amount": 10,
      "currency": "USD",
      "timeAgo": "2026-11-08T18:45:28.000-06:00"
    },
    {
      "name": "Kyle Churchill",
      "amount": 25,
      "currency": "USD",
      "timeAgo": "2026-11-08T17:37:47.000-06:00"
    },
    {
      "name": "Jodi Timmons",
      "amount": 50,
      "currency": "USD",
      "timeAgo": "2026-11-08T16:57:18.000-06:00"
    },
    {
      "name": "Alexis Vansant",
      "amount": 10,
      "currency": "USD",
      "timeAgo": "2026-11-08T16:41:50.000-06:00"
    },
    {
      "name": "Jacob Jewett",
      "amount": 10,
      "currency": "USD",
      "timeAgo": "2026-11-08T14:28:01.000-06:00"
    }
  ],
  "updates": [],
  "featured": true,
  coverImage: importedCampaignImage(wyattGofundmeCover),
  gallery: [wyattGofundmeCover, wyattGofundme1, wyattGofundme2, wyattGofundme3].map(importedCampaignImage)
},
{
  "id": "help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind",
  "lang": "en",
  "title": "Help me threw my stage 4 cancer n my child I'll leave behind",
  "excerpt": "Support Bernadette and her children as she faces stage 4 cancer and prepares for her disabled child's future.",
  "story": [
    "I woke up in Feb with a heart attack but something else didn't feel right. I went to a another hospital and found out in stage 4 x3 cancer . It's in my lymphnoids n was told they will not be able to save my life but can buy me time. I'm terrified for my self in to weak to work or do the small jobs I have but I have a disabled child with cerebral palsy that I will leave behind. I'm terrified. I lost so much weight I have to tie my clothesso they don't fall off. Thank you so much.",
    "UPDATE your kind generous loving donations are securing in case of my passing a security for my 19 year old who will assume responsibility for her sibling who is disabled. I'm at grateful for every penny that's donated as it helps my mind calm down n let's be focus on my health. your all kind souls . thank you so much"
  ],
  "category": "Health",
  "goal": 12000,
  "raised": 6280,
  "donors": 372,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2026-08-11T23:25:41.000-05:00",
  "organizer": {
    "name": "Bernadette Richmond",
    "location": "Keansburg, NJ",
    "avatar": "/images/heart-united-symbol.png"
  },
  "verified": false,
  "status": "active",
  "recentDonors": [
    {
      "name": "Anonymous",
      "amount": 6,
      "currency": "USD",
      "timeAgo": "2026-11-07T14:44:26.000-06:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 15,
      "currency": "USD",
      "timeAgo": "2026-11-06T07:34:00.000-06:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 15,
      "currency": "USD",
      "timeAgo": "2026-11-05T01:53:22.000-06:00",
      "anonymous": true
    },
    {
      "name": "Clarence Barber",
      "amount": 10,
      "currency": "USD",
      "timeAgo": "2026-11-04T21:52:11.000-06:00"
    },
    {
      "name": "Anonymous",
      "amount": 6,
      "currency": "USD",
      "timeAgo": "2026-11-04T18:09:21.000-06:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 6,
      "currency": "USD",
      "timeAgo": "2026-11-04T10:57:16.000-06:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 10,
      "currency": "USD",
      "timeAgo": "2026-11-03T21:45:37.000-06:00",
      "anonymous": true
    }
  ],
  "updates": [],
  coverImage: importedCampaignImage(cancerImage0),
  gallery: [importedCampaignImage(cancerImage0), importedCampaignImage(cancerImage1), importedCampaignImage(cancerImage2), importedCampaignImage(cancerImage3), importedCampaignImage(cancerImage4)],
  storyImages: [importedCampaignImage(cancerImage1), importedCampaignImage(cancerImage2), importedCampaignImage(cancerImage3), importedCampaignImage(cancerImage4)]
},
{
  "id": "NathansBrainTumor",
  "lang": "en",
  "title": "Help Nathan,  Buttercup And His Kids Fight His Brain Tumor",
  "excerpt": "Support Nathan, his children and Buttercup with treatment and living expenses during his brain tumor journey.",
  "story": [
    "In 2018 I was experiencing severe headaches, blurry vision and vertigo. Eventually it led to a seizure and temporary facial paralysis of the left side of my face. I was rushed to the hospital thinking I had a stroke.",
    "After a lot of blood work and imaging it was confirmed I had inoperable Basal Ganglia Calcification located in the Basal Ganglia part of my brain. I have been treated by OSU medical centers in Columbus and Dublin Ohio. After a lot of different medications and care i was stabilized for the most part up to 2023.",
    "From 2018 to 2023 it had almost doubled in size causing the seizures to return and become more frequent. Due to the excess amount of seizures I was forced to stop operating my Landscaping business i started in 2014. I am unable to drive or find a traditional job due to my seizures. I was forced to sell everything I had of value and survive off my savings.",
    "I had contacted an attorney and filed for disability and was denied. We filed an appeal and i was granted a disability hearing in October of 2025. I received the 2nd denial 2 days before Christmas. So my attorney filed another appeal. The appeal review process takes 6 months to 2 years. My attorney checks with the disability department every 90 days to see if my appeal has been reviewed, and as of today it still has not been reviewed.",
    "So for the past 2 years I have been searching for remote jobs and using tiktok as a source of income. In February 2026 I was removed from the tiktok creators program for reasons never fully explained to me. So I have been surviving my financial issues and supporting my 2 children and my dog Buttercup by receiving donations from my amazing followers.",
    "I have recently been diagnosed with MPN Blood cancer,  stage 2 cirrhosis of the liver, scarring and tissue shrinkage of my left lung, and also left axis deviation right Bundle Branch Block in my heart. I also have COPD, use oxygen and now wear a life alert wrist watch because of the increase of seizures.",
    "UPDATE: My neurosurgeon explained to me that there is an experimental iv infusion that could significantly decrease the size or completely eliminate my tumor. The problem is my insurance will not cover the treatment because it's experimental and not FDA approved. They have submitted a request to my insurance company and unfortunately I found out it was denied. The cost for the treatment and all that is involved will be $50k. I have no way to cover such a large amount due to not being able to work or drive. I have still not heard anything from my disability appeal.",
    "So if you know any larger creators that could share my story I would greatly appreciate it. I still have regular bills I need to pay as well. Tiktok was my only source of income and they keep taking me out of the creator rewards program for reasons never fully explained.",
    "Thank you all so much for everything!!!",
    "Nathan"
  ],
  "category": "Health",
  "goal": 60000,
  "raised": 22642,
  "donors": 988,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2025-10-02T16:05:41.000-05:00",
  "organizer": {
    "name": "Nathan Gray",
    "location": "Lore City, OH",
    "avatar": "/images/heart-united-symbol.png"
  },
  "verified": false,
  "status": "active",
  "recentDonors": [
    {
      "name": "Nancy Neill",
      "amount": 50,
      "currency": "USD",
      "timeAgo": "2026-11-08T18:15:13.000-06:00"
    },
    {
      "name": "Jessica Lanquar",
      "amount": 25,
      "currency": "USD",
      "timeAgo": "2026-11-08T16:59:22.000-06:00"
    },
    {
      "name": "Claudia Abaseaca",
      "amount": 10,
      "currency": "USD",
      "timeAgo": "2026-11-08T16:40:13.000-06:00"
    },
    {
      "name": "Kathleen Wright",
      "amount": 25,
      "currency": "USD",
      "timeAgo": "2026-11-08T14:51:03.000-06:00"
    },
    {
      "name": "Emma Pleyer",
      "amount": 11,
      "currency": "USD",
      "timeAgo": "2026-11-08T12:16:37.000-06:00"
    },
    {
      "name": "Anonymous",
      "amount": 10,
      "currency": "USD",
      "timeAgo": "2026-11-08T07:50:52.000-06:00",
      "anonymous": true
    },
    {
      "name": "Sommer Smith",
      "amount": 15,
      "currency": "USD",
      "timeAgo": "2026-11-08T07:36:57.000-06:00"
    }
  ],
  "updates": [],
  coverImage: importedCampaignImage(nathanImage0),
  gallery: [importedCampaignImage(nathanImage0), importedCampaignImage(nathanImage1), importedCampaignImage(nathanImage2), importedCampaignImage(nathanImage3)],
  storyImages: [importedCampaignImage(nathanImage1), importedCampaignImage(nathanImage2), importedCampaignImage(nathanImage3)]
},
{
  "id": "d8j8nn-urgent-support-for-my-second-heart-surgery",
  "lang": "en",
  "title": "Urgent Support for My Second Heart Surgery",
  "excerpt": "Support Georgina's second heart surgery to address severe valve leakage and the fatigue and shortness of breath described in her appeal.",
  "story": [
    "Story - At 27 years old, I find myself facing a familiar but hard battle. Three years ago, I underwent surgery to repair a hole in my heart; today, I am fighting again, this time to correct severe valve leakage. The physical toll has been immense, leaving me with extreme fatigue and shortness of breath that makes every night a struggle. Because of the urgency of this procedure, I am reaching out to my community for help. While my ultimate goal is $20,000, I am starting with an initial milestone of $5,000.pl"
  ],
  "category": "Health",
  "goal": 10000,
  "raised": 4920,
  "donors": 371,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2026-03-11T20:15:47.000-05:00",
  "organizer": {
    "name": "Georgina Powell",
    "location": "Philadelphia, PA",
    "avatar": "/images/heart-united-symbol.png"
  },
  "verified": false,
  "status": "active",
  "recentDonors": [
    {
      "name": "Marie Fatil",
      "amount": 5,
      "currency": "USD",
      "timeAgo": "2026-11-08T17:53:51.000-06:00"
    },
    {
      "name": "Kikiyin Ajibade",
      "amount": 25,
      "currency": "USD",
      "timeAgo": "2026-11-07T23:03:19.000-06:00"
    },
    {
      "name": "Jovante Anderson",
      "amount": 5,
      "currency": "USD",
      "timeAgo": "2026-11-07T20:57:25.000-06:00"
    },
    {
      "name": "Anonymous",
      "amount": 10,
      "currency": "USD",
      "timeAgo": "2026-11-07T19:12:30.000-06:00",
      "anonymous": true
    },
    {
      "name": "Ashley Foster",
      "amount": 100,
      "currency": "USD",
      "timeAgo": "2026-11-07T10:59:37.000-06:00"
    },
    {
      "name": "Corinne Stojek",
      "amount": 5,
      "currency": "USD",
      "timeAgo": "2026-11-07T07:21:02.000-06:00"
    },
    {
      "name": "Anonymous",
      "amount": 5,
      "currency": "USD",
      "timeAgo": "2026-11-06T13:34:37.000-06:00",
      "anonymous": true
    }
  ],
  "updates": [],
  coverImage: importedCampaignImage(heartImage0),
  gallery: [importedCampaignImage(heartImage0), importedCampaignImage(heartImage1)],
  storyImages: [importedCampaignImage(heartImage1)]
},
{
  "id": "get-necessities-for-less-privileged-girls",
  "lang": "en",
  "title": "Get necessities for less privileged girls",
  "excerpt": "Support basic necessities for less privileged girls in Uganda, helping them access essential survival needs and care for their wellbeing.",
  "story": [
    "Hi I’m Owen from Uganda , I am raising funds to providing basic survival necessities to less privileged girls for their wellbeing . I believe they deserve better being less privileged doesn’t mean that they don’t deserve to have access to basic survival needs .thanks for your support on this project."
  ],
  "category": "Community",
  "goal": 11179.0,
  "raised": 4350,
  "donors": 591,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2026-09-11T23:56:52.000-05:00",
  "organizer": {
    "name": "Anastasiya Filinskay",
    "location": "",
    "avatar": "/images/heart-united-symbol.png"
  },
  "verified": false,
  "status": "active",
  "updates": [],
  "recentDonors": [
    {
      "name": "Anonymous",
      "amount": 59,
      "currency": "EUR",
      "displayUsdRate": 1.1179,
      "timeAgo": "2026-11-03T19:40:18.000-06:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 89,
      "currency": "EUR",
      "displayUsdRate": 1.1179,
      "timeAgo": "2026-11-03T19:32:46.000-06:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 22,
      "currency": "EUR",
      "displayUsdRate": 1.1179,
      "timeAgo": "2026-11-03T19:20:08.000-06:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 17,
      "currency": "EUR",
      "displayUsdRate": 1.1179,
      "timeAgo": "2026-11-03T19:04:13.000-06:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 44,
      "currency": "EUR",
      "displayUsdRate": 1.1179,
      "timeAgo": "2026-11-03T18:55:33.000-06:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 22,
      "currency": "EUR",
      "displayUsdRate": 1.1179,
      "timeAgo": "2026-11-03T18:43:57.000-06:00",
      "anonymous": true
    },
    {
      "name": "Seren Rees-Maguire",
      "amount": 5,
      "currency": "EUR",
      "displayUsdRate": 1.1179,
      "timeAgo": "2026-11-03T18:42:58.000-06:00"
    }
  ],
  "coverImage": importedCampaignImage(girlsCoverAsset),
  "gallery": [
    importedCampaignImage(girlsCoverAsset)
  ]
},
{
  "id": "help-grayson-reach-his-surgery-goal",
  "lang": "en",
  "title": "Help Grayson Reach His Surgery Goal",
  "excerpt": "Help Grayson raise funds for brain tumor surgery after therapies, treatments, nerve blocks and MRIs.",
  "story": [
    "Hi my names Grayson as those of you may know living with a brain tumor hasn’t been easy and getting to the point of surgery has proven hard I thought it be easier than what it was. Turned out I needed lots of therapies treatments nerve blocks and MRIs before even saving for surgery! So now this gofundme will be entirely for surgery funds only! Thanks to those of you who have followed my journey! I appreciate it"
  ],
  "category": "Health",
  "goal": 20000,
  "raised": 2994,
  "donors": 171,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2026-07-18T09:43:09.000-05:00",
  "organizer": {
    "name": "Grayson Chapa",
    "avatar": "/images/heart-united-symbol.png",
    "location": "San Antonio, TX"
  },
  "verified": false,
  "status": "active",
  "recentDonors": [
    {
      "name": "Brent Veniegas",
      "amount": 5,
      "timeAgo": "2026-11-03T19:01:52.000-06:00"
    },
    {
      "name": "Anonymous",
      "amount": 25,
      "timeAgo": "2026-11-03T18:48:57.000-06:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 10,
      "timeAgo": "2026-11-03T13:19:24.000-06:00",
      "anonymous": true
    },
    {
      "name": "Tessa Thomas",
      "amount": 20,
      "timeAgo": "2026-11-03T10:05:21.000-06:00"
    },
    {
      "name": "Anonymous",
      "amount": 5,
      "timeAgo": "2026-11-03T07:31:57.000-06:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 10,
      "timeAgo": "2026-11-02T23:01:47.000-06:00",
      "anonymous": true
    },
    {
      "name": "sougee sisouphanh",
      "amount": 5,
      "timeAgo": "2026-11-02T23:01:08.000-06:00"
    }
  ],
  "updates": [],
  "coverImage": importedCampaignImage(graysonImage0),
  "gallery": [
    importedCampaignImage(graysonImage0),
    importedCampaignImage(graysonImage1),
    importedCampaignImage(graysonImage2),
    importedCampaignImage(graysonImage3)
  ],
  "storyImages": [
    importedCampaignImage(graysonImage1),
    importedCampaignImage(graysonImage2),
    importedCampaignImage(graysonImage3)
  ]
},
{
  "id": "help-deontae-avoid-being-homeless",
  "lang": "en",
  "title": "Help Deontae Before It’s Too Late",
  "excerpt": "Support Deontae and his family with safe housing, moving costs, transportation and essential living expenses as they rebuild their lives.",
  "story": [
    "My name is Deontae, and for as long as I can remember, I have been a fighter. Living with Spastic Cerebral Palsy means every single day is a marathon the simple things others take for granted require my full strength and focus.",
    "But right now, I am facing a wall I cannot climb alone.",
    "Due to a sudden decision by my uncle to sell his house while we’re in it, my family and I are being forced to completely start from scratch.This transition is an incredible weight on us right now, especially because my mother has been diagnosed with Congestive Heart Failure. We have been left with no choice but to rebuild our lives from the ground up on a very tight deadline. For someone in my physical condition and for my mother’s recovery, a stable environment isn't just a luxury—it is a necessity for our survival and dignity.",
    "My mission is to buy a house for my family so that our security can never be taken away again. However, due to how quickly this move is happening, we need to secure a rental immediately as a bridge while we work toward that 100% goal.",
    "This fundraiser is designed to provide my family with a complete fresh start. While our primary goal is permanent housing, these funds will be used to cover all essential costs and unforeseen expenses that arise during this transition. This includes housing, moving logistics, household necessities, transportation, and general living expenses as we work to rebuild our lives. Your support provides the flexibility we need to navigate this difficult move and ensures we have the resources to handle any challenge that comes our way."
  ],
  "category": "Housing",
  "goal": 120000,
  "raised": 89820,
  "donors": 14986,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2025-09-07T04:32:32.000-05:00",
  "organizer": {
    "name": "Deonte Scott",
    "avatar": "/images/heart-united-symbol.png",
    "location": "Pensacola, FL"
  },
  "verified": false,
  "status": "active",
  "recentDonors": [
    {
      "name": "Emily Gary",
      "amount": 50,
      "timeAgo": "2026-11-03T14:57:24.000-06:00"
    },
    {
      "name": "Anonymous",
      "amount": 5,
      "timeAgo": "2026-11-03T14:28:30.000-06:00",
      "anonymous": true
    },
    {
      "name": "Sofia Lana",
      "amount": 67,
      "timeAgo": "2026-11-03T13:08:48.000-06:00"
    },
    {
      "name": "Anonymous",
      "amount": 5,
      "timeAgo": "2026-11-03T12:31:06.000-06:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 10,
      "timeAgo": "2026-11-03T12:24:55.000-06:00",
      "anonymous": true
    },
    {
      "name": "Mickelle Hardy",
      "amount": 5,
      "timeAgo": "2026-11-02T23:13:11.000-06:00"
    },
    {
      "name": "Anonymous",
      "amount": 10,
      "timeAgo": "2026-11-02T22:03:02.000-06:00",
      "anonymous": true
    }
  ],
  "updates": [],
  "coverImage": importedCampaignImage(deontaeImage0),
  "gallery": [
    importedCampaignImage(deontaeImage0),
    importedCampaignImage(deontaeImage1)
  ],
  "storyImages": [
    importedCampaignImage(deontaeImage1)
  ]
},
{
  "id": "help-baby-gio-fight-stage-4-neuroblastoma-cancer",
  "lang": "en",
  "title": "Help Baby Gio Fight Stage 4 Neuroblastoma Cancer",
  "excerpt": "Support baby Gio and his family during treatment for stage 4 neuroblastoma, including medical transportation, living costs and essentials for their three children.",
  "story": [
    "My kind, big hearted friends Shanna, John and their family are going through something unimaginable.",
    "On April 19, their 2 year old son, Gio, was rushed to the hospital where they discovered tumors all over his liver. Further imaging found that the tumors grew to be as big as his body. They are wrapped around his main artery, his organs, and is compressing his airway. A couple days after his arrival in the ER, their sweet, strong 2-year-old was diagnosed with stage 4 high risk Neuroblastoma, an aggressive childhood cancer.",
    "He is now on a ventilator and undergoing intensive chemotherapy, with a long and difficult road ahead—treatment is expected to last up to two years, or potentially longer.",
    "Right now, his mom, Shanna, is by his side every single day. Because of the intensity of his care and the number of hospital visits, she had to make the incredibly difficult decision to leave her job to become his full-time caregiver. On top of this, she and John are also caring for their two other young children, ages 6 and 1.",
    "This situation has placed a huge emotional and financial strain on their family. One of the most urgent needs right now is a reliable used vehicle to safely transport Gio to and from frequent hospital visits, treatments, and emergencies. Their current situation makes this extremely challenging, as their car recently broke and they do not have transportation.",
    "We are raising funds to help support:",
    "- A reliable used vehicle for medical transportation.",
    "- Monthly living expenses while Shanna is unable to work.",
    "- Travel costs, parking, meals, and other treatment-related expenses.",
    "- Basic needs for all three children during this incredibly difficult time.",
    "Every donation—no matter the amount—will go directly and exclusively",
    "toward helping Shanna and John focus on what matters most: getting their child Gio through treatment and giving him the best possible chance to recover.",
    "If you’re unable to donate, sharing this page would mean so much.",
    "Thank you for your kindness, support, and for keeping Gio and his family in your thoughts and prayers during this fight.",
    "** As a friend of the family, I am handling fundraiser on behalf of the family with their written permission. 100% of donations will go directly to Gio’s fight and supporting him and his family during this difficult time."
  ],
  "category": "Health",
  "goal": 40000,
  "raised": 26449,
  "donors": 678,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2026-04-23T18:45:56.000-05:00",
  "organizer": {
    "name": "Allyson Dos Santos",
    "avatar": "/images/heart-united-symbol.png",
    "location": "Jacksonville, FL"
  },
  "verified": false,
  "status": "active",
  "recentDonors": [
    {
      "name": "Jai Rayner",
      "amount": 5,
      "timeAgo": "2026-11-03T11:30:08.000-06:00"
    },
    {
      "name": "Anonymous",
      "amount": 5,
      "timeAgo": "2026-11-02T17:03:36.000-06:00",
      "anonymous": true
    },
    {
      "name": "Erika Atkins",
      "amount": 10,
      "timeAgo": "2026-10-31T09:42:58.000-05:00"
    },
    {
      "name": "dennis braun",
      "amount": 11,
      "timeAgo": "2026-10-30T15:03:24.000-05:00"
    },
    {
      "name": "Bailey Ducroz",
      "amount": 25,
      "timeAgo": "2026-10-30T10:46:51.000-05:00"
    },
    {
      "name": "Anonymous",
      "amount": 5,
      "timeAgo": "2026-10-30T07:22:42.000-05:00",
      "anonymous": true
    },
    {
      "name": "Michael Archetta",
      "amount": 13,
      "timeAgo": "2026-10-30T06:49:09.000-05:00"
    }
  ],
  "updates": [],
  "beneficiary": {
    "name": "Shanna Kuenzi"
  },
  "coverImage": importedCampaignImage(gioImage0),
  "gallery": [
    importedCampaignImage(gioImage0),
    importedCampaignImage(gioImage1)
  ],
  "storyImages": [
    importedCampaignImage(gioImage1)
  ]
},
  {
    id: "help-keep-victoria-safely-housed",
    lang: "en",
    title: "Help Keep Victoria Safely Housed",
    excerpt: "Help Charmie keep her disabled daughter Victoria safely housed. Contributions support rent while Victoria lives with an incurable brain disease.",
    story: [
      "Victoria is Charmie’s disabled daughter, and right now the family is asking for help to keep a roof over Victoria’s head. Victoria is also living with an incurable brain disease, which makes this situation even more overwhelming and urgent. They are facing a difficult time and need support with rent so Victoria does not become homeless. This fundraiser is being created out of love and urgency, because stable housing is so important for Victoria’s safety, well-being, and daily life. For a family already carrying so much, the fear of losing housing has been overwhelming, and this support would help relieve some of that pressure during an incredibly stressful time.",
      "The funds raised will go toward covering rent and helping keep Victoria safely housed while the family gets through this crisis. Having a stable place to live means Victoria can remain in a safer, more secure environment instead of facing the uncertainty of homelessness. Any donation, no matter the size, would mean so much right now. If someone is unable to give, sharing this fundraiser would also be a huge help. Charmie is asking the community to please stand with Victoria during this hard moment and help protect the stability and shelter Victoria needs.",
    ],
    category: "Housing",
    coverImage: importedCampaignImage(victoriaCoverAsset),
    gallery: [importedCampaignImage(victoriaCoverAsset)],
    goal: 6000,
    raised: 2787,
    donors: 118,
    hearts: 0,
    daysLeft: -1,
    createdAt: "2026-10-30T12:07:21.000-05:00",
    organizer: {
      name: "Charmie Sears",
      avatar: importedCampaignImage(victoriaOrganizerAsset),
      location: "Kyle, TX",
    },
    beneficiary: { name: "Victoria", relationship: "Daughter" },
    verified: false,
    status: "active",
    updates: [],
    recentDonors: [
      { name: "Hawa Ibrahim", amount: 10, timeAgo: "2026-11-02T23:00:28.000-06:00" },
      { name: "April Gresh", amount: 7, timeAgo: "2026-11-02T22:51:22.000-06:00" },
      { name: "Anonymous", amount: 10, timeAgo: "2026-11-02T22:38:58.000-06:00", anonymous: true },
      { name: "Anonymous", amount: 10, timeAgo: "2026-11-02T22:32:51.000-06:00", anonymous: true },
      { name: "Dylan Jahns", amount: 25, timeAgo: "2026-11-02T21:58:58.000-06:00" },
      { name: "Anonymous", amount: 25, timeAgo: "2026-11-02T21:51:23.000-06:00", anonymous: true },
      { name: "seniah ramirez", amount: 20, timeAgo: "2026-11-02T20:45:18.000-06:00" },
    ],
  },
  {
    "id": "save-the-wookie-grace-connolly-relief-fund",
    "lang": "en",
    "title": "Save The Wookie - Grace Connolly Cancer Relief Fund",
    "excerpt": "Support Grace Connolly during cancer treatment, helping with rent, health insurance, groceries, medical bills and living expenses while she is unable to work.",
    "story": [
        "Friends, Family, and Grace fans world wide,",
        "My little sister Grace turned 27 this past September. She had been enjoying her new bartending job in Boston surrounded by her best friends.",
        "In mid-October, the stomach pain and nausea that Grace had been experiencing for several months landed her in the ER, where a CAT scan revealed several large masses on her liver. One week later, her reality was drastically and forever altered as she was diagnosed with metastatic Neuroendocrine Carcinoma, a rare and particularly aggressive form of cancer.",
        "This daunting diagnosis obviously comes as a massive shock to Grace and our family. As Grace puts it, “Stage 4 cancer wasn't on my 2025 Bingo Card.” Grace is adored by her family and friends in every sense of the word. Affectionately nicknamed “the Wookie” by our family, we know her for her fierce intelligence, uncommon empathy, and lifelong mess of curly blonde hair. Wherever she goes, her quick wit and silly spirit never fails to leave a lasting impression. Her family and friends cannot imagine a world without their Wookie, which has made this sudden diagnosis so devastating.",
        "Grace has already started to undergo chemotherapy and has a long, arduous road ahead in her fight against cancer. Due to the severity of her symptoms, she will be unable to return to work while in treatment, leaving her with no source of income for the foreseeable future. For these reasons, I am starting this GoFundme on Grace’s behalf to support her throughout this process. The funds raised here will be used to help cover her rent, health insurance, groceries, medical bills, and other living expenses.",
        "Please consider lending Grace a helping hand by making a contribution. Every donation will go directly toward supporting Grace and will offer her some much needed relief. Any amount that you can offer is deeply appreciated.",
        "#SaveTheWookie"
    ],
    "category": "Health",
    "goal": 75000,
    "raised": 44950,
    "donors": 713,
    "hearts": 0,
    "daysLeft": -1,
    "createdAt": "2025-11-29T20:34:54.000-06:00",
    "organizer": {
        "name": "Sean Connolly",
        "location": "Somerville, MA",
        "avatar": importedCampaignImage(graceOrganizerAsset)
    },
    "beneficiary": {
        "name": "Grace Connolly",
        "relationship": "Sister"
    },
    "verified": false,
    "status": "active",
    "recentDonors": [
        {
            "name": "Anonymous",
            "amount": 5,
            "timeAgo": "2026-11-02T15:32:30.000-06:00",
            "anonymous": true
        },
        {
            "name": "Brian Nohl",
            "amount": 25,
            "timeAgo": "2026-11-02T00:25:30.000-06:00"
        },
        {
            "name": "Stefania Aste",
            "amount": 17,
            "timeAgo": "2026-10-31T17:17:17.000-05:00"
        },
        {
            "name": "Felisiana Senatore",
            "amount": 25,
            "timeAgo": "2026-10-31T16:17:33.000-05:00"
        },
        {
            "name": "Lourdes Perez",
            "amount": 20,
            "timeAgo": "2026-10-31T12:30:08.000-05:00"
        },
        {
            "name": "David Sims",
            "amount": 50,
            "timeAgo": "2026-10-31T00:10:35.000-05:00"
        },
        {
            "name": "Anonymous",
            "amount": 5,
            "timeAgo": "2026-10-30T22:34:02.000-05:00",
            "anonymous": true
        }
    ],
    "updates": [],
    "coverImage": importedCampaignImage(graceCoverAsset),
    "gallery": [
        importedCampaignImage(graceCoverAsset),
        importedCampaignImage(graceOneAsset),
        importedCampaignImage(graceTwoAsset)
    ],
    "storyImages": [
        importedCampaignImage(graceOneAsset),
        importedCampaignImage(graceTwoAsset)
    ]
},
  {
    "id": "secure-a-safe-home-for-kids-hope-uganda",
    "lang": "en",
    "title": "Secure a Safe Home for Kids Hope Uganda",
    "excerpt": "Help Kids Hope Uganda purchase land for stable housing, growing food and a safer home for the 65 children in its care.",
    "story": [
        "Please help Kids Hope Uganda buy land!",
        "At the age of 24 years old, Kakooza Ronald is running an orphanage of 65 children. It has been licensed and has met all the requirements to be an orphanage. Lately they’ve been having to move from place to place and Uganda because they have to rent and rent keeps going up. They’re number one goal right now is to be able to buy a piece of land where they can grow crops, safe housing, have safe water and a safe place for the children overall. Having a place that is their own means being stable for all the children. It also means being closer to medical when emergencies happen instead of being hours from the nearest medical facility. Each day he needs to feed house and make sure the children get to school, and if they are not in school, then he needs to make sure that the children are , that are under his care.",
        "He was an orphaned child himself, and has taken on the mission of caring for children like him who have been left without family or support in Uganda. His heart led him to become the hands and feet of Jesus for the vulnerable around him and started in 2021. He has a dedicated himself to get all the children in school and a safe roof over their head and a belly full of food. Regardless many nights they go to bed hungry. Land needs to be purchased so they do not have to come up with rent every month so they can grow much of their own fruits and vegetables and don’t have to come up with as much money each month through constant prayers and the generosity of people like yourself he continues to press on working with Jesus as his only life line.",
        "On days when the children are all in school except a little ones there’s a gal who helps with all the cooking who helps with a little ones that don’t go to school, so he can go and work day jobs so he can stay up the best he can on school tuitions uniforms food, some of the jobs he does not get paid for, but he does get some food when he’s working in the crops so he has a vast knowledge of how to grow things. It would be absolutely amazing if we could earn the money to buy a piece of land before the growing season starts again so that the crops and seeds get in the ground. Especially when the older kids are on holiday from school they are more than willing to lend a hand to help grow food and anything else that needs to be done. However, with not having a piece of land, they have not been able to find a line to rent that they can grow crops on. They have a few chickens for protein from the chickens eggs but if they had a piece of land of their own that they could fence in the whole piece of land, they could have a lot more chickens and eggs, and also they could sell or trade the eggs for other kinds of food that they can not grow.",
        "Could you please donate whatever you can so a piece of land can be purchased that has a deed that will be theirs. There is a lawyer that’s working with this process, but until the money is raised, the land cannot be purchased. The land will remain in Uganda were the two highest causes of death are hunger, and malaria having safe houses, safe peace of land that is theirs will allow these children to go on in life and not repeat the past many of them have higher goals than for their children just to live in an orphanage. They want to move on in their life and go onto college or trade schools and make something special of their lives.",
        "So what the help I’ve ever one we are hoping to get this message out all over the world so that these kids can be safe, have food, nutrition, and everything else like freshwater soap, toothpaste, toothbrush, school, tuition, school uniform uniforms, a safe place to be at night a place that they can eat that they don’t have to be out in the down, pouring weather?",
        "Again, I’m asking you all to pitch in to please help KIDS HOPE UGANDA ORPHANAGE BE ABLE TO PURCHASE LAND.",
        "I ASK IN THE LORD‘S NAME THAT THIS REACHES AS MANY PEOPLE AS IT NEEDS TO TO FULFILL OUR GOAL AND HELP THESE CHILDREN, AMEN"
    ],
    "category": "Children & Family",
    "goal": 10000,
    "raised": 5736,
    "donors": 299,
    "hearts": 0,
    "daysLeft": -1,
    "createdAt": "2026-06-26T21:06:19.000-05:00",
    "organizer": {
        "name": "Tami Marie Easton Young",
        "location": "Missoula, MT",
        "avatar": importedCampaignImage(kidsHopeOrganizerAsset)
    },
    "verified": false,
    "status": "active",
    "recentDonors": [
        {
            "name": "Lara EL HACHIMI",
            "amount": 5,
            "timeAgo": "2026-11-02T20:10:21.000-06:00"
        },
        {
            "name": "Hannah Xu",
            "amount": 10,
            "timeAgo": "2026-11-02T17:05:45.000-06:00"
        },
        {
            "name": "Bless the Holy Catholic Church Pray to the Lord God and you shall be saved",
            "amount": 6,
            "timeAgo": "2026-11-02T16:50:45.000-06:00"
        },
        {
            "name": "Xio A",
            "amount": 5,
            "timeAgo": "2026-11-02T15:54:43.000-06:00"
        },
        {
            "name": "Anonymous",
            "amount": 6,
            "timeAgo": "2026-11-02T14:33:05.000-06:00",
            "anonymous": true
        },
        {
            "name": "Anonymous",
            "amount": 25,
            "timeAgo": "2026-10-31T23:20:20.000-05:00",
            "anonymous": true
        },
        {
            "name": "Anonymous",
            "amount": 17,
            "timeAgo": "2026-10-30T17:35:24.000-05:00",
            "anonymous": true
        }
    ],
    "updates": [],
    "coverImage": importedCampaignImage(kidsHopeCoverAsset),
    "gallery": [
        importedCampaignImage(kidsHopeCoverAsset),
        importedCampaignImage(kidsHopeOneAsset),
        importedCampaignImage(kidsHopeTwoAsset)
    ],
    "storyImages": [
        importedCampaignImage(kidsHopeOneAsset),
        importedCampaignImage(kidsHopeTwoAsset)
    ]
},
  {
    id: "help-me-walk-again-urgent-spinal-cord-foot-surgery-fund",
    lang: "en",
    title: "Help Me Walk Again: Urgent Spinal Cord & Foot Surgery Fund",
    excerpt: "Help Nasiru with the surgery, treatment, medication and rehabilitation described in his appeal after a spinal cord condition left him unable to walk.",
    story: [
      "Urgent medical appeal: Help me fight severe spinal cord injury and regain my ability to walk again.",
      "I am a 35-year-old man whose life changed suddenly after waking up unable to walk. I now live with a serious spinal cord condition and need urgent surgery, treatment, medication, and rehabilitation.",
      "The medical costs are far beyond what my family can afford. Your support can give me hope, relief from pain, and a chance to recover my independence.",
      "Every donation, no matter how small, brings me closer to the life-saving care I desperately need. Please help and share my story."
    ],
    category: "Health",
    coverImage: importedCampaignImage(walkAgainCoverAsset),
    gallery: [importedCampaignImage(walkAgainCoverAsset)],
    goal: 15000,
    raised: 2370,
    donors: 22,
    hearts: 0,
    daysLeft: -1,
    organizer: {
      name: "Nasiru abdulrahaman ajayi",
      avatar: "/images/heart-united-symbol.png",
      location: "Location not specified"
    },
    verified: false,
    status: "active",
    // The owner requested removal of the imported donor list; source snapshot remains documented.
    recentDonors: [],
    updates: []
  },
  {
    id: "please-donate-for-lillys-treatment",
    lang: "en",
    title: "Please help Lilly fight skin cancer",
    excerpt: "Help Lilly's family with the treatment and medical expenses described in her mother's appeal.",
    story: [
      "My name is Louise Obrian, and Lilly is my daughter. She is going through one of the hardest moments of her life. Lilly has been diagnosed with skin cancer, and every single day brings new challenges, new fear and new uncertainty for our family.",
      "I never imagined I would have to ask strangers for help. As a mother, asking is not easy. But right now, I simply cannot carry this alone.",
      "Lilly's treatment and medical expenses have become more than we can manage. Every appointment, every bandage, every step of care costs money we no longer have — and without it, my daughter cannot keep receiving the care her body needs.",
      "The photo on this page is our reality. The pain on Lilly's skin is something she lives with every hour. What hurts me just as much is the fear that her treatment could stop because the bills cannot be paid.",
      "I am asking you from the bottom of my heart: please help my little girl with a donation toward her treatment. Even a small gift makes a real difference and helps her take another step forward.",
      "If you are unable to donate, please share Lilly's story with your friends and family. One share can reach the person who is able to help today.",
      "Your kindness, your prayers and your support mean more to us than words can ever express. Please don't scroll past my daughter's story.",
      "No donation is too small. Every contribution gives Lilly hope — and hope is what keeps her fighting.",
      "Thank you to everyone who takes the time to read, share or support. ❤️",
      "— Louise Obrian, Lilly's mom"
    ],
    category: "Health",
    coverImage: importedCampaignImage(lillyCoverAsset),
    gallery: [importedCampaignImage(lillyCoverAsset)],
    goal: 23000,
    raised: 1930,
    donors: 27,
    hearts: 0,
    daysLeft: -1,
    organizer: {
      name: "Louise Obrian",
      avatar: "/images/heart-united-symbol.png",
      location: "United States"
    },
    beneficiary: { name: "Lilly", relationship: "Daughter" },
    verified: false,
    status: "active",
    featured: true,
    // Source-displayed rows; absolute dates unavailable, so do not imply fresh activity.
    recentDonors: [
      { name: "Anonymous", amount: 50, anonymous: true, timeAgo: "" },
      { name: "Hannah Whitfield", amount: 25, message: "Stay strong, Lilly.", timeAgo: "" },
      { name: "Marcus Bell", amount: 100, timeAgo: "" },
      { name: "Anonymous", amount: 20, anonymous: true, timeAgo: "" },
      { name: "Grace Donovan", amount: 75, message: "Praying for your healing.", timeAgo: "" },
      { name: "Elena Ruiz", amount: 30, timeAgo: "" }
    ],
    updates: []
  },
{
  "id": "4tjb7-ayudemos-a-adrian",
  "lang": "es",
  "title": "Salvemos el Hígado de Adrian ‼️",
  "excerpt": "Ayuda a Adrian a cubrir su medicamento Exjade y sus controles médicos para tratar la deficiencia de piruvato de quinasa y la sobrecarga de hierro.",
  "story": [
    "Adrian, un guerrero incansable que día a día nos enseña el verdadero significado de la fortaleza.",
    "Adrian vive con Deficiencia de Piruvato de Quinasa, una condición médica compleja y poco común que desencadena anemias crónicas degenerativas. Debido a este padecimiento, su cuerpo sufre constantemente, enfrentando una peligrosa sobrecarga de hierro que amenaza directamente a sus órganos más vitales: su corazón y su hígado.",
    "Para mantener sus órganos a salvo y estabilizar su salud, Adrian depende de un tratamiento diario estricto con el medicamento Exjade, además de una serie de exámenes médicos de control constantes y rigurosos.",
    "El Gran Desafío",
    "El amor y las ganas de vivir de Adrian son inmensos, pero el costo de su tratamiento también lo es. Solo el medicamento mensual supera los Q17,320 (aproximadamente $2,250 USD), una cifra que se vuelve un muro gigante y un peso abrumador para su familia mes tras mes. Ademas de ser un medicamento que debe tomar de por vida.",
    "A pesar de las dificultades y de lo cuesta arriba que se vuelve el camino, no nos rendimos. Por eso hemos creado esta campaña:",
    "Porque creemos en la solidaridad, en los milagros compartidos y en el poder de una comunidad unida.",
    "¿Cómo Puedes Ayudarnos?",
    "Cada donación, sin importar el tamaño, es un respiro para Adrian. Es un día más de tranquilidad, una dosis de su medicamento y una oportunidad de seguir adelante con una mejor calidad de vida.",
    "Dona: Cualquier cantidad nos acerca a la meta y alivia una gran carga médica.",
    "Comparte: Si no puedes donar en este momento, compartir el enlace de esta campaña con tus amigos, familiares y grupos de WhatsApp, Facebook y redes sociales nos ayuda a llegar a más corazones generosos.",
    "De todo corazón, les agradecemos profundamente su apoyo, sus oraciones y su inmensa bondad. Gracias por ser parte de la historia de esperanza de Adrian y por no dejarlo solo en esta batalla.",
    "¡Dios les bendiga enormemente!"
  ],
  "category": "Health",
  "coverImage": importedCampaignImage(adrianCoverAsset),
  "gallery": [
    importedCampaignImage(adrianCoverAsset)
  ],
  "goal": 35000,
  "raised": 15961,
  "donors": 581,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2025-09-05T20:31:45.000-05:00",
  "organizer": {
    "name": "Luis Gonzalez",
    "avatar": importedCampaignImage(adrianOrganizerAsset),
    "location": "Kansas City, MO"
  },
  "beneficiary": {
    "name": "Adrian"
  },
  "verified": false,
  "status": "active",
  "featured": true,
  "recentDonors": [
    {
      "name": "Anonymous",
      "amount": 10,
      "timeAgo": "2026-10-31T21:22:58.000-05:00",
      "anonymous": true
    },
    {
      "name": "Pedro Vargas",
      "amount": 25,
      "timeAgo": "2026-10-31T21:06:54.000-05:00",
      "anonymous": false
    },
    {
      "name": "Raúl Hernández",
      "amount": 5,
      "timeAgo": "2026-10-31T21:01:37.000-05:00",
      "anonymous": false
    },
    {
      "name": "Anonymous",
      "amount": 10,
      "timeAgo": "2026-10-31T20:59:45.000-05:00",
      "anonymous": true
    },
    {
      "name": "Jakelin Mora",
      "amount": 10,
      "timeAgo": "2026-10-31T20:44:15.000-05:00",
      "anonymous": false
    },
    {
      "name": "Noelia Perez",
      "amount": 5,
      "timeAgo": "2026-10-31T20:21:33.000-05:00",
      "anonymous": false
    },
    {
      "name": "Anonymous",
      "amount": 5,
      "timeAgo": "2026-10-31T19:56:09.000-05:00",
      "anonymous": true
    },
    {
      "name": "Luis alfredo Cervantes cardona",
      "amount": 5,
      "timeAgo": "2026-10-31T19:02:27.000-05:00",
      "anonymous": false
    },
    {
      "name": "Kevin Moscoso",
      "amount": 10,
      "timeAgo": "2026-10-31T18:53:17.000-05:00",
      "anonymous": false
    },
    {
      "name": "Angela Salas",
      "amount": 5,
      "timeAgo": "2026-10-31T18:24:44.000-05:00",
      "anonymous": false
    },
    {
      "name": "Baruch Reyes",
      "amount": 5,
      "timeAgo": "2026-10-31T17:56:27.000-05:00",
      "anonymous": false
    },
    {
      "name": "Marco Tenorio Guayanay",
      "amount": 11,
      "timeAgo": "2026-10-31T17:22:06.000-05:00",
      "anonymous": false
    },
    {
      "name": "Anonymous",
      "amount": 5,
      "timeAgo": "2026-10-31T16:36:15.000-05:00",
      "anonymous": true
    },
    {
      "name": "Justin Valdez",
      "amount": 26,
      "timeAgo": "2026-10-31T16:14:10.000-05:00",
      "anonymous": false
    },
    {
      "name": "Anonymous",
      "amount": 9,
      "timeAgo": "2026-10-31T16:13:42.000-05:00",
      "anonymous": true
    },
    {
      "name": "Jose Luis Chang",
      "amount": 5,
      "timeAgo": "2026-10-31T15:21:06.000-05:00",
      "anonymous": false
    },
    {
      "name": "Anonymous",
      "amount": 10,
      "timeAgo": "2026-10-31T14:36:39.000-05:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 11,
      "timeAgo": "2026-10-31T13:35:11.000-05:00",
      "anonymous": true
    },
    {
      "name": "Cristobal De la rosa",
      "amount": 25,
      "timeAgo": "2026-10-31T13:14:29.000-05:00",
      "anonymous": false
    },
    {
      "name": "Bryan Gatica",
      "amount": 25,
      "timeAgo": "2026-10-31T12:37:24.000-05:00",
      "anonymous": false
    }
  ],
  "updates": []
},
  {
    id: "help-louis-get-treatment-and-keep-a-home",
    lang: "en",
    category: "Health",
    status: "active",
    verified: false,
    featured: true,
    title: "Help Louis Get Treatment and Keep a Place to Call Home",
    excerpt: "Louis is asking for help with treatment and rent while living with generalized dystonia. Your support can help make the next step possible.",
    story: [
      "Imagine needing treatment while also wondering how you will pay the rent. Trying to care for your health while the everyday costs of living keep coming. Having to reach out to people you have never met and ask for help.",
      "This is the situation Louis describes.",
      "Through the Dystonia diary account, Louis shares that they live with generalized dystonia and live alone. In a public appeal, Louis explains that they have spent considerable time in hospital and are struggling to afford treatment and a place to stay.",
      "Behind the videos is a person asking for support with two basic needs: access to care and somewhere to live.",
      "A person seeking treatment still has rent to think about. There still needs to be somewhere to come home to, rest, and manage the next day. No one should have to carry all of these worries without support.",
      "You may only be able to give a small amount. That contribution still helps move the campaign forward. When many people give what is manageable for them, their donations can add up to meaningful support.",
      "If you can, please contribute an amount that feels right for you. Your donation can help this campaign move closer to its goal and support Louis's efforts to access treatment.",
      "If donating is not possible today, sharing the campaign can help it reach someone who is able to contribute.",
      "Louis has already taken the difficult step of asking for help. Together, we can respond with compassion and practical support.",
      "Please donate or share to help Louis move forward."
    ],
    coverImage: importedCampaignImage(louisCoverAsset),
    gallery: [importedCampaignImage(louisCoverAsset)],
    goal: 10000,
    raised: 1300,
    donors: 49,
    hearts: 0,
    daysLeft: -1,
    organizer: {
      name: "Beatrice Lazzarini",
      avatar: "/images/heart-united-symbol.png",
      location: "United States"
    },
    beneficiary: { name: "Louis" },
    // PayPal public snapshot in EUR, converted at the campaign's EUR/USD 1.1172 rate.
    // Original EUR 1 contribution omitted at the owner's request; totals stay intact.
    recentDonors: [
      { name: "Anonymous", amount: 22.34, timeAgo: "2026-10-30T23:30:41.000Z", anonymous: true },
      { name: "Anonymous", amount: 22.34, timeAgo: "2026-10-30T14:25:30.000Z", anonymous: true },
      { name: "Anonymous", amount: 22.34, timeAgo: "2026-10-30T07:25:53.000Z", anonymous: true },
      { name: "Anonymous", amount: 11.17, timeAgo: "2026-10-28T18:35:48.000Z", anonymous: true },
      { name: "Hiểu Nguyễn", amount: 5.59, timeAgo: "2026-10-28T05:01:59.000Z", anonymous: false },
      { name: "Anonymous", amount: 5.59, timeAgo: "2026-10-25T23:00:39.000Z", anonymous: true },
      { name: "Lukas Gneiding", amount: 11.17, timeAgo: "2026-10-25T07:47:53.000Z", anonymous: false },
      { name: "Anonymous", amount: 11.17, timeAgo: "2026-10-25T01:45:53.000Z", anonymous: true },
      { name: "Hiểu Nguyễn", amount: 5.59, timeAgo: "2026-10-25T01:20:10.000Z", anonymous: false }
    ],
    updates: []
  },
  // GoFundMe source snapshot; raised total follows the owner's USD override.
  {
    id: "jessicas-journey-to-restore-her-dignity",
    title: "Jessica's Journey to Restore Her Dignity",
    excerpt: "Help Jessica access reconstructive surgery, physician consultations and dental restoration after 16 years living with Parry Romberg syndrome.",
    story: [
      "I have lived with Parry Romberg syndrome for 16 years, and it has changed my life in ways that are hard to put into words. The condition has caused severe disfigurement on my face, along with pain, pressure, and sensitivity on the left side. I have also lived with debilitating depression and anxiety connected to this, but the emotional damage has often been even harder than the physical pain.",
      "Simple everyday things that many people take for granted have become incredibly difficult for me. Going to the grocery store, attending my children’s school activities, or even going to the hair salon can feel overwhelming. I have had to endure stares, laughter, and judgment from others, and those moments stay with me. One recent dental appointment was especially painful. I was made to feel uncomfortable and ashamed of my appearance, and I left in tears.",
      "This fundraiser is not about trying to become someone else. I am asking for help because I want my face back, my dignity back, and a chance to feel hope and happiness again.",
      "Donations will help me pay for visits and consultations with surgical physicians, recommended surgery, and dental restorations, including extractions and dentures. These are the next steps I need, and any support would help me move forward.",
      "If you are able to give, thank you from the bottom of my heart. If you cannot donate, sharing my fundraiser would also mean so much to me. Your support would help me feel less alone and bring me closer to the care I need."
    ],
    category: "Health",
    coverImage: importedCampaignImage(jessicaCoverAsset),
    gallery: [importedCampaignImage(jessicaCoverAsset)],
    goal: 9000,
    raised: 4800,
    donors: 144,
    hearts: 0,
    daysLeft: -1,
    createdAt: "2026-09-12T10:22:27.000-05:00",
    organizer: {
      name: "Jessica Lam",
      avatar: importedCampaignImage(jessicaOrganizerAsset),
      location: "Davenport, IA"
    },
    verified: false,
    status: "active",
    recentDonors: [
      { name: "Amy Mosher", amount: 20, timeAgo: "2026-10-30T04:23:31.000-05:00", anonymous: false },
      { name: "Luan Nguyen", amount: 5, timeAgo: "2026-10-30T03:53:42.000-05:00", anonymous: false },
      { name: "God Loves You", amount: 15, timeAgo: "2026-10-29T18:45:53.000-05:00", anonymous: false },
      { name: "Marcy Taylor", amount: 10, timeAgo: "2026-10-29T17:17:19.000-05:00", anonymous: false },
      { name: "Justin Sethi", amount: 5, timeAgo: "2026-10-29T13:04:00.000-05:00", anonymous: false },
      { name: "Tommy Baker", amount: 26, timeAgo: "2026-10-29T09:12:27.000-05:00", anonymous: false },
      { name: "Anonymous", amount: 25, timeAgo: "2026-10-29T07:49:08.000-05:00", anonymous: true }
    ]
  },
  // Chuffed 204821 source snapshot; owner-supplied campaign and organizer photo.
{
  "id": "help-me-recover-from-tragedy-and-rebuild-my-life",
  "title": "Help me recover from Tragedy and rebuild my life .",
  "excerpt": "Help single father Zach Gulini cover medical treatment, rehabilitation and basic living costs after a serious accident and a pharyngeal cancer diagnosis.",
  "story": [
    "My life changed suddenly after I was involved in a serious accident that left me with fractures in both legs and one arm. I was rushed to the hospital, where I began treatment and recovery.",
    "During this difficult time, doctors also discovered that I had pharyngeal cancer. This unexpected diagnosis added another layer to an already overwhelming situation, and I am now undergoing ongoing treatment for both my injuries and cancer.",
    "At first, I was able to manage some of the medical expenses on my own. However, as time passed, the cost of treatment, medication, and daily living became too much for me to handle. I am a single father, and being unable to work has made it extremely difficult to support both my health needs and my family.",
    "This journey has been physically and emotionally exhausting. Beyond the pain and uncertainty, my biggest concern is being there for my son and ensuring he has the support he needs. I am committed to continuing treatment and doing everything I can to recover, but I cannot do it alone.",
    "I am humbly asking for support to help cover medical expenses, rehabilitation, and basic living costs during this time. Any contribution, no matter how small, will make a meaningful difference. Your support will help me continue fighting and give me hope to rebuild my life and be there for my child. Thank you for your kindness, generosity, and support."
  ],
  "category": "Health",
  "coverImage": importedCampaignImage(tragedyRecoveryAsset),
  "gallery": [
    importedCampaignImage(tragedyRecoveryAsset),
    importedCampaignImage(zachHospitalGalleryAsset)
  ],
  "goal": 20000,
  "raised": 6179.91,
  "donors": 202,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2026-10-03T12:12:00Z",
  "organizer": {
    "name": "Zach Gulini",
    "avatar": importedCampaignImage(tragedyRecoveryAsset),
    "location": "United States"
  },
  "verified": false,
  "status": "active",
  // Owner-supplied source screenshot; relative labels lack a dated capture.
  "recentDonors": [
    { "name": "Anonymous", "amount": 5, "timeAgo": "Date unavailable", "anonymous": true },
    { "name": "Anonymous", "amount": 10, "timeAgo": "Date unavailable", "anonymous": true },
    { "name": "Eric Ramirez", "amount": 11, "timeAgo": "Date unavailable", "anonymous": false },
    { "name": "Nia Fuller", "amount": 10, "timeAgo": "Date unavailable", "anonymous": false },
    { "name": "Anonymous", "amount": 10, "timeAgo": "Date unavailable", "anonymous": true },
    { "name": "Nicole Johnson", "amount": 10, "timeAgo": "Date unavailable", "anonymous": false },
    { "name": "Shelby Wells", "amount": 50, "timeAgo": "Date unavailable", "anonymous": false },
    { "name": "Brandon Danzy", "amount": 20, "timeAgo": "Date unavailable", "anonymous": false }
  ]
},
  // October 31 source snapshots; owner-selected raised totals.
  // Mum: GBP converted at 1.3399 USD per GBP (2026-10-30, Frankfurter).
{
  "id": "support-venus-battle-with-leukemia",
  "title": "Support Venus' Journey with Leukemia",
  "excerpt": "Help Venus cover transportation, groceries and everyday essentials while living with chronic myeloid leukemia.",
  "story": [
    "Last year, I was diagnosed with chronic myeloid leukemia at 24. Since then, my world has completely changed. I take a daily pill called Iclusig (it’s a tyrosine kinase inhibitor) to keep the cancer under control, but the side effects make holding a steady job difficult. Right now, I live with my mom (who’s also a cancer warrior!) and my siblings, as we all navigate this new normal together.",
    "My mom has been my rock, but she’s also dealing with her own battles, including fibromyalgia, which makes it tough for her to drive or run errands. Between doctor’s appointments, treatments, and just getting groceries, transportation is one of our biggest challenges. Some extra help with car repairs and occasional Lyft rides would take so much pressure off her and our family.",
    "One of the things that’s kept me grounded is sharing my life on TikTok. I’ve been posting videos of my skincare routines, cooking, making coffee, and just trying to focus on little joys. Connecting with people online has been incredible; it’s given me a safe space, and the support from my community means so much more than you know. I’m even planning giveaways soon, with iced coffee mugs, hot coffee mugs, tea, fuzzy robes, and other self-care goodies, because we all deserve a little comfort.",
    "This GoFundMe will help with essentials like groceries, coffee (a non-negotiable, honestly), transportation, car repairs, thank you’s for my growing community, and other things i may need while i’m navigating my new normal with cancer. Anything you can give, whether it’s donating or just sharing this page, means so much. I’ve met so many kind people on this journey so far, and I appreciate everyone’s support so much more than you know. Thank you so much for being part of this journey with me.",
    "With love and gratitude,",
    "Venus"
  ],
  "category": "Health",
  "coverImage": importedCampaignImage(venus_coverAsset),
  "gallery": [
    importedCampaignImage(venus_coverAsset)
  ],
  "goal": 50000,
  "raised": 25550,
  "donors": 2853,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2024-11-23T14:44:05.000-06:00",
  "organizer": {
    "name": "Ariana Jones",
    "avatar": "/images/heart-united-symbol.png",
    "location": "Buckeye, AZ"
  },
  "verified": false,
  "status": "active",
  "recentDonors": [
    {
      "name": "Anonymous",
      "amount": 11,
      "timeAgo": "2026-10-29T16:05:33.000-05:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 5,
      "timeAgo": "2026-10-28T11:34:38.000-05:00",
      "anonymous": true
    },
    {
      "name": "Revelino Drenthe",
      "amount": 5,
      "timeAgo": "2026-10-26T17:53:46.000-05:00",
      "anonymous": false
    },
    {
      "name": "Esme Foley",
      "amount": 5,
      "timeAgo": "2026-10-26T02:31:38.000-05:00",
      "anonymous": false
    },
    {
      "name": "Anonymous",
      "amount": 6,
      "timeAgo": "2026-10-24T18:38:45.000-05:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 5,
      "timeAgo": "2026-10-24T15:33:46.000-05:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 5,
      "timeAgo": "2026-10-24T06:34:06.000-05:00",
      "anonymous": true
    }
  ],
  "featured": true
},
{
  "id": "8p3y5q-help-mohammed-and-his-family",
  "title": "Help mohammed and his family",
  "excerpt": "Help Mohammed and his family access food, clean water and medicine while they are sick.",
  "story": [
    "this go fund me is for Mohammed and his family who needs food and water. Him and his family are sick and also need money for medicine."
  ],
  "category": "Children & Family",
  "coverImage": importedCampaignImage(mohammed_coverAsset),
  "gallery": [
    importedCampaignImage(mohammed_coverAsset),
    importedCampaignImage(mohammed_1Asset),
    importedCampaignImage(mohammed_2Asset),
    importedCampaignImage(mohammed_3Asset)
  ],
  "goal": 22000,
  "raised": 12720,
  "donors": 1295,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2025-09-08T16:05:02.000-05:00",
  "organizer": {
    "name": "Olivia Sluder",
    "avatar": "/images/heart-united-symbol.png",
    "location": "Belen, NM"
  },
  "verified": false,
  "status": "active",
  "recentDonors": [
    {
      "name": "Nestor Soriano",
      "amount": 10,
      "timeAgo": "2026-10-30T19:48:15.000-05:00",
      "anonymous": false
    },
    {
      "name": "Anonymous",
      "amount": 5,
      "timeAgo": "2026-10-30T19:47:07.000-05:00",
      "anonymous": true
    },
    {
      "name": "Samira Gbali",
      "amount": 10,
      "timeAgo": "2026-10-30T19:17:21.000-05:00",
      "anonymous": false
    },
    {
      "name": "Muntazir Mahdi",
      "amount": 10,
      "timeAgo": "2026-10-30T18:56:48.000-05:00",
      "anonymous": false
    },
    {
      "name": "Anonymous",
      "amount": 6,
      "timeAgo": "2026-10-30T18:43:36.000-05:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 25,
      "timeAgo": "2026-10-30T18:18:14.000-05:00",
      "anonymous": true
    },
    {
      "name": "Anonymous",
      "amount": 13,
      "timeAgo": "2026-10-30T18:17:54.000-05:00",
      "anonymous": true
    }
  ],
  "featured": true,
  "storyImages": [
    importedCampaignImage(mohammed_1Asset),
    importedCampaignImage(mohammed_2Asset)
  ]
},
{
  "id": "i-paused-my-dream-to-save-my-mums-life",
  "title": "I Left My UK Degree Behind to Keep My Mum Alive",
  "excerpt": "Help Kehinde’s mum access kidney treatment, dialysis and a transplant after Kehinde used her degree savings to support her care.",
  "story": [
    "My mum is currently living with kidney failure and depends on dialysis multiple times every week just to stay alive.",
    "Doctors have made it clear that dialysis is not a long-term solution. A kidney transplant is now her best and only real chance at survival and recovery.",
    "For over a year, our lives have completely changed around trying to keep her alive.",
    "I used the savings I had set aside for my UK master’s degree at the University of Dundee to pay for her treatment and dialysis, and eventually had to leave the UK and return home to care for her full-time.",
    "Right now I am not only her daughter, but also her primary caregiver, doing everything I can to keep her stable while we continue preparing for transplant.",
    "The support we’ve received so far has genuinely kept us going, and I’m deeply grateful to everyone who has donated, shared our story or prayed for us.",
    "However, part of the funds raised have already gone into ongoing dialysis sessions, medications, hospital bills, tests and treatment over the past year while we continue trying to reach transplant stage.",
    "I am deeply grateful for every donation received. These costs have been unavoidable as we continue working towards her kidney transplant thereby reducing the funds currently available for the procedure. Our £25,000 fundraising target reflects the estimated cost of her transplant journey, including ongoing treatment, transplant preparation, surgery and recovery.",
    "We still need your help to cover these medical costs and give my mum the best possible chance of receiving the treatment she needs. Every donation, no matter how small, brings us one step closer.",
    "Thank you for your support."
  ],
  "category": "Health",
  "coverImage": importedCampaignImage(mum_coverAsset),
  "gallery": [
    importedCampaignImage(mum_coverAsset)
  ],
  "goal": 33498,
  "raised": 12490,
  "donors": 1456,
  "hearts": 0,
  "daysLeft": -1,
  "createdAt": "2025-10-20T14:49:40.000-05:00",
  "organizer": {
    "name": "Kehinde Oseru",
    "avatar": "/images/heart-united-symbol.png",
    "location": "England"
  },
  "verified": false,
  "status": "active",
  "recentDonors": [
    {
      "name": "Anonymous",
      "amount": 13.4,
      "timeAgo": "2026-10-30T19:48:12.000-05:00",
      "anonymous": true
    },
    {
      "name": "Emmanuel Oyedeji",
      "amount": 6.7,
      "timeAgo": "2026-10-30T19:47:13.000-05:00",
      "anonymous": false
    },
    {
      "name": "Anonymous",
      "amount": 13.4,
      "timeAgo": "2026-10-30T19:30:20.000-05:00",
      "anonymous": true
    },
    {
      "name": "Hilda Ogiakha",
      "amount": 33.5,
      "timeAgo": "2026-10-30T19:27:01.000-05:00",
      "anonymous": false
    },
    {
      "name": "Anonymous",
      "amount": 13.4,
      "timeAgo": "2026-10-30T18:51:53.000-05:00",
      "anonymous": true
    },
    {
      "name": "Janet Njoki",
      "amount": 6.7,
      "timeAgo": "2026-10-30T18:17:38.000-05:00",
      "anonymous": false
    },
    {
      "name": "Anonymous",
      "amount": 6.7,
      "timeAgo": "2026-10-30T18:09:14.000-05:00",
      "anonymous": true
    }
  ],
  "featured": true
},
  // GoFundMe source snapshots; raised amounts follow owner overrides where requested.
  {
    "id": "help-replace-my-prosthetic-leg-before-more-complications",
    "title": "Help Replace My Prosthetic Leg Before More Complications",
    "story": [
      "Please Help Me Protect the Life I Fought So Hard to Rebuild",
      "I never thought I would have to ask for help with something as important as being able to walk safely.",
      "I am raising funds to get a new prosthetic leg because the one I have now no longer fits or provides the support my body needs. I am on my feet constantly, and continuing to use a prosthetic that is no longer properly fitting has caused increasing pain and physical complications.",
      "And I know firsthand how serious those complications can become.",
      "Few Years ago, complications with my limb became so severe that I needed emergency surgery from wearing an old prosthesis. I spent months in the hospital, and ultimately, I lost more of my limb. That experience changed my life forever. I fought incredibly hard to recover, rebuild my independence, and learn how to move forward.",
      "Today, I am scared of having to go through that again.",
      "My current prosthetic is affecting the way I walk, my comfort, and my ability to function day to day. I was supposed to get a new leg back in October 2025. I don’t want to wait until the situation becomes another emergency. I want to be proactive about my health and get the prosthetic I need while I still have the opportunity to prevent further complications.",
      "A new prosthetic isn’t a luxury for me. It is a tool that allows me to work, move safely, stay independent, and continue living the life I fought so hard to have.",
      "I am a survivor, a caregiver, an athlete, a mentor, a model, and an advocate for people living with disabilities. I have worked hard to build a life where my disability doesn’t define what I am capable of. But right now, I need support to keep moving forward.",
      "Asking for help is not easy for me. I have survived things I never imagined I would survive, and I’ve learned that sometimes strength means allowing other people to stand beside you.",
      "If you are able to donate, any amount truly helps. If you cannot donate, sharing my fundraiser may be just as powerful. You never know who might see my story, share it with someone else, or help me reach my goal.",
      "I am not asking people to feel sorry for me.",
      "I am asking for the chance to keep moving forward.",
      "I survived losing my leg. I survived starting over. And now I am fighting to protect the independence and life I worked so hard to rebuild.",
      "Thank you for reading my story, believing in me, and helping me take this next step literally and figuratively. ❤️"
    ],
    "goal": 10000,
    "raised": 4350,
    "donors": 89,
    "createdAt": "2026-09-07",
    "organizer": {
      "name": "Jas C",
      "location": "Middleton, MA",
      "avatar": importedCampaignImage(prosthetic_leg_organizerAsset)
    },
    "recentDonors": [
      {
        "name": "Anonymous",
        "amount": 17,
        "timeAgo": "2026-10-22T15:02:42.000-05:00",
        "anonymous": true
      },
      {
        "name": "Joyce Nzongo",
        "amount": 6,
        "timeAgo": "2026-10-22T08:34:36.000-05:00"
      },
      {
        "name": "Anonymous",
        "amount": 28,
        "timeAgo": "2026-10-22T08:23:19.000-05:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 5,
        "timeAgo": "2026-10-22T07:59:16.000-05:00",
        "anonymous": true
      },
      {
        "name": "sarah allison",
        "amount": 66,
        "timeAgo": "2026-10-20T17:40:12.000-05:00"
      },
      {
        "name": "Tasnia Hussain",
        "amount": 13,
        "timeAgo": "2026-10-20T16:49:56.000-05:00"
      },
      {
        "name": "Anonymous",
        "amount": 6,
        "timeAgo": "2026-10-20T16:37:17.000-05:00",
        "anonymous": true
      }
    ],
    "excerpt": "Help Jas replace an ill-fitting prosthetic leg to reduce pain, prevent further complications and protect independence.",
    "category": "Health",
    "coverImage": importedCampaignImage(prosthetic_leg_coverAsset),
    "gallery": [
      importedCampaignImage(prosthetic_leg_coverAsset),
      importedCampaignImage(prosthetic_leg_1Asset),
      importedCampaignImage(prosthetic_leg_2Asset)
    ],
    "hearts": 0,
    "daysLeft": -1,
    "verified": false,
    "status": "active",
    "storyImages": [
      importedCampaignImage(prosthetic_leg_1Asset),
      importedCampaignImage(prosthetic_leg_2Asset)
    ]
  },
  {
    "id": "support-talias-healing-journey-after-the-accident",
    "title": "Support Talia’s Healing Journey After the Accident",
    "story": [
      "Help Talia Heal: My Road to Recovery ❤️",
      "Hi everyone, my name is Talia, and asking for help has never been easy for me. But right now, I’m facing something I simply can’t navigate on my own.",
      "A few days ago, my life changed in an instant. A devastating accident left me with severe burns to my face and body, and I’m currently hospitalized facing a long and uncertain road to recovery.",
      "After overcoming so many challenges, I was finally finding my footing again. I had started a new job, was rebuilding my financial stability, and was looking forward to a fresh chapter in my life. Unfortunately, everything came to an unexpected halt.",
      "With no clear timeline for when I’ll be able to return to work, I’m now facing the reality of trying to maintain my home, pay bills, and cover everyday necessities while focusing on healing.",
      "I’m beyond grateful for my family and their support, but I know this journey won’t be easy, and I don’t want the financial burden to fall entirely on them.",
      "So today, I’m putting my pride aside and asking for a little help.",
      "Whether you’re able to donate, share my story, or simply keep me in your prayers, every gesture means more than you know.",
      "I’m determined to heal, rebuild, and come back stronger. I just need a little help getting there.",
      "Thank you from the bottom of my heart. ❤️",
      "With love and gratitude,",
      "Talia"
    ],
    "goal": 10000,
    "raised": 4320,
    "donors": 170,
    "createdAt": "2026-10-12",
    "organizer": {
      "name": "Talia Wilson",
      "location": "Morrow, GA",
      "avatar": importedCampaignImage(talia_organizerAsset)
    },
    "recentDonors": [
      {
        "name": "Destinee Abram",
        "amount": 100,
        "timeAgo": "2026-10-21T06:57:13.000-05:00"
      },
      {
        "name": "Emily Hagwood",
        "amount": 40,
        "timeAgo": "2026-10-20T23:22:28.000-05:00"
      },
      {
        "name": "Cassidy Painter",
        "amount": 50,
        "timeAgo": "2026-10-20T17:59:36.000-05:00"
      },
      {
        "name": "Darlene Harris",
        "amount": 40,
        "timeAgo": "2026-10-20T11:01:22.000-05:00"
      },
      {
        "name": "Anonymous",
        "amount": 100,
        "timeAgo": "2026-10-20T09:19:55.000-05:00",
        "anonymous": true
      },
      {
        "name": "Brittany Gibbs",
        "amount": 50,
        "timeAgo": "2026-10-19T09:27:55.000-05:00"
      },
      {
        "name": "B Alexis",
        "amount": 20,
        "timeAgo": "2026-10-19T09:00:25.000-05:00"
      }
    ],
    "excerpt": "Support Talia’s recovery after an accident, helping cover bills, housing and everyday necessities while she heals.",
    "category": "Health",
    "coverImage": importedCampaignImage(talia_coverAsset),
    "gallery": [
      importedCampaignImage(talia_coverAsset),
      importedCampaignImage(talia_1Asset),
      importedCampaignImage(talia_2Asset),
      importedCampaignImage(talia_3Asset),
      importedCampaignImage(talia_4Asset),
      importedCampaignImage(talia_5Asset)
    ],
    "hearts": 0,
    "daysLeft": -1,
    "verified": false,
    "status": "active",
    "storyImages": [
      importedCampaignImage(talia_1Asset),
      importedCampaignImage(talia_2Asset)
    ]
  },
  // Source snapshots imported October 23, 2026. ISO donor timestamps are preserved.
  // -1 means no published deadline; hearts remain zero without source evidence.
  {
    "id": "support-andrew-through-treatment-gkw4a",
    "title": "Support Andrew Through Cancer Treatments",
    "excerpt": "Andrew, 29, is facing cancer again. Help cover treatment, medical bills, everyday expenses and lost income while he focuses on healing.",
    "story": [
      "My name is Andrew, I'm 29 years old, and I am raising funds as I face cancer once again.",
      "In December 2025, I was rushed to the hospital with severe abdominal pain. What doctors believed was a ruptured appendix turned into a cancer diagnosis. I underwent emergency surgery, followed by a right hemicolectomy and HIPEC chemotherapy to treat my appendiceal cancer.",
      "For a while, I believed I had made it through the hardest part. Unfortunately, in August 2026, testing and surgery confirmed that the cancer had returned. I was diagnosed with Stage 4 metastatic appendiceal adenocarcinoma and peritoneal carcinoma, with cancer found on the surface of my liver and in other areas of my abdomen.",
      "I am now preparing for approximately six months of IV chemotherapy, followed by another major surgery and additional treatment. Because of treatment, appointments, recovery, and medical leave, I will continue missing unpaid hours/days from work while facing growing medical expenses for treatment.",
      "This fundraiser will help me manage medical bills, everyday expenses, and lost income while I focus on treatment and healing. Support throughout this next chapter is deeply appreciated.",
      "If you are unable to donate, sharing my fundraiser with your friends, family, and social networks would mean just as much. Thank you for reading my story and standing with me as I continue this fight. ❤️"
    ],
    "category": "Health",
    "coverImage": importedCampaignImage(andrew_coverAsset),
    "gallery": [
      importedCampaignImage(andrew_coverAsset),
      importedCampaignImage(andrew_1Asset),
      importedCampaignImage(andrew_2Asset),
      importedCampaignImage(andrew_3Asset),
      importedCampaignImage(andrew_4Asset),
      importedCampaignImage(andrew_5Asset),
      importedCampaignImage(andrew_6Asset),
      importedCampaignImage(andrew_7Asset)
    ],
    "goal": 12000,
    "raised": 6306,
    "donors": 104,
    "hearts": 0,
    "daysLeft": -1,
    "createdAt": "2026-09-10",
    "organizer": {
      "name": "Andrew McCalla",
      "avatar": importedCampaignImage(andrew_organizerAsset),
      "location": "Fort Lauderdale, FL"
    },
    "verified": false,
    "status": "active",
    "recentDonors": [
      {
        "name": "Kelsey Wright",
        "amount": 20,
        "timeAgo": "2026-10-22T00:19:18.000-05:00"
      },
      {
        "name": "GERALD WILLIAMS",
        "amount": 50,
        "timeAgo": "2026-10-21T18:59:15.000-05:00"
      },
      {
        "name": "Onyebuchi Okafor",
        "amount": 20,
        "timeAgo": "2026-10-21T01:48:01.000-05:00"
      },
      {
        "name": "Anonymous",
        "amount": 50,
        "timeAgo": "2026-10-20T21:54:32.000-05:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 50,
        "timeAgo": "2026-10-19T04:30:31.000-05:00",
        "anonymous": true
      },
      {
        "name": "Jenella Arscott",
        "amount": 25,
        "timeAgo": "2026-10-11T22:43:00.000-05:00"
      },
      {
        "name": "Anonymous",
        "amount": 10,
        "timeAgo": "2026-10-11T20:19:23.000-05:00",
        "anonymous": true
      }
    ]
  },
  {
    "id": "save-life-6kvgb",
    "title": "SAVE LIFE",
    "excerpt": "Every donation can bring hope, care and encouragement. Support this fundraiser through giving, sharing or prayer.",
    "story": [
      "I believe that God works through the kindness and generosity of people. Every donation, no matter how small or large, can make a meaningful difference.",
      "No matter how much you are able to give, your support can help bring hope, care, and encouragement.",
      "If you are unable to donate, simply sharing this fundraiser can help it reach someone who may be able to help.",
      "May God bless everyone who takes the time to read, share, donate, or pray.",
      "Thank you sincerely for your kindness and support. Together, with God’s grace, even the smallest act of kindness can make a big difference."
    ],
    "category": "Community",
    "coverImage": importedCampaignImage(save_life_coverAsset),
    "gallery": [
      importedCampaignImage(save_life_coverAsset)
    ],
    "goal": 8000,
    "raised": 3679,
    "donors": 212,
    "hearts": 0,
    "daysLeft": -1,
    "createdAt": "2026-10-16",
    "organizer": {
      "name": "whitney natasha",
      "avatar": "/images/heart-united-symbol.png",
      "location": "New York, NY"
    },
    "verified": false,
    "status": "active",
    "recentDonors": [
      {
        "name": "Shurla McLean",
        "amount": 25,
        "timeAgo": "2026-10-22T20:04:05.000-05:00"
      },
      {
        "name": "Khloe Kufrin",
        "amount": 35,
        "timeAgo": "2026-10-22T15:07:45.000-05:00"
      },
      {
        "name": "Anonymous",
        "amount": 11,
        "timeAgo": "2026-10-22T04:58:12.000-05:00",
        "anonymous": true
      },
      {
        "name": "Anonymous",
        "amount": 5,
        "timeAgo": "2026-10-22T03:06:21.000-05:00",
        "anonymous": true
      },
      {
        "name": "Amber Carter",
        "amount": 10,
        "timeAgo": "2026-10-22T02:31:33.000-05:00"
      },
      {
        "name": "Rajveer Kaur",
        "amount": 33,
        "timeAgo": "2026-10-22T01:53:03.000-05:00"
      },
      {
        "name": "Susan Piekarski",
        "amount": 25,
        "timeAgo": "2026-10-21T22:16:31.000-05:00"
      }
    ]
  },
);

// Consistency validation — fails the build if any campaign contradicts itself.
{
  const problems: string[] = [];
  for (const c of campaigns) {
    const donors = c.recentDonors ?? [];
    // Fundraising totals are USD; source-currency rows cannot be compared without a verified conversion.
    const sum = donors.filter((d) => !d.currency || d.currency === "USD").reduce((acc, d) => acc + d.amount, 0);
    if (sum > c.raised) {
      problems.push(`${c.id}: sum of displayed donations ($${sum}) exceeds raised ($${c.raised})`);
    }
    if (donors.length > c.donors) {
      problems.push(`${c.id}: displayed donors (${donors.length}) exceed donor count (${c.donors})`);
    }
    if (c.raised === 0 && donors.length > 0) {
      problems.push(`${c.id}: donations displayed but raised is $0`);
    }
  }
  if (problems.length) {
    throw new Error(`[mockData] inconsistent donor data:\n - ${problems.join("\n - ")}`);
  }
}

export const causes: Cause[] = [
  { id: "kids-first", name: "Kids First Health Alliance", category: "Health", description: "Medical care for uninsured children across 12 states.", image: img("1516549655169-df83a0774514"), campaignsCount: 8 },
  { id: "safe-harbor", name: "Safe Harbor Homes", category: "Housing", description: "Transitional housing and job coaching for single moms.", image: img("1560448204-e02f11c3d0e2"), campaignsCount: 5 },
  { id: "paws-hope", name: "Paws & Hope Shelter Network", category: "Animals & Pets", description: "No-kill shelters connecting animals with forever homes.", image: img("1450778869180-41d0601e046e"), campaignsCount: 11 },
  { id: "lincoln-pta", name: "Lincoln Elementary PTA", category: "Education", description: "Supporting under-resourced classrooms in Portland.", image: img("1523240795612-9a054b0db644"), campaignsCount: 4 },
  { id: "coastal-relief", name: "Coastal Relief Network", category: "Disaster Relief", description: "Rapid-response aid for hurricane-affected communities.", image: img("1547683905-f686c993aae5"), campaignsCount: 6 },
  { id: "green-trails", name: "Green Trails Coalition", category: "Environment", description: "Reforestation and trail restoration in the Pacific Northwest.", image: img("1441974231531-c6227db76b6e"), campaignsCount: 3 },
  { id: "bright-canvas", name: "Bright Canvas", category: "Children & Family", description: "Art therapy for children in foster care.", image: img("1513475382585-d06e58bcb0e0"), campaignsCount: 4 },
  { id: "never-alone", name: "Never Alone Project", category: "Community", description: "Companionship and care for isolated seniors nationwide.", image: img("1447069387593-a5de0862481e"), campaignsCount: 7 },
];

export const events: EventItem[] = [
  { id: "e1", title: "Sunrise Gala for Children's Health", type: "Gala", date: "2026-09-14", timeRange: "6:00 PM – 10:00 PM", venue: "The Grand Ballroom", city: "New York, NY", image: img("1519671482749-fd09be7ccebf") },
  { id: "e2", title: "Community Fundraiser 5K", type: "Fundraiser", date: "2026-08-22", timeRange: "8:00 AM – 12:00 PM", venue: "Lincoln Park", city: "Chicago, IL", image: img("1552674605-db6ffd4facb5") },
  { id: "e3", title: "Nonprofit Leaders Summit", type: "Summit", date: "2026-10-05", timeRange: "9:00 AM – 5:00 PM", venue: "Convention Center", city: "Austin, TX", image: img("1540575467063-178a50c2df87") },
  { id: "e4", title: "Fall Family Fair", type: "Fair", date: "2026-10-18", timeRange: "11:00 AM – 6:00 PM", venue: "Riverside Park", city: "Portland, OR", image: img("1533174072545-7a4b6ad7a6c3") },
  { id: "e5", title: "Hope Auction Night", type: "Gala", date: "2026-11-02", timeRange: "7:00 PM – 11:00 PM", venue: "The Ritz", city: "Boston, MA", image: img("1531058020387-3be344556be6") },
  { id: "e6", title: "Winter Toy Drive Fair", type: "Fair", date: "2025-12-15", timeRange: "10:00 AM – 4:00 PM", venue: "City Hall Plaza", city: "Denver, CO", image: img("1543269865-cbf427effbad"), past: true, causeTag: "Children & Family", recap: "Over 1,200 toys collected and delivered to 480 families across Denver — thank you to everyone who showed up." },
  { id: "e7", title: "Spring Charity Run", type: "Fundraiser", date: "2025-04-20", timeRange: "7:00 AM – 11:00 AM", venue: "Waterfront Trail", city: "Seattle, WA", image: img("1476480862126-209bfaa8edc8"), past: true, causeTag: "Health", recap: "800 runners raised $65,000 for pediatric cancer research — a record year for our community." },
];

export const blogPosts: BlogPost[] = [
  {
    id: "b1",
    slug: "how-to-write-a-campaign-story",
    title: "How to Write a Campaign Story That Moves People",
    excerpt: "Six things every successful campaign story does — with practical examples.",
    body: [
      "The best campaign stories feel like a conversation with a friend. They are specific, honest, and human.",
      "Start with a single person or moment. Skip the abstract statistics — donors give to people, not to problems.",
      "Explain the intended use of contributions using documented costs, without promising outcomes you cannot verify.",
      "Add photos throughout. A face, a hand, a room — images turn a story into a person.",
      "Update your supporters. A short weekly note keeps momentum going and reminds donors that their gift mattered.",
    ],
    category: "Fundraising Tips",
    image: img("1455390582262-044cdead277a"),
    readTime: "5 min",
    date: "2026-07-10",
    author: "The Bright Haven Foundation Team",
  },
  {
    id: "b2",
    slug: "mias-story-a-year-later",
    title: "Mia's Story, One Year Later",
    excerpt: "Campaign information and follow-up questions.",
    body: ["For questions about this campaign and any available follow-up information, contact Bright Haven Foundation."],
    category: "Stories",
    image: img("1518818419601-72c8673f5852"),
    readTime: "4 min",
    date: "2026-06-28",
    author: "Rachel Norquist",
  },
  {
    id: "b3",
    slug: "seven-fundraising-mistakes",
    title: "Seven Fundraising Mistakes and How to Avoid Them",
    excerpt: "The most common pitfalls we see — and simple fixes that make a real difference.",
    body: [
      "Setting an unrealistic goal is the number one reason campaigns stall. Aim for what you truly need to get started; you can always raise it later.",
      "Skipping the video costs momentum. An organizer video can help explain the appeal.",
      "Forgetting to say thank you. A short public message to each donor, or a group update, keeps supporters coming back.",
    ],
    category: "Fundraising Tips",
    image: img("1552664730-d307ca884978"),
    readTime: "6 min",
    date: "2026-06-15",
    author: "The Bright Haven Foundation Team",
  },
  {
    id: "b4",
    slug: "rebuilding-lincoln-elementary",
    title: "Rebuilding Lincoln Elementary: A Community Story",
    excerpt: "Community fundraising information.",
    body: ["Contact Bright Haven Foundation for information about this campaign."],
    category: "Stories",
    image: img("1523240795612-9a054b0db644"),
    readTime: "7 min",
    date: "2026-05-30",
    author: "Marcus Lee",
  },
  {
    id: "b5",
    slug: "five-ways-to-share-your-campaign",
    title: "Five Ways to Share Your Campaign Beyond Social Media",
    excerpt: "Instagram is great — but these five channels bring in bigger, more committed donors.",
    body: [
      "Consider sharing your campaign by personal email.",
      "Local newspapers and neighborhood newsletters reach people who don't scroll social media.",
      "Ask your employer whether a matching-gift program is available and check its conditions.",
    ],
    category: "Fundraising Tips",
    image: img("1512428559087-560fa5ceab42"),
    readTime: "5 min",
    date: "2026-05-14",
    author: "The Bright Haven Foundation Team",
  },
  {
    id: "b6",
    slug: "why-verification-matters",
    title: "Questions to Ask Before Supporting a Campaign",
    excerpt: "Read an appeal carefully and contact us with questions.",
    body: ["Read the organizer’s appeal carefully before contributing.", "Contact us if you have questions or concerns about a campaign."],
    category: "Stories",
    image: img("1450101499163-c8848c66ca85"),
    readTime: "4 min",
    date: "2026-04-22",
    author: "The Bright Haven Foundation Team",
  },
];

export const categoryOptions: CampaignCategory[] = [
  "Children & Family",
  "Animals & Pets",
  "Health",
  "Disaster Relief",
  "Education",
  "Community",
  "Environment",
  "Housing",
  "Emergency",
];

export const wizardCategoryOptions = ["Health", "Education", "Emergency", "Housing", "Other"] as const;
