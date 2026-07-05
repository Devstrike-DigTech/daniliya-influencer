import type { Metadata } from "next";
import CampaignsView from "./CampaignsView";

export const metadata: Metadata = { title: "My Campaigns" };

export default function CampaignsPage() {
  return <CampaignsView />;
}
