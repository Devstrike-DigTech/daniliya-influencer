import type { Metadata } from "next";
import ReviewStep from "@/components/onboarding/steps/ReviewStep";
import { firstNameOf, fullName } from "@/lib/onboarding";
import { requireJoinStep } from "../guard";

export const metadata: Metadata = { title: "Application under review" };

export default async function Page() {
  // Only meaningful once an application exists and no decision has been made.
  const { me } = await requireJoinStep(
    (s) => s.role === "INFLUENCER" && s.step === "review",
  );

  return (
    <ReviewStep
      profile={{
        name: fullName(me),
        email: me?.email ?? "",
        phone: me?.phone ?? "",
      }}
      firstName={firstNameOf(me)}
    />
  );
}
