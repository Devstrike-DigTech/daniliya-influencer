// Dummy data for the Daniliya influencer portal. Creators run brand CAMPAIGNS
// and earn per conversion (CPA), paid on the same Monday cycle. Swap for API.

export const creator = {
  firstName: "Jane",
  fullName: "Jane Winslet",
  initials: "JW",
  code: "DEX-GXY7",
  email: "jane@gmail.com",
  phone: "0813 857 3848",
  dob: "08/09/1996",
  niche: "Lifestyle & Beauty",
  following: "48,200",
  bio: "Lagos-based lifestyle creator sharing honest product picks for everyday Nigerians.",
  socials: {
    instagram: "@janew",
    twitter: "@janew",
    youtube: "Jane W",
    tiktok: "@janew",
  },
  bank: { name: "Access Bank", masked: "**** 7890", accountName: "Jane O." },
  verification: "Approved creator",
};

// The marketing site this portal links back to (Sign out, logo, etc.)
export const LANDING_URL =
  process.env.NEXT_PUBLIC_LANDING_URL || "http://localhost:3000";

export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;

/* ── Sidebar nav ─────────────────────────────────────────── */
export const dashboardNav = [
  { href: "/", label: "Overview", icon: "grid" },
  { href: "/campaigns", label: "My Campaigns", icon: "megaphone" },
  { href: "/earnings", label: "Earnings", icon: "wallet" },
];

/* ── Overview ────────────────────────────────────────────── */
export const overviewStats = [
  { label: "Total earnings", value: "₦1,015,000", delta: "+22% MoM", up: true, icon: "trending-up" },
  { label: "Pending payout", value: "₦6,525", sub: "Settles Monday", icon: "wallet" },
  { label: "Clicks this week", value: "648", delta: "+24%", up: true, icon: "sparkle" },
  { label: "Conversions", value: "7.1%", sub: "100 conversions", icon: "grid" },
];

export const weeklySales = [
  { day: "Mon", value: 120 },
  { day: "Tue", value: 95 },
  { day: "Wed", value: 150 },
  { day: "Thur", value: 78 },
  { day: "Fri", value: 138 },
  { day: "Sat", value: 200 },
  { day: "Sun", value: 110 },
];

// Live payout countdown target (seconds from load) for the dark payout card.
export const nextPayout = {
  amount: "₦440,000",
  settles: "settles Monday at 9am WAT",
  seconds: 12 * 3600 - 10, // ~11:59:50
};

/* ── Campaigns ───────────────────────────────────────────── */
export type Campaign = {
  id: string;
  brand: string;
  product: string;
  image: string;
  status: "Active" | "Scheduled" | "Ended";
  cpa: number;
  window: string;
  description: string;
  utmLink: string;
  promoCode: string;
  hashtags: string;
  clicks: number;
  conversions: number;
  conversionRate: string;
  earned: string;
  deliverables: string[];
  checklist: { label: string; done: boolean }[];
  dos: string[];
  donts: string[];
  assets: { title: string; meta: string }[];
};

const utm = (code: string) =>
  `https://daniliya.com/shop?utm_source=creator&utm_campaign=${code}&ref=DEX-GXY7`;

export const campaigns: Campaign[] = [
  {
    id: "CMP-2401",
    brand: "GlowSkin NG",
    product: "Vitamin C Brightening Serum",
    image: "/images/products/the-daniliya-method.jpg",
    status: "Active",
    cpa: 2500,
    window: "Jun 1 – Jul 15",
    description:
      "Introduce your audience to GlowSkin's best-selling Vitamin C serum. Honest, everyday skincare — show your real routine and why it works for Nigerian skin.",
    utmLink: utm("glowskin-serum"),
    promoCode: "JANE15",
    hashtags: "#GlowSkinNG #DaniliyaCreators #ad",
    clicks: 320,
    conversions: 41,
    conversionRate: "12.8%",
    earned: "₦102,500",
    deliverables: [
      "1× Instagram Reel (45–60s)",
      "3× WhatsApp Status frames",
      "1× X (Twitter) thread",
    ],
    checklist: [
      { label: "Read the full brief", done: true },
      { label: "Download the creative assets", done: true },
      { label: "Add your tracking link to bio", done: false },
      { label: "Post your Reel with #ad disclosure", done: false },
      { label: "Submit proof of post", done: false },
    ],
    dos: [
      "Show the product in your genuine routine.",
      "Disclose the partnership with #ad.",
      "Use your unique promo code in every post.",
    ],
    donts: [
      "Don't make medical or cure claims.",
      "Don't edit the product packaging or logo.",
      "Don't run paid ads without brand approval.",
    ],
    assets: [
      { title: "Product photos", meta: "12 images · ZIP · 24MB" },
      { title: "Brand logo pack", meta: "PNG + SVG · 3MB" },
      { title: "Caption starters", meta: "PDF · 1 page" },
    ],
  },
  {
    id: "CMP-2402",
    brand: "Naija Eats",
    product: "Meal-Prep Subscription Box",
    image: "/images/products/premium-laundry-starter-kit.jpg",
    status: "Active",
    cpa: 3000,
    window: "Jun 10 – Jul 30",
    description:
      "Show how Naija Eats makes weekday cooking effortless. Unbox, cook one meal, and share your honest verdict.",
    utmLink: utm("naija-eats"),
    promoCode: "JANEEATS",
    hashtags: "#NaijaEats #DaniliyaCreators #ad",
    clicks: 210,
    conversions: 28,
    conversionRate: "13.3%",
    earned: "₦84,000",
    deliverables: ["1× YouTube integration", "2× Instagram Stories"],
    checklist: [
      { label: "Read the full brief", done: true },
      { label: "Download the creative assets", done: false },
      { label: "Add your tracking link to bio", done: false },
      { label: "Post your content with #ad disclosure", done: false },
      { label: "Submit proof of post", done: false },
    ],
    dos: ["Cook a real meal on camera.", "Disclose with #ad.", "Show the promo code clearly."],
    donts: ["Don't disparage competitors.", "Don't reuse old footage.", "Don't overstate savings."],
    assets: [
      { title: "Box photography", meta: "8 images · ZIP · 16MB" },
      { title: "Recipe cards", meta: "PDF · 5 pages" },
    ],
  },
  {
    id: "CMP-2403",
    brand: "Lagos Threads",
    product: "Ankara Ready-to-Wear Drop",
    image: "/images/products/branded-uniform-set.jpg",
    status: "Scheduled",
    cpa: 4000,
    window: "Starts Jul 20",
    description:
      "A fashion haul for the new Ankara ready-to-wear line. Style three looks and drive pre-orders.",
    utmLink: utm("lagos-threads"),
    promoCode: "JANESTYLE",
    hashtags: "#LagosThreads #DaniliyaCreators #ad",
    clicks: 0,
    conversions: 0,
    conversionRate: "—",
    earned: "₦0",
    deliverables: ["1× Instagram Reel", "1× lookbook carousel"],
    checklist: [
      { label: "Read the full brief", done: false },
      { label: "Download the creative assets", done: false },
      { label: "Add your tracking link to bio", done: false },
      { label: "Post your content with #ad disclosure", done: false },
      { label: "Submit proof of post", done: false },
    ],
    dos: ["Style at least three distinct looks.", "Tag the brand handle.", "Disclose with #ad."],
    donts: ["Don't reveal prices before launch.", "Don't alter the garments.", "Don't post before go-live."],
    assets: [{ title: "Lookbook", meta: "PDF · 12 pages" }],
  },
  {
    id: "CMP-2398",
    brand: "PureWater Co",
    product: "Reusable Filter Bottle",
    image: "/images/products/executive-hygiene-bundle.jpg",
    status: "Ended",
    cpa: 2000,
    window: "Apr 1 – May 15",
    description: "Sustainability-focused campaign for the reusable filter bottle.",
    utmLink: utm("purewater"),
    promoCode: "JANEPURE",
    hashtags: "#PureWaterCo #DaniliyaCreators #ad",
    clicks: 540,
    conversions: 96,
    conversionRate: "17.8%",
    earned: "₦192,000",
    deliverables: ["1× Instagram Reel", "3× Stories"],
    checklist: [
      { label: "Read the full brief", done: true },
      { label: "Download the creative assets", done: true },
      { label: "Add your tracking link to bio", done: true },
      { label: "Post your content with #ad disclosure", done: true },
      { label: "Submit proof of post", done: true },
    ],
    dos: ["Show real daily use.", "Disclose with #ad.", "Highlight the refill savings."],
    donts: ["Don't overstate filtration claims.", "Don't stage fake results.", "Don't remove branding."],
    assets: [{ title: "Campaign recap", meta: "PDF · 2 pages" }],
  },
];

export const campaignById = (id: string) => campaigns.find((c) => c.id === id);

/* ── Earnings ────────────────────────────────────────────── */
export const earningsSummary = [
  { label: "Lifetime earnings", value: "₦1,015,000" },
  { label: "Pending this batch", value: "₦440,000" },
  { label: "Disbursed to bank", value: "₦575,000" },
];

export const payoutBatch = {
  amount: "₦440,000",
  minimum: "₦5,000",
  seconds: 12 * 3600 - 10,
};

export const campaignEarnings = campaigns.map((c) => ({
  campaign: `${c.brand} — ${c.product}`,
  model: "CPA",
  clicks: c.clicks,
  conversions: c.conversions,
  rate: naira(c.cpa),
  earned: c.earned,
  status: c.status,
}));

export const payoutHistory = Array.from({ length: 4 }, (_, i) => ({
  reference: `DAN-INF-440${8 - i}`,
  date: "2026-06-12",
  method: "Access Bank ****7890",
  campaigns: 2 + (i % 3),
  amount: "₦120,000",
  status: "Paid",
}));

/* ── Profile ─────────────────────────────────────────────── */
export const notificationPrefs = [
  ["New campaign briefs", "When a brand assigns you a new campaign", true],
  ["Payout updates", "Every Monday when your earnings are paid", true],
  ["Weekly digest", "A summary of clicks, conversions and earnings", false],
] as const;
