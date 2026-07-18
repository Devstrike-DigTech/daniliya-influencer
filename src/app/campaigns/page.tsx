import type { Metadata } from "next";
import { apiFetchSafe } from "@/lib/api";
import type { Campaign } from "@/lib/influencer";
import CampaignsView from "./CampaignsView";

export const metadata: Metadata = { title: "My Campaigns" };

/** GET /influencer/campaigns — the only campaign source; search/filter is client-side. */
export default async function CampaignsPage() {
  const campaigns = await apiFetchSafe<Campaign[]>("/influencer/campaigns");
  return <CampaignsView campaigns={campaigns ?? []} loaded={campaigns !== null} />;
}
