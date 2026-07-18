import type { Metadata } from "next";
import { apiFetchSafe } from "@/lib/api";
import type { KycMe, Me, OnboardingStatus } from "@/lib/influencer";
import ProfileTabs from "./ProfileTabs";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const [me, status, kyc] = await Promise.all([
    apiFetchSafe<Me>("/auth/me"),
    apiFetchSafe<OnboardingStatus>("/onboarding/status"),
    apiFetchSafe<KycMe>("/kyc/me"),
  ]);

  return <ProfileTabs me={me} status={status} kyc={kyc} />;
}
