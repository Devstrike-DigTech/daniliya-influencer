"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import Icon from "@/components/Icon";
import {
  payoutLabel,
  titleCase,
  type Campaign,
  type CampaignStatus,
} from "@/lib/influencer";

/** Tabs mirror the API's campaign statuses exactly. */
const TABS = ["All", "ACTIVE", "PAUSED", "ENDED"] as const;

const statusStyle: Record<string, string> = {
  ACTIVE: "bg-green-600/12 text-green-700",
  PAUSED: "bg-amber-500/15 text-amber-700",
  ENDED: "bg-red-500/12 text-red-600",
  DRAFT: "bg-ink/10 text-ink/60",
};

function Metric({ value, label }: { value: string | number; label: string }) {
  return (
    <div>
      <p className="text-[19px] font-bold tabular-nums">{value}</p>
      <p className="text-xs text-ink/45">{label}</p>
    </div>
  );
}

/**
 * Removed for lack of API backing: the per-campaign "Clicks" metric (the API's
 * `clicks` is permanently 0 — nothing tracks link clicks) and the "Earned"
 * metric (earnings records carry no campaign reference, so per-campaign
 * earnings cannot be computed). "Scheduled" is not an API status and is gone.
 */
export default function CampaignsView({
  campaigns,
  loaded,
}: {
  campaigns: Campaign[];
  loaded: boolean;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return campaigns
      .filter((c) => tab === "All" || c.status === (tab as CampaignStatus))
      .filter(
        (c) =>
          !q ||
          c.title.toLowerCase().includes(q) ||
          c.promoCode.toLowerCase().includes(q),
      );
  }, [campaigns, tab, query]);

  return (
    <>
      <h1 className="text-2xl font-bold sm:text-[28px]">My campaigns</h1>
      <p className="mt-1 text-sm text-ink/55">
        Pick a brief, grab your link or promo code, and start posting.
      </p>

      {/* Toolbar */}
      <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="flex flex-1 items-center gap-2.5 rounded-xl border border-ink/15 bg-white px-4 py-3">
          <Icon name="search" size={16} className="text-ink/40" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campaigns..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink/35"
          />
        </label>
        <div className="flex gap-1 rounded-xl bg-ink/5 p-1">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                tab === t ? "bg-brand text-white" : "text-ink/55 hover:text-ink"
              }`}
            >
              {t === "All" ? t : titleCase(t)}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      {!loaded ? (
        <p className="mt-14 text-center text-sm text-ink/50">
          We couldn&apos;t load your campaigns just now. Please refresh.
        </p>
      ) : campaigns.length === 0 ? (
        <p className="mt-14 text-center text-sm text-ink/50">
          You have no campaigns yet. A brand manager assigns briefs to you —
          they appear here as soon as one is assigned.
        </p>
      ) : list.length === 0 ? (
        <p className="mt-14 text-center text-sm text-ink/50">
          No {tab !== "All" ? titleCase(tab).toLowerCase() : ""} campaigns match your search.
        </p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => (
            <Link
              key={c.campaignId}
              href={`/campaigns/${c.campaignId}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-white transition-colors hover:border-brand/40"
            >
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/15 text-brand">
                    <Icon name="megaphone" size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs text-ink/45">Campaign</p>
                    <p className="truncate text-[15px] font-bold">{c.title}</p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Metric value={c.conversions} label="Conversions" />
                  <Metric value={c.submissions.length} label="Posts submitted" />
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-green-600/12 px-3 py-1 text-xs font-bold text-green-700">
                    {payoutLabel(c)}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      statusStyle[c.status] ?? statusStyle.DRAFT
                    }`}
                  >
                    {titleCase(c.status)}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-ink/5 pt-4 text-sm">
                  <span className="font-mono text-xs uppercase tracking-wide text-ink/55">
                    {c.promoCode}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-bold text-brand">
                    <Icon name="arrow-right" size={14} /> Open brief
                  </span>
                </div>
              </div>
              <span
                aria-hidden
                className={`h-1.5 w-full ${c.accepted ? "bg-brand" : "bg-ink/15"}`}
              />
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
