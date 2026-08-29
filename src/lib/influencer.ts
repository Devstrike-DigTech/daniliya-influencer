/**
 * Response shapes for the influencer (creator) dashboard endpoints, verified
 * against the running API. Every money field is a STRING on the wire — always
 * run it through `money()` before formatting.
 *
 * There are only two dashboard endpoints: /influencer/campaigns and
 * /influencer/earnings. There is no overview/summary endpoint, so the home
 * page is composed from those two.
 */

/** GET /auth/me */
export type Me = {
  id: string;
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  role: string;
  status: string;
  createdAt: string;
};

/** GET /onboarding/status — `code` is a raw cuid, not a shareable vanity code. */
export type OnboardingStatus = {
  role: string;
  accountStatus: string;
  kycStatus: string | null;
  kycReason: string | null;
  step: string;
  approved: boolean;
  rejectedReason: string | null;
  code: string | null;
};

export type CampaignStatus = "ACTIVE" | "PAUSED" | "ENDED" | "DRAFT";
export type SubmissionStatus = "SUBMITTED" | "APPROVED" | "REJECTED";

/**
 * A submission carries ONLY the URL and its review status — the API returns no
 * submitted-at timestamp and no reviewer note.
 */
export type Submission = { postUrl: string; status: SubmissionStatus };

/**
 * GET /influencer/campaigns.
 *
 * NOTE: `clicks` is permanently 0 — nothing in the platform tracks link clicks.
 * It is deliberately not rendered anywhere in this portal.
 */
export type Campaign = {
  campaignId: string;
  title: string;
  brand: string;
  productSlug: string | null;
  brief: string;
  status: CampaignStatus;
  startDate: string;
  endDate: string;
  payoutModel: "FLAT" | "COMMISSION";
  cpa: string | null;
  commissionRate: string | null;
  promoCode: string;
  utmLink: string;
  /** Click-tracked share link — routes through /track before the storefront. */
  trackLink: string;
  accepted: boolean;
  clicks: number;
  conversions: number;
  earned: string;
  submissions: Submission[];
};

/** The commission lifecycle on a conversion credited to the creator. */
export type EarningStatus = "PENDING" | "CONFIRMED" | "DISBURSED" | "REVERSED";

/**
 * GET /influencer/earnings — records carry ONLY amount/status/at. There is no
 * order reference, campaign name or product on an earnings row.
 */
export type Earnings = {
  summary: { pending: string; disbursed: string; conversions: number };
  records: { amount: string; status: EarningStatus; at: string }[];
};

/** GET /me/payouts */
export type Payouts = {
  walletBalance: string;
  minPayout: string;
  nextPayoutDate: string;
  lifetimePaid: string;
  payoutsToDate: number;
  avgPayout: string;
  history: {
    batch: string;
    amount: string;
    status: string;
    scheduledDate: string | null;
  }[];
};

/** A campaign row on the dashboard — real clicks/conversions/earned. */
export type OverviewCampaign = {
  campaignId: string;
  title: string;
  brand: string;
  cpa: string | null;
  clicks: number;
  conversions: number;
  earned: string;
};

/** GET /influencer/overview — dashboard rollup, all real. */
export type Overview = {
  totalEarnings: string;
  earningsMomPct: number;
  pending: string;
  conversions: number;
  conversionRate: number;
  clicksThisWeek: number;
  clicksDeltaPct: number;
  weekly: { label: string; amount: string }[];
  active: OverviewCampaign[];
  ended: OverviewCampaign[];
};

/** GET /kyc/me */
export type KycMe = { status: string | null; submitted: boolean };

/** GET /me/bank-accounts */
export type BankAccount = {
  id: string;
  accountNumber: string;
  bankCode: string;
  bankName?: string | null;
  accountName?: string | null;
  isDefault: boolean;
};

/** GET /influencer/profile — the creator's editable details. */
export type InfluencerProfile = {
  influencerCode: string;
  niche: string | null;
  bio: string | null;
  followerCount: number | null;
  socialHandles: { instagram?: string; twitter?: string; youtube?: string; tiktok?: string };
  isApproved: boolean;
  rejectedReason: string | null;
};

/* ── Formatting ──────────────────────────────────────────── */

/** Money arrives as a string ("3500"). Coerce safely; bad input reads as 0. */
export const money = (v: string | number | null | undefined): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

/** "2026-07-18T16:46:26.994Z" → "18 Jul 2026". Server-rendered, so stable. */
export const shortDate = (iso: string | null | undefined): string => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-NG", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      });
};

/** "PENDING" → "Pending" for display; the API value stays the source of truth. */
export const titleCase = (s: string): string =>
  s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();

/** What the creator is paid per conversion, formatted from the payout model. */
export const payoutLabel = (c: Campaign): string =>
  c.payoutModel === "FLAT"
    ? `CPA · ₦${money(c.cpa).toLocaleString("en-NG")}`
    : `Commission · ${money(c.commissionRate)}%`;

/** Only an ACTIVE campaign can be accepted or posted against. */
export const isLive = (c: Campaign): boolean => c.status === "ACTIVE";
