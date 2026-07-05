// Sibling portal apps the influencer onboarding can redirect to.
export const portals = {
  affiliate: process.env.NEXT_PUBLIC_AFFILIATE_URL || "http://localhost:3001",
  vendor: process.env.NEXT_PUBLIC_VENDOR_URL || "http://localhost:3003",
} as const;
