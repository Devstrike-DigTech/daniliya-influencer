"use server";

import { revalidatePath } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api";
import type { Campaign } from "@/lib/influencer";

export type ActionState = {
  ok: boolean;
  message: string;
  /** Echoed back on failure so the form can refill rather than lose the URL. */
  postUrl?: string;
} | null;

const messageOf = (err: unknown, fallback: string) =>
  err instanceof ApiError ? err.message : fallback;

/**
 * Re-reads the assignment list so the action can refuse to act on a campaign
 * that is not live. The API itself does NOT gate accept/submit on campaign
 * status (see campaigns.service.ts) — an ENDED brief would happily accept a
 * post — so the guard has to live here.
 */
async function liveCampaignOrError(campaignId: string): Promise<Campaign | string> {
  let mine: Campaign[];
  try {
    mine = await apiFetch<Campaign[]>("/influencer/campaigns");
  } catch (err) {
    return messageOf(err, "Could not load your campaigns.");
  }
  const campaign = mine.find((c) => c.campaignId === campaignId);
  if (!campaign) return "You are not assigned to this campaign.";
  if (campaign.status !== "ACTIVE") {
    return `This campaign is ${campaign.status.toLowerCase()} — it is no longer open for creator activity.`;
  }
  return campaign;
}

/** POST /influencer/campaigns/:id/accept */
export async function acceptBrief(campaignId: string): Promise<ActionState> {
  const campaign = await liveCampaignOrError(campaignId);
  if (typeof campaign === "string") return { ok: false, message: campaign };
  if (campaign.accepted) return { ok: true, message: "You have already accepted this brief." };

  try {
    await apiFetch(`/influencer/campaigns/${campaignId}/accept`, { method: "POST" });
  } catch (err) {
    return { ok: false, message: messageOf(err, "Could not accept this brief.") };
  }

  revalidatePath(`/campaigns/${campaignId}`);
  revalidatePath("/campaigns");
  revalidatePath("/");
  return { ok: true, message: "Brief accepted — you can now submit your post." };
}

/**
 * POST /influencer/campaigns/:id/submissions with { postUrl, hasAdDisclosure }.
 * The API rejects a submission on a brief that has not been accepted.
 */
export async function submitPost(
  campaignId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const postUrl = String(formData.get("postUrl") ?? "").trim();
  const hasAdDisclosure = formData.get("hasAdDisclosure") === "on";
  const fail = (message: string): ActionState => ({ ok: false, message, postUrl });

  if (!postUrl) return fail("Paste the URL of your live post.");
  if (!/^https?:\/\/\S+$/i.test(postUrl)) {
    return fail("That doesn't look like a valid URL.");
  }
  if (!hasAdDisclosure) {
    return fail(
      "Confirm your post carries the paid-partnership disclosure — it is required for payout.",
    );
  }

  const campaign = await liveCampaignOrError(campaignId);
  if (typeof campaign === "string") return fail(campaign);
  if (!campaign.accepted) {
    return fail("Accept the campaign brief before submitting a post.");
  }

  try {
    await apiFetch(`/influencer/campaigns/${campaignId}/submissions`, {
      method: "POST",
      body: JSON.stringify({ postUrl, hasAdDisclosure }),
    });
  } catch (err) {
    return fail(messageOf(err, "Could not submit your post."));
  }

  revalidatePath(`/campaigns/${campaignId}`);
  revalidatePath("/campaigns");
  return { ok: true, message: "Submitted — your post is under review." };
}
