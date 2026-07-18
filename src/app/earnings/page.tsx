import type { Metadata } from "next";
import { apiFetchSafe } from "@/lib/api";
import type { Earnings, Payouts } from "@/lib/influencer";
import EarningsView from "./EarningsView";

export const metadata: Metadata = { title: "Earnings" };

/** GET /influencer/earnings for the ledger, GET /me/payouts for disbursements. */
export default async function EarningsPage() {
  const [earnings, payouts] = await Promise.all([
    apiFetchSafe<Earnings>("/influencer/earnings"),
    apiFetchSafe<Payouts>("/me/payouts"),
  ]);

  if (!earnings) {
    return (
      <>
        <h1 className="text-2xl font-bold sm:text-[28px]">Earnings &amp; payouts</h1>
        <p className="mt-10 text-center text-sm text-ink/50">
          We couldn&apos;t load your earnings just now. Please refresh.
        </p>
      </>
    );
  }

  return <EarningsView earnings={earnings} payouts={payouts} />;
}
