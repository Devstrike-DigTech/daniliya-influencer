import Link from "next/link";
import Icon from "@/components/Icon";
import Countdown from "@/components/Countdown";
import { Card, StatCard, StatusBadge } from "@/components/widgets";
import {
  campaigns,
  creator,
  nextPayout,
  overviewStats,
  weeklySales,
} from "@/lib/dashboard";

const maxBar = Math.max(...weeklySales.map((d) => d.value));

export default function OverviewPage() {
  const active = campaigns.filter((c) => c.status === "Active");
  const ended = campaigns.filter((c) => c.status === "Ended");

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">
            Welcome back, {creator.firstName} 👋
          </h1>
          <p className="mt-1 text-sm text-ink/55">
            Your campaigns at a glance — clicks, conversions and the next Monday
            payout.
          </p>
        </div>
        <Link
          href="/campaigns"
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          <Icon name="megaphone" size={16} /> View campaigns
        </Link>
      </div>

      {/* KPI cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {overviewStats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Weekly performance */}
        <Card>
          <p className="font-bold">Weekly performance</p>
          <p className="text-xs text-ink/50">Conversions — last 7 days</p>
          <div className="mt-6 flex h-56 items-stretch gap-3 sm:gap-6">
            {weeklySales.map((d) => (
              <div key={d.day} className="flex h-full flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-md bg-brand transition-all"
                    style={{ height: `${(d.value / maxBar) * 100}%` }}
                  />
                </div>
                <span className="text-xs text-ink/50">{d.day}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Next payout countdown */}
        <div className="flex flex-col rounded-2xl bg-[#161616] p-6 text-white">
          <p className="text-sm font-bold text-brand">Next payout</p>
          <p className="mt-3 text-[34px] font-bold leading-none">{nextPayout.amount}</p>
          <p className="mt-2 text-sm text-white/70">{nextPayout.settles}</p>
          <Countdown
            seconds={nextPayout.seconds}
            className="mt-6 font-mono text-[40px] font-bold leading-none tracking-tight tabular-nums"
          />
          <Link
            href="/earnings"
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline"
          >
            See full breakdown <Icon name="arrow-up-right" size={15} />
          </Link>
        </div>
      </div>

      {/* Active campaigns */}
      <div className="mt-6 flex items-center justify-between">
        <p className="font-bold">Active campaigns</p>
        <Link href="/campaigns" className="text-sm font-bold text-brand hover:underline">
          View all →
        </Link>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {active.map((c) => (
          <Link
            key={c.id}
            href={`/campaigns/${c.id}`}
            className="flex flex-col rounded-2xl border border-ink/10 bg-white p-5 transition-colors hover:border-brand/40"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink/45">
                <Icon name="megaphone" size={14} className="text-brand" /> {c.brand}
              </span>
              <StatusBadge status={c.status} />
            </div>
            <p className="mt-2 text-[15px] font-bold">{c.product}</p>
            <div className="mt-4 flex items-center justify-between text-sm">
              <span className="text-ink/55">
                {c.clicks} clicks · {c.conversions} conv
              </span>
              <span className="font-bold">{c.earned}</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Recently ended */}
      <Card className="mt-6">
        <p className="font-bold">Recently ended</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                <th className="pb-3 font-bold">Campaign</th>
                <th className="pb-3 font-bold">Clicks</th>
                <th className="pb-3 font-bold">Conv.</th>
                <th className="pb-3 text-right font-bold">Earned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {ended.map((c) => (
                <tr key={c.id}>
                  <td className="py-3.5 font-bold">{c.brand} — {c.product}</td>
                  <td className="py-3.5 text-ink/60">{c.clicks}</td>
                  <td className="py-3.5 text-ink/60">{c.conversions}</td>
                  <td className="py-3.5 text-right font-bold">{c.earned}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
