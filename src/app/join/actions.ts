"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ApiError, apiFetch } from "@/lib/api";
import { refreshSession } from "@/lib/session";
import type { ActionState } from "./action-state";

const messageOf = (err: unknown, fallback: string) =>
  err instanceof ApiError ? err.message : fallback;

const SOCIAL_KEYS = ["instagram", "twitter", "youtube", "tiktok"] as const;
const LINK_FIELDS = ["contentLink1", "contentLink2", "contentLink3"] as const;

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

/**
 * Submits the creator application.
 *
 * WHY THERE IS NO SEPARATE `POST /onboarding/role` CALL:
 * `/onboarding/role` provisions an EMPTY influencer profile and immediately
 * flips `/onboarding/status` to `step: "review"` — so if the application POST
 * that follows it ever failed, the user would be permanently routed to the
 * "under review" screen with a blank application and no way back to the form
 * (the API exposes nothing that distinguishes "role picked" from "applied").
 * `POST /onboarding/influencer` sets the role itself
 * (OnboardingService.applyInfluencer), so this single call does both and
 * leaves the user a CUSTOMER — free to retry — if it is rejected.
 *
 * The role change makes the JWT in the cookie stale (it still says CUSTOMER),
 * so the token pair is rotated immediately; without that the first
 * /influencer/* request the dashboard makes returns 403.
 */
export async function submitInfluencerApplication(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const niche = String(formData.get("niche") ?? "").trim();
  const rawFollowers = String(formData.get("followerCount") ?? "").replace(/[^\d]/g, "");

  if (!niche) return { error: "Select your primary niche." };
  if (!rawFollowers) return { error: "Enter your total following as a whole number." };

  const followerCount = Number(rawFollowers);
  if (!Number.isSafeInteger(followerCount) || followerCount < 0) {
    return { error: "Enter your total following as a whole number." };
  }

  // The API takes a free-form object and requires at least one handle; empty
  // boxes are dropped rather than sent as "".
  const socialHandles: Record<string, string> = {};
  for (const key of SOCIAL_KEYS) {
    const value = String(formData.get(key) ?? "").trim();
    if (value) socialHandles[key] = value;
  }
  if (Object.keys(socialHandles).length === 0) {
    return { error: "Add at least one social handle." };
  }

  // `contentLinks` (NOT contentSamples — the API rejects unknown properties).
  // There is no file-upload endpoint anywhere in the API, so these are URLs.
  const contentLinks: string[] = [];
  for (const field of LINK_FIELDS) {
    const value = String(formData.get(field) ?? "").trim();
    if (!value) continue;
    if (!isHttpUrl(value)) {
      return { error: `“${value}” is not a valid link — include https://` };
    }
    contentLinks.push(value);
  }

  try {
    await apiFetch("/onboarding/influencer", {
      method: "POST",
      body: JSON.stringify({ niche, followerCount, socialHandles, contentLinks }),
    });
  } catch (err) {
    return { error: messageOf(err, "Could not submit your application. Try again.") };
  }

  const refreshed = await refreshSession();
  if (!refreshed) {
    return {
      error:
        "Your application was submitted but your session could not be renewed. " +
        "Sign in again to see its status.",
    };
  }

  revalidatePath("/join", "layout");
  redirect("/join/review");
}
