import { redirect } from "next/navigation";
import {
  getJoinStatusSafe,
  hasRenewableSession,
  hasSession,
  joinPathForStatus,
  safeNext,
} from "@/lib/onboarding";

/**
 * The router for the whole join flow. Anyone landing here — a fresh visitor, or
 * someone who just signed in — is sent to the one screen the SERVER says they
 * belong on. Nothing about their progress is inferred on the client.
 */
export default async function JoinIndex({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = safeNext((await searchParams).next);

  if (!(await hasSession())) {
    // Signed in but the 15-minute access token lapsed: bounce through a gated
    // path so Proxy mints a fresh pair, and let that screen's guard route on.
    // Only a visitor with no tokens at all belongs on the sign-up form.
    if (await hasRenewableSession()) redirect("/join/role");
    redirect("/join/signup");
  }

  const status = await getJoinStatusSafe();
  if (!status) redirect("/login");

  // An approved creator belongs in the dashboard, not the wizard.
  if (status.role === "INFLUENCER" && status.step === "approved") redirect(next ?? "/");

  redirect(joinPathForStatus(status));
}
