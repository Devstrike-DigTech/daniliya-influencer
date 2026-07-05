import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { campaigns, campaignById } from "@/lib/dashboard";
import CampaignBrief from "./CampaignBrief";

export function generateStaticParams() {
  return campaigns.map((c) => ({ id: c.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const c = campaignById(id);
  return { title: c ? `${c.brand} — ${c.product}` : "Campaign" };
}

export default async function CampaignPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const campaign = campaignById(id);
  if (!campaign) notFound();
  return <CampaignBrief campaign={campaign} />;
}
