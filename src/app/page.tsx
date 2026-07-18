import Link from "next/link";
import Icon from "@/components/Icon";
import { Card, StatCard } from "@/components/widgets";
import { apiFetchSafe } from "@/lib/api";
import { naira } from "@/lib/dashboard";
import {
  money,
  payoutLabel,
  shortDate,
  titleCase,
  type Campaign,
  type Earnings,
  type Me,
} from "@/lib/influencer";

/**
 * There is no /influencer/overview endpoint, so this page is composed from
 * GET /influencer/campaigns + GET /influencer/earnings.
 *
 * Removed for lack of API backing: the weekly-performance bar chart (no time
 * series exists), the "clicks this week" KPI and every per-campaign click
 * count (`clicks` is permanently 0 — nothing tracks link clicks), the MoM
 * delta badges (no historical data), and the next-payout countdown (no payout
 * schedule or batch date is exposed anywhere).
 */
export default async function OverviewPage() {
  const [me, campaigns, earnings] = await Promise.all([
    apiFetchSafe<Me>("/auth/me"),
    apiFetchSafe<Campaign[]>("/influencer/campaigns"),
    apiFetchSafe<Earnings>("/influencer/earnings"),
  ]);

  const list = campaigns ?? [];
  const active = list.filter((c) => c.status === "ACTIVE");
  const ended = list.filter((c) => c.status === "ENDED");
  const recent = earnings?.records.slice(0, 5) ?? [];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-[28px]">
            Welcome back{me ? `, ${me.firstName}` : ""} 👋
          </h1>
          <p className="mt-1 text-sm text-ink/55">
            Your campaigns at a glance — conversions and what you&apos;ve earned.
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
        <StatCard
          label="Pending earnings"
          value={naira(money(earnings?.summary.pending))}
          icon="wallet"
        />
        <StatCard
          label="Disbursed"
          value={naira(money(earnings?.summary.disbursed))}
          icon="trending-up"
        />
        <StatCard
          label="Conversions"
          value={String(earnings?.summary.conversions ?? 0)}
          icon="grid"
        />
        <StatCard
          label="Active campaigns"
          value={String(active.length)}
          sub={`${list.length} assigned in total`}
          icon="megaphone"
        />
      </div>

      {/* Active campaigns */}
      <div className="mt-6 flex items-center justify-between">
        <p className="font-bold">Active campaigns</p>
        <Link href="/campaigns" className="text-sm font-bold text-brand hover:underline">
          View all →
        </Link>
      </div>
      {active.length === 0 ? (
        <Card className="mt-4">
          <p className="text-sm text-ink/55">
            You have no active campaigns right now. A brand manager assigns
            briefs to you — they will appear here as soon as one is live.
          </p>
        </Card>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {active.map((c) => (
            <Link
              key={c.campaignId}
              href={`/campaigns/${c.campaignId}`}
              className="flex flex-col rounded-2xl border border-ink/10 bg-white p-5 transition-colors hover:border-brand/40"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-ink/45">
                  <Icon name="megaphone" size={14} className="text-brand" /> Campaign
                </span>
                <span className="rounded-full bg-green-600/12 px-3 py-1 text-xs font-bold text-green-700">
                  {titleCase(c.status)}
                </span>
              </div>
              <p className="mt-2 text-[15px] font-bold">{c.title}</p>
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-ink/55">{c.conversions} conversions</span>
                <span className="font-bold">{payoutLabel(c)}</span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-ink/5 pt-3 text-xs">
                <span className="font-mono uppercase tracking-wide text-ink/55">
                  {c.promoCode}
                </span>
                <span className="font-bold text-ink/45">
                  {c.accepted ? "Brief accepted" : "Not yet accepted"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Recent earnings. The API returns amount/status/date only — no order
            reference, campaign or product is attached to an earnings row. */}
        <Card>
          <div className="flex items-center justify-between">
            <p className="font-bold">Recent earnings</p>
            <Link href="/earnings" className="text-sm font-bold text-brand hover:underline">
              See all →
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-4 text-sm text-ink/55">
              No conversions credited to you yet.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[320px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                    <th className="pb-3 font-bold">Date</th>
                    <th className="pb-3 font-bold">Status</th>
                    <th className="pb-3 text-right font-bold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {recent.map((r, i) => (
                    <tr key={`${r.at}-${i}`}>
                      <td className="py-3.5 text-ink/60">{shortDate(r.at)}</td>
                      <td className="py-3.5 text-ink/60">{titleCase(r.status)}</td>
                      <td className="py-3.5 text-right font-bold">
                        {naira(money(r.amount))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Ended campaigns. Per-campaign earnings are not exposed by the API —
            earnings records carry no campaign reference — so this shows the
            conversion count only. */}
        <Card>
          <p className="font-bold">Ended campaigns</p>
          {ended.length === 0 ? (
            <p className="mt-4 text-sm text-ink/55">None of your campaigns have ended yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[320px] text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-ink/45">
                    <th className="pb-3 font-bold">Campaign</th>
                    <th className="pb-3 font-bold">Conv.</th>
                    <th className="pb-3 text-right font-bold">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/5">
                  {ended.map((c) => (
                    <tr key={c.campaignId}>
                      <td className="py-3.5 font-bold">
                        <Link href={`/campaigns/${c.campaignId}`} className="hover:text-brand">
                          {c.title}
                        </Link>
                      </td>
                      <td className="py-3.5 text-ink/60">{c.conversions}</td>
                      <td className="py-3.5 text-right text-ink/60">{payoutLabel(c)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
