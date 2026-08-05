import type { Metadata } from "next";
import { apiFetchSafe } from "@/lib/api";
import type {
  BankAccount,
  InfluencerProfile,
  KycMe,
  Me,
  OnboardingStatus,
} from "@/lib/influencer";
import ProfileTabs from "./ProfileTabs";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const [me, status, kyc, profile, banks, bankList] = await Promise.all([
    apiFetchSafe<Me>("/auth/me"),
    apiFetchSafe<OnboardingStatus>("/onboarding/status"),
    apiFetchSafe<KycMe>("/kyc/me"),
    apiFetchSafe<InfluencerProfile>("/influencer/profile"),
    apiFetchSafe<BankAccount[]>("/me/bank-accounts"),
    apiFetchSafe<{ name: string; code: string }[]>("/banks"),
  ]);

  return (
    <ProfileTabs
      me={me}
      status={status}
      kyc={kyc}
      profile={profile}
      banks={banks ?? []}
      bankList={bankList ?? []}
    />
  );
}
