import { cookies } from "next/headers";
import { apiFetch, apiFetchSafe } from "./api";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "./auth-cookies";

/**
 * The join wizard is driven ENTIRELY by this shape. `step` is the API's
 * authoritative view of where the user is; the portal never keeps join
 * progress in React state or storage, so a user can't land on a screen the
 * server disagrees with (e.g. /join/review without having applied).
 *
 * Mirrors OnboardingService.status() in the API.
 */
export type JoinRole = "CUSTOMER" | "AFFILIATE" | "INFLUENCER" | "VENDOR" | "ADMIN";

/**
 * Creator steps come from OnboardingService.status(): once the role is
 * INFLUENCER the API reports exactly one of review / approved / rejected.
 * A user who has not picked a role yet is still CUSTOMER and reports "done".
 */
export type JoinStep = "done" | "review" | "approved" | "rejected";

export type JoinStatus = {
  role: JoinRole;
  accountStatus: string;
  kycStatus: "PENDING" | "APPROVED" | "REJECTED" | null;
  kycReason: string | null;
  step: JoinStep;
  /** Creator-only — absent for other roles. */
  approved?: boolean;
  rejectedReason?: string | null;
  /**
   * The raw profile cuid the API stamps into campaign UTM links. NOT a pretty
   * vanity referral code, so it is never presented as one.
   */
  code?: string | null;
};

export type Me = {
  id: string;
  email: string;
  phone: string | null;
  firstName: string | null;
  lastName: string | null;
  role: JoinRole;
  status: string;
};

export const hasSession = async () =>
  Boolean((await cookies()).get(ACCESS_COOKIE)?.value);

/**
 * True when the access token has expired but the 7-day refresh token is still
 * there. Access tokens live 15 minutes and Proxy only rotates them on gated
 * paths — /join is public, so a returning user can arrive here signed in but
 * with no usable access token. That is a renewable session, not a signed-out
 * visitor, and must not be sent back to the sign-up form.
 */
export const hasRenewableSession = async () =>
  Boolean((await cookies()).get(REFRESH_COOKIE)?.value);

export const getJoinStatus = () => apiFetch<JoinStatus>("/onboarding/status");
export const getJoinStatusSafe = () => apiFetchSafe<JoinStatus>("/onboarding/status");
export const getMe = () => apiFetch<Me>("/auth/me");
export const getMeSafe = () => apiFetchSafe<Me>("/auth/me");

/**
 * The single canonical screen for a given server state. Every /join page
 * redirects here when the user does not belong on it.
 *
 * An approved creator belongs in the dashboard, not the wizard, so "approved"
 * maps to "/".
 */
export function joinPathForStatus(status: JoinStatus): string {
  if (status.role !== "INFLUENCER") return "/join/role";

  switch (status.step) {
    case "approved":
      return "/";
    case "rejected":
      return "/join/rejected";
    case "review":
      return "/join/review";
    default:
      return "/join/role";
  }
}

/** Display name for the "Welcome {name}" topbar and the profile card. */
export function fullName(me: Me | null): string {
  const name = [me?.firstName, me?.lastName].filter(Boolean).join(" ").trim();
  return name || me?.email || "there";
}

export function firstNameOf(me: Me | null): string {
  return me?.firstName?.trim() || fullName(me).split(/\s+/)[0] || "there";
}

/** Only ever navigate to in-app paths supplied via ?next=. */
export function safeNext(next: string | undefined): string | null {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}
