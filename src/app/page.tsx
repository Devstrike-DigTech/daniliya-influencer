import Link from "next/link";
import Icon from "@/components/Icon";
import { Card } from "@/components/widgets";
import { apiFetchSafe } from "@/lib/api";
import { naira } from "@/lib/dashboard";
import { money, type Me, type Overview, type Payouts } from "@/lib/influencer";
import Countdown from "./Countdown";

const fmtDelta = (pct: number) => `${pct >= 0 ? "+" : ""}${pct}%`;

const nextRunLabel = (iso: string | undefined) => {
  if (!iso) return "Monday 9am WAT";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Monday 9am WAT";
  return d.toLocaleDateString("en-NG", { weekday: "long", timeZone: "Africa/Lagos" }) + " 9am WAT";
};

function Kpi({
  icon,
  label,
  value,
  delta,
  up,
  note,
  noteTone = "text-green-600",
}: {
  icon: string;
  label: string;
  value: string;
  delta?: string;
  up?: boolean;
  note?: string;
  noteTone?: string;
}) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <p className="text-sm text-ink/55">{label}</p>
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white">
          <Icon name={icon} size={18} />
        </span>
      </div>
      <p className="mt-3 text-[26px] font-bold leading-none">{value}</p>
      {delta ? (
        <p className={`mt-2 text-xs font-bold ${up ? "text-green-600" : "text-red-500"}`}>{delta} MoM</p>
      ) : note ? (
        <p className={`mt-2 text-xs font-bold ${noteTone}`}>{note}</p>
      ) : null}
    </Card>
  );
}

export default async function OverviewPage() {
  const [me, overview, payouts] = await Promise.all([
    apiFetchSafe<Me>("/auth/me"),
    apiFetchSafe<Overview>("/influencer/overview"),
    apiFetchSafe<Payouts>("/me/payouts"),
  ]);

  const week = overview?.weekly ?? [];
  const peak = Math.max(1, ...week.map((d) => money(d.amount)));
  const active = overview?.active ?? [];
  const ended = overview?.ended ?? [];
  const nextAmount = money(payouts?.walletBalance);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">
            Welcome back{me ? `, ${me.firstName}` : ""}
          </h1>
          <p className="mt-1 text-sm text-ink/55">
            Your campaigns at a glance — clicks, conversions and the next Monday payout.
          </p>
        </div>
        <Link
          href="/campaigns"
          className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
        >
          <Icon name="megaphone" size={16} /> View campaigns
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          icon="trending-up"
          label="Total earnings"
          value={naira(money(overview?.totalEarnings))}
          delta={overview ? fmtDelta(overview.earningsMomPct) : undefined}
          up={(overview?.earningsMomPct ?? 0) >= 0}
        />
        <Kpi
          icon="wallet"
          label="Pending payout"
          value={naira(money(overview?.pending))}
          note="Settles Monday"
        />
        <Kpi
          icon="link"
          label="Clicks this week"
          value={String(overview?.clicksThisWeek ?? 0)}
          delta={overview ? fmtDelta(overview.clicksDeltaPct) : undefined}
          up={(overview?.clicksDeltaPct ?? 0) >= 0}
        />
        <Kpi
          icon="percent"
          label="Conversion rate"
          value={`${overview?.conversionRate ?? 0}%`}
          note={`${overview?.conversions ?? 0} conversions`}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <p className="font-bold">Weekly performance</p>
          <p className="text-sm text-ink/50">Earnings — last 7 days</p>
          <div className="mt-6 flex h-56 items-stretch gap-3">
            {week.map((d, i) => {
              const val = money(d.amount);
              const h = Math.round((val / peak) * 100);
              return (
                <div key={i} className="flex flex-1 flex-col items-center justify-end gap-2">
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className="w-full rounded-t-lg bg-brand transition-all"
                      style={{ height: `${val > 0 ? Math.max(h, 3) : 0}%` }}
                      title={naira(val)}
                    />
                  </div>
                  <span className="text-xs text-ink/50">{d.label}</span>
                </div>
              );
            })}
            {week.length === 0 && <p className="m-auto text-sm text-ink/45">No earnings data yet.</p>}
          </div>
        </Card>

        {/* Next payout — the wallet balance settles in the weekly Monday run. */}
        <div className="flex flex-col justify-between rounded-2xl bg-coal p-6 text-white">
          <div>
            <p className="text-sm font-bold text-brand">Next payout</p>
            <p className="mt-2 text-3xl font-bold">{naira(nextAmount)}</p>
            <p className="mt-1 text-xs text-white/55">settles {nextRunLabel(payouts?.nextPayoutDate)}</p>
          </div>
          {payouts?.nextPayoutDate && (
            <p className="mt-6 text-4xl font-bold tracking-tight text-white/90">
              <Countdown target={payouts.nextPayoutDate} />
            </p>
          )}
          <Link href="/earnings" className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:opacity-80">
            See full breakdown <Icon name="arrow-up-right" size={15} />
          </Link>
        </div>
      </div>

      {/* Active campaigns */}
      <div className="mt-6 flex items-center justify-between">
        <p className="font-bold">Active campaigns</p>
        <Link href="/campaigns" className="text-sm font-bold text-brand hover:underline">View all</Link>
      </div>
      {active.length === 0 ? (
        <Card className="mt-4">
          <p className="text-sm text-ink/55">
            No active campaigns right now. A brand manager assigns briefs to you — they appear here when one goes live.
          </p>
        </Card>
      ) : (
        <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
          {active.map((c) => (
            <Link
              key={c.campaignId}
              href={`/campaigns/${c.campaignId}`}
              className="w-[320px] shrink-0 overflow-hidden rounded-2xl border border-ink/10 bg-white transition-colors hover:border-brand/40"
            >
              <div className="flex items-center justify-between bg-coal px-5 py-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/25 text-brand">
                  <Icon name="megaphone" size={16} />
                </span>
                {c.cpa && <span className="text-sm font-bold text-brand">CPA {naira(money(c.cpa))}</span>}
              </div>
              <div className="p-5">
                <p className="text-xs text-ink/50">{c.brand}</p>
                <p className="mt-1 font-bold">{c.title}</p>
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-ink/55">{c.clicks.toLocaleString()} clicks · {c.conversions} conv.</span>
                  <span className="font-bold text-brand">{naira(money(c.earned))}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Recently ended */}
      <Card className="mt-6">
        <p className="font-bold">Recently ended</p>
        {ended.length === 0 ? (
          <p className="mt-4 text-sm text-ink/55">None of your campaigns have ended yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/45">
                  <th className="pb-3 pr-4 font-bold">Campaign</th>
                  <th className="px-4 pb-3 text-right font-bold">Clicks</th>
                  <th className="px-4 pb-3 text-right font-bold">Conv.</th>
                  <th className="px-4 pb-3 text-right font-bold">Earned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/8">
                {ended.map((c) => (
                  <tr key={c.campaignId} className="transition-colors hover:bg-ink/[0.02]">
                    <td className="py-3.5 pr-4">
                      <Link href={`/campaigns/${c.campaignId}`} className="font-bold hover:text-brand">{c.title}</Link>
                      <p className="text-xs text-ink/45">{c.brand}</p>
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-ink/70">{c.clicks.toLocaleString()}</td>
                    <td className="px-4 py-3.5 text-right tabular-nums text-ink/70">{c.conversions}</td>
                    <td className="px-4 py-3.5 text-right font-bold tabular-nums">{naira(money(c.earned))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
