"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import { naira } from "@/lib/dashboard";
import {
  money,
  shortDate,
  titleCase,
  type Earnings,
  type Payouts,
} from "@/lib/influencer";

const TABS = ["Conversions", "Payout History"] as const;

function statusStyle(s: string) {
  const v = s.toUpperCase();
  if (v === "DISBURSED" || v === "PAID" || v === "CONFIRMED")
    return "bg-green-600/12 text-green-700";
  if (v === "PENDING") return "bg-amber-500/15 text-amber-700";
  if (v === "REVERSED" || v === "FAILED") return "bg-red-500/12 text-red-600";
  return "bg-ink/10 text-ink/60";
}

/**
 * Removed for lack of API backing: the "next Monday payout" banner and its
 * countdown (no payout schedule, batch date or minimum is exposed), the
 * "Earnings by campaign" tab (earnings records carry no campaign reference),
 * and the earnings table's Reference / Method / Campaigns / Clicks columns —
 * a record is only { amount, status, at }. Lifetime earnings is likewise gone:
 * the API summarises pending and disbursed only.
 */
export default function EarningsView({
  earnings,
  payouts,
}: {
  earnings: Earnings;
  payouts: Payouts | null;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Conversions");

  const summary = [
    { label: "Pending", value: naira(money(earnings.summary.pending)), icon: "clock" },
    { label: "Disbursed", value: naira(money(earnings.summary.disbursed)), icon: "wallet" },
    { label: "Conversions", value: String(earnings.summary.conversions), icon: "grid" },
  ];

  return (
    <>
      <h1 className="text-2xl font-bold sm:text-[28px]">Earnings &amp; payouts</h1>
      <p className="mt-1 text-sm text-ink/55">
        Every conversion credited to you, and what has been paid out.
      </p>

      {/* Summary cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {summary.map((s) => (
          <div key={s.label} className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
            <div className="flex items-start justify-between p-5">
              <div>
                <p className="text-sm text-ink/55">{s.label}</p>
                <p className="mt-2 text-[26px] font-bold leading-none">{s.value}</p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand/15 text-brand">
                <Icon name={s.icon} size={17} />
              </span>
            </div>
            <span aria-hidden className="block h-1 w-full bg-brand" />
          </div>
        ))}
      </div>

      {/* Wallet balance. GET /me/payouts is the only payout source; it exposes a
          balance and a history list, with no scheduled payout date. */}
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
              <Icon name="wallet" size={15} /> Wallet balance
            </p>
            <p className="mt-3 text-[30px] font-bold leading-none">
              {payouts ? naira(money(payouts.walletBalance)) : "—"}
            </p>
            <p className="mt-2 text-sm text-white/65">
              {payouts
                ? "Paid out by the Daniliya finance team. No payout date is scheduled yet."
                : "Payout details are unavailable right now."}
            </p>
          </div>
        </div>
      </div>

      {/* Table card */}
      <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <div className="flex gap-1 rounded-xl bg-ink/5 p-1 lg:w-fit">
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

        <div className="mt-5 overflow-x-auto">
          {tab === "Conversions" ? (
            earnings.records.length === 0 ? (
              <p className="py-10 text-center text-sm text-ink/50">
                No conversions have been credited to you yet.
              </p>
            ) : (
              <table className="w-full min-w-[420px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                    <th className="pb-3 font-bold">Date</th>
                    <th className="pb-3 font-bold">Amount</th>
                    <th className="pb-3 font-bold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {earnings.records.map((r, i) => (
                    <tr key={`${r.at}-${i}`}>
                      <td className="py-3.5 text-ink/60">{shortDate(r.at)}</td>
                      <td className="py-3.5 font-bold">{naira(money(r.amount))}</td>
                      <td className="py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle(r.status)}`}
                        >
                          {titleCase(r.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          ) : !payouts || payouts.history.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink/50">
              You have no payouts yet. They appear here once finance disburses a batch.
            </p>
          ) : (
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                  <th className="pb-3 font-bold">Batch</th>
                  <th className="pb-3 font-bold">Scheduled</th>
                  <th className="pb-3 font-bold">Amount</th>
                  <th className="pb-3 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {payouts.history.map((p, i) => (
                  <tr key={`${p.batch}-${i}`}>
                    <td className="py-3.5 font-bold">{p.batch}</td>
                    <td className="py-3.5 text-ink/60">{shortDate(p.scheduledDate)}</td>
                    <td className="py-3.5 font-bold">{naira(money(p.amount))}</td>
                    <td className="py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusStyle(p.status)}`}
                      >
                        {titleCase(p.status)}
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
