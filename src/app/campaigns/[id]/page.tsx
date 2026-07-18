import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { apiFetchSafe } from "@/lib/api";
import type { Campaign } from "@/lib/influencer";
import CampaignBrief from "./CampaignBrief";

/**
 * Deliberately no generateStaticParams: the assignment list is per-creator and
 * changes as briefs are accepted and posts submitted, so this route stays
 * dynamic and 404s on an id the signed-in creator isn't assigned to.
 */
async function findCampaign(id: string): Promise<Campaign | null> {
  const mine = await apiFetchSafe<Campaign[]>("/influencer/campaigns");
  return mine?.find((c) => c.campaignId === id) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const campaign = await findCampaign(id);
  return { title: campaign?.title ?? "Campaign" };
}

export default async function CampaignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const campaign = await findCampaign(id);
  if (!campaign) notFound();
  return <CampaignBrief campaign={campaign} />;
}
