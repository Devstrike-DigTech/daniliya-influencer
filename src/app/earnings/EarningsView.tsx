"use client";

import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import { naira } from "@/lib/dashboard";
import {
  money,
  shortDate,
  titleCase,
  type Earnings,
  type Overview,
  type OverviewCampaign,
  type Payouts,
} from "@/lib/influencer";
import Countdown from "../Countdown";

const accentCard = "overflow-hidden rounded-2xl border border-ink/10 bg-white";

const nextRunLabel = (iso: string | undefined) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const day = d.toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "short", timeZone: "Africa/Lagos" });
  const time = d.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Africa/Lagos" });
  return `${day} · ${time} WAT`;
};

const payoutStatusStyle = (s: string) =>
  s === "PAID" ? "bg-green-100 text-green-700" : s === "FAILED" ? "bg-red-50 text-red-600" : "bg-amber-100 text-amber-700";

export default function EarningsView({
  earnings,
  payouts,
  overview,
}: {
  earnings: Earnings;
  payouts: Payouts | null;
  overview: Overview | null;
}) {
  const [tab, setTab] = useState<"campaign" | "history">("campaign");
  const [query, setQuery] = useState("");

  const campaigns: OverviewCampaign[] = useMemo(
    () => [...(overview?.active ?? []), ...(overview?.ended ?? [])],
    [overview],
  );
  const activeIds = useMemo(
    () => new Set((overview?.active ?? []).map((c) => c.campaignId)),
    [overview],
  );

  const q = query.trim().toLowerCase();
  const campaignRows = campaigns.filter((c) => !q || `${c.title} ${c.brand}`.toLowerCase().includes(q));
  const historyRows = (payouts?.history ?? []).filter((r) => !q || r.batch.toLowerCase().includes(q));

  const lifetime =
    overview?.totalEarnings != null
      ? money(overview.totalEarnings)
      : money(earnings.summary.pending) + money(earnings.summary.disbursed);

  return (
    <>
      <h1 className="text-2xl font-bold sm:text-[28px]">Earnings &amp; payouts</h1>
      <p className="mt-1 text-sm text-ink/55">Track campaign earnings and weekly Monday disbursements.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <AccentCard label="Lifetime earnings" value={naira(lifetime)} icon="wallet" />
        <AccentCard label="Pending (this batch)" value={naira(money(earnings.summary.pending))} icon="clock" />
        <AccentCard label="Disbursed to bank" value={naira(money(earnings.summary.disbursed))} icon="wallet" />
      </div>

      {/* Next Monday payout hero */}
      <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-coal p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-brand">
            <Icon name="wallet" size={16} /> Next Monday payout
          </p>
          <p className="mt-2 text-4xl font-bold">{naira(money(payouts?.walletBalance))}</p>
          <p className="mt-2 text-xs text-white/55">
            Minimum payout: {naira(money(payouts?.minPayout))} · Next auto-payout: {nextRunLabel(payouts?.nextPayoutDate)}
          </p>
        </div>
        {payouts?.nextPayoutDate && (
          <div className="shrink-0 text-4xl font-bold tracking-tight text-white/90 sm:text-5xl">
            <Countdown target={payouts.nextPayoutDate} />
          </div>
        )}
      </div>

      {/* Tabs + search */}
      <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-1 rounded-xl bg-ink/5 p-1">
            <button onClick={() => setTab("history")} className={`rounded-lg px-4 py-2.5 text-sm font-bold transition-colors ${tab === "history" ? "bg-white shadow-sm" : "text-ink/55 hover:text-ink"}`}>Payout history</button>
            <button onClick={() => setTab("campaign")} className={`rounded-lg px-4 py-2.5 text-sm font-bold transition-colors ${tab === "campaign" ? "bg-white shadow-sm" : "text-ink/55 hover:text-ink"}`}>Earnings by campaign</button>
          </div>
          <div className="relative lg:w-80">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by ID, name" className="h-11 w-full rounded-xl border border-ink/15 bg-white pl-4 pr-11 text-sm outline-none transition-colors placeholder:text-ink/40 focus:border-brand" />
            <span className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-brand/15 text-brand"><Icon name="search" size={15} /></span>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          {tab === "campaign" ? (
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/45">
                  <th className="pb-3 pr-4 font-bold">Campaign</th>
                  <th className="px-4 pb-3 font-bold">Model</th>
                  <th className="px-4 pb-3 text-right font-bold">Clicks</th>
                  <th className="px-4 pb-3 text-right font-bold">Conv.</th>
                  <th className="px-4 pb-3 text-right font-bold">Rate</th>
                  <th className="px-4 pb-3 text-right font-bold">Earned</th>
                  <th className="px-4 pb-3 text-right font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/8">
                {campaignRows.map((c) => {
                  const isActive = activeIds.has(c.campaignId);
                  return (
                    <tr key={c.campaignId} className="transition-colors hover:bg-ink/[0.02]">
                      <td className="py-4 pr-4">
                        <p className="font-bold">{c.title}</p>
                        <p className="text-xs text-ink/45">{c.brand}</p>
                      </td>
                      <td className="px-4 py-4 text-ink/60">{c.cpa ? "CPA" : "Commission"}</td>
                      <td className="px-4 py-4 text-right tabular-nums text-ink/70">{c.clicks.toLocaleString()}</td>
                      <td className="px-4 py-4 text-right tabular-nums text-ink/70">{c.conversions}</td>
                      <td className="px-4 py-4 text-right tabular-nums text-ink/70">{c.cpa ? naira(money(c.cpa)) : "—"}</td>
                      <td className="px-4 py-4 text-right font-bold tabular-nums">{naira(money(c.earned))}</td>
                      <td className="px-4 py-4 text-right">
                        <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${isActive ? "bg-green-100 text-green-700" : "bg-ink/8 text-ink/55"}`}>
                          {isActive ? "Active" : "Ended"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {campaignRows.length === 0 && (
                  <tr><td colSpan={7} className="py-12 text-center text-sm text-ink/45">No campaign earnings yet.</td></tr>
                )}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[620px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/45">
                  <th className="pb-3 pr-4 font-bold">Reference</th>
                  <th className="px-4 pb-3 font-bold">Date</th>
                  <th className="px-4 pb-3 font-bold">Method</th>
                  <th className="px-4 pb-3 text-right font-bold">Amount</th>
                  <th className="px-4 pb-3 text-right font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/8">
                {historyRows.map((r) => (
                  <tr key={r.batch} className="transition-colors hover:bg-ink/[0.02]">
                    <td className="py-4 pr-4 font-mono text-xs font-bold text-ink/80">{r.batch}</td>
                    <td className="px-4 py-4 text-ink/60">{shortDate(r.scheduledDate)}</td>
                    <td className="px-4 py-4 text-ink/60"><span className="inline-flex items-center gap-1.5"><Icon name="bank" size={14} /> Bank transfer</span></td>
                    <td className="px-4 py-4 text-right font-bold tabular-nums">{naira(money(r.amount))}</td>
                    <td className="px-4 py-4 text-right">
                      <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${payoutStatusStyle(r.status.toUpperCase())}`}>{titleCase(r.status)}</span>
                    </td>
                  </tr>
                ))}
                {historyRows.length === 0 && (
                  <tr><td colSpan={5} className="py-12 text-center text-sm text-ink/45">No payouts yet — once a batch settles it appears here.</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}

function AccentCard({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className={accentCard}>
      <div className="flex items-start justify-between p-6">
        <div>
          <p className="text-sm text-ink/55">{label}</p>
          <p className="mt-2 text-[26px] font-bold leading-none">{value}</p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
          <Icon name={icon} size={19} />
        </span>
      </div>
      <span aria-hidden className="block h-1 w-full bg-brand" />
    </div>
  );
}
