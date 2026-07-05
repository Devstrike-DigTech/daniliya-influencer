"use client";

import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import Countdown from "@/components/Countdown";
import {
  campaignEarnings,
  earningsSummary,
  payoutBatch,
  payoutHistory,
} from "@/lib/dashboard";

const TABS = ["Payout History", "Earnings by Campaign"] as const;

function statusStyle(s: string) {
  if (s === "Paid" || s === "Active") return "bg-green-600/12 text-green-700";
  if (s === "Scheduled") return "bg-amber-500/15 text-amber-700";
  if (s === "Ended") return "bg-red-500/12 text-red-600";
  return "bg-ink/10 text-ink/60";
}

export default function EarningsView() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Earnings by Campaign");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const payouts = useMemo(
    () => payoutHistory.filter((r) => !q || r.reference.toLowerCase().includes(q)),
    [q],
  );
  const byCampaign = useMemo(
    () => campaignEarnings.filter((r) => !q || r.campaign.toLowerCase().includes(q)),
    [q],
  );

  return (
    <>
      <h1 className="text-2xl font-bold sm:text-[28px]">Earnings &amp; payouts</h1>
      <p className="mt-1 text-sm text-ink/55">
        Track campaign earnings and weekly Monday disbursements.
      </p>

      {/* Summary cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {earningsSummary.map((s, i) => (
          <div key={s.label} className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
            <div className="flex items-start justify-between p-5">
              <div>
                <p className="text-sm text-ink/55">{s.label}</p>
                <p className="mt-2 text-[26px] font-bold leading-none">{s.value}</p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/15 text-brand">
                <Icon name={i === 1 ? "clock" : "wallet"} size={17} />
              </span>
            </div>
            <span aria-hidden className="block h-1 w-full bg-brand" />
          </div>
        ))}
      </div>

      {/* Next Monday payout banner */}
      <div className="relative mt-6 overflow-hidden rounded-2xl bg-[#161616] p-6 text-white">
        <div
          aria-hidden
          className="absolute -bottom-4 -right-4 h-24 w-24 overflow-hidden rounded-full opacity-90"
          style={{
            background:
              "repeating-linear-gradient(45deg, var(--color-brand) 0 8px, transparent 8px 16px)",
          }}
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold text-brand">
              <Icon name="wallet" size={15} /> Next Monday Payout
            </p>
            <p className="mt-3 text-[30px] font-bold leading-none">{payoutBatch.amount}</p>
            <p className="mt-2 text-sm text-white/65">
              Minimum payout: {payoutBatch.minimum} · Next auto-payout: Monday, 10:00 WAT
            </p>
          </div>
          <Countdown
            seconds={payoutBatch.seconds}
            className="font-mono text-[40px] font-bold tracking-tight tabular-nums text-white/85"
          />
        </div>
      </div>

      {/* Table card */}
      <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-1 rounded-xl bg-ink/5 p-1">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                  tab === t ? "bg-white shadow-sm" : "text-ink/55 hover:text-ink"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2.5 rounded-xl border border-ink/15 px-4 py-2.5 lg:w-72">
            <Icon name="search" size={15} className="text-ink/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by ID, name"
              className="w-full bg-transparent text-sm outline-none placeholder:text-ink/35"
            />
          </label>
        </div>

        <div className="mt-5 overflow-x-auto">
          {tab === "Payout History" ? (
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                  <th className="pb-3 font-bold">Reference</th>
                  <th className="pb-3 font-bold">Date</th>
                  <th className="pb-3 font-bold">Method</th>
                  <th className="pb-3 font-bold">Campaigns</th>
                  <th className="pb-3 font-bold">Amount</th>
                  <th className="pb-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {payouts.map((r) => (
                  <tr key={r.reference}>
                    <td className="py-3.5 font-bold">{r.reference}</td>
                    <td className="py-3.5 text-ink/60">{r.date}</td>
                    <td className="py-3.5 text-ink/60">{r.method}</td>
                    <td className="py-3.5 text-ink/60">{r.campaigns}</td>
                    <td className="py-3.5 font-bold">{r.amount}</td>
                    <td className="py-3.5">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle(r.status)}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                  <th className="pb-3 font-bold">Campaign</th>
                  <th className="pb-3 font-bold">Model</th>
                  <th className="pb-3 font-bold">Clicks</th>
                  <th className="pb-3 font-bold">Conv.</th>
                  <th className="pb-3 font-bold">Rate</th>
                  <th className="pb-3 font-bold">Earned</th>
                  <th className="pb-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {byCampaign.map((r) => (
                  <tr key={r.campaign}>
                    <td className="py-3.5 font-bold">{r.campaign}</td>
                    <td className="py-3.5 text-ink/60">{r.model}</td>
                    <td className="py-3.5 text-ink/60">{r.clicks.toLocaleString()}</td>
                    <td className="py-3.5 text-ink/60">{r.conversions}</td>
                    <td className="py-3.5 text-ink/60">{r.rate}</td>
                    <td className="py-3.5 font-bold">{r.earned}</td>
                    <td className="py-3.5">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle(r.status)}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
