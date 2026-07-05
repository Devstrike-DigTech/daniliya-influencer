import type { Metadata } from "next";
import RegisterStep from "@/components/onboarding/steps/RegisterStep";

export const metadata: Metadata = { title: "Creator application" };

export default function Page() {
  return <RegisterStep />;
}
