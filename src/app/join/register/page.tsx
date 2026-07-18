import type { Metadata } from "next";
import RegisterStep from "@/components/onboarding/steps/RegisterStep";
import { firstNameOf, fullName } from "@/lib/onboarding";
import { nextStepsFor, requireJoinStep } from "../guard";

export const metadata: Metadata = { title: "Creator application" };

/**
 * The application form. Reachable while you are not yet a creator (the
 * application is what makes you one) or while a previous application was
 * rejected and you are reapplying — the API upserts and clears the rejection.
 */
export default async function Page() {
  const { status, me } = await requireJoinStep(
    (s) => s.role !== "INFLUENCER" || s.step === "rejected",
  );

  return (
    <RegisterStep
      profile={{
        name: fullName(me),
        email: me?.email ?? "",
        phone: me?.phone ?? "",
      }}
      firstName={firstNameOf(me)}
      reapplying={status.step === "rejected"}
      rejectedReason={status.rejectedReason ?? null}
      nextSteps={nextStepsFor(status)}
    />
  );
}
