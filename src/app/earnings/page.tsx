import type { Metadata } from "next";
import { apiFetchSafe } from "@/lib/api";
import type { Earnings, Overview, Payouts } from "@/lib/influencer";
import EarningsView from "./EarningsView";

export const metadata: Metadata = { title: "Earnings" };

/** Earnings ledger + payout schedule + per-campaign rollups for the by-campaign tab. */
export default async function EarningsPage() {
  const [earnings, payouts, overview] = await Promise.all([
    apiFetchSafe<Earnings>("/influencer/earnings"),
    apiFetchSafe<Payouts>("/me/payouts"),
    apiFetchSafe<Overview>("/influencer/overview"),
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

  return <EarningsView earnings={earnings} payouts={payouts} overview={overview} />;
}
