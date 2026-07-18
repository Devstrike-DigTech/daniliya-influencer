import type { Metadata } from "next";
import RejectedStep from "@/components/onboarding/steps/RejectedStep";
import { firstNameOf } from "@/lib/onboarding";
import { requireJoinStep } from "../guard";

export const metadata: Metadata = { title: "Application not approved" };

export default async function Page() {
  const { status, me } = await requireJoinStep(
    (s) => s.role === "INFLUENCER" && s.step === "rejected",
  );

  return (
    <RejectedStep
      firstName={firstNameOf(me)}
      reason={status.rejectedReason ?? null}
    />
  );
}
