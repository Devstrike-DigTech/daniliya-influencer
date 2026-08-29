"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import Icon from "@/components/Icon";
import CopyButton from "@/components/CopyButton";
import { LANDING_URL, naira } from "@/lib/dashboard";
import { isLive, money, titleCase, type Campaign } from "@/lib/influencer";
import { acceptBrief, submitPost, type ActionState } from "./actions";

const card = "rounded-2xl border border-ink/10 bg-white p-6";

const statusDot: Record<string, string> = {
  ACTIVE: "bg-green-400",
  PAUSED: "bg-amber-400",
  ENDED: "bg-red-400",
  DRAFT: "bg-white/40",
};
const submissionStyle: Record<string, string> = {
  SUBMITTED: "bg-amber-500/15 text-amber-700",
  APPROVED: "bg-green-600/12 text-green-700",
  REJECTED: "bg-red-500/12 text-red-600",
};

const DOS = [
  "Lead with a personal hook in the first 3 seconds",
  "Show the product on camera with good lighting",
  "Verbally mention the promo code at least once",
  "Pin a comment with your tracking link",
];
const DONTS = [
  "Don't make medical, income or guaranteed-return claims",
  "Don't use copyrighted music without a licence",
  "Don't bundle with other brand promotions in the same post",
  "Don't shorten the tracking link — attribution will break",
];
const CHECKLIST = [
  "Add your tracking link to bio / pinned comment",
  "Mention the promo code on camera",
  "Publish the post within the campaign window",
  "Include the #ad paid-partnership disclosure",
  "Submit proof of post to Daniliya",
];

const cpaLabel = (c: Campaign) =>
  c.payoutModel === "FLAT" ? `CPA · ${naira(money(c.cpa))}` : `${money(c.commissionRate)}% commission`;
const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

function Stat({ icon, label, value, sub }: { icon: string; label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5">
      <div className="flex items-start justify-between">
        <p className="text-sm text-ink/55">{label}</p>
        <Icon name={icon} size={16} className="text-brand" />
      </div>
      <p className="mt-2 text-[24px] font-bold leading-none">{value}</p>
      <p className="mt-2 text-xs text-ink/45">{sub}</p>
    </div>
  );
}

export default function CampaignBrief({ campaign: c }: { campaign: Campaign }) {
  const live = isLive(c);
  const [acceptState, setAcceptState] = useState<ActionState>(null);
  const [accepting, startAccept] = useTransition();
  const [done, setDone] = useState<Record<number, boolean>>({});
  const [submitState, submitAction, submitting] = useActionState<ActionState, FormData>(
    submitPost.bind(null, c.campaignId),
    null,
  );

  const onAccept = () => startAccept(async () => setAcceptState(await acceptBrief(c.campaignId)));

  const rate = c.clicks > 0 ? ((c.conversions / c.clicks) * 100).toFixed(1) : "0";
  const cmpRef = `CMP-${c.campaignId.slice(0, 4).toUpperCase()}`;
  const checkedCount = Object.values(done).filter(Boolean).length;

  return (
    <>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link href="/campaigns" aria-label="Back to campaigns" className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg text-ink/60 transition-colors hover:bg-ink/5">
            <Icon name="arrow-left" size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold sm:text-[28px]">{c.title}</h1>
            <p className="mt-1 text-sm text-ink/55">{c.brand} · {cmpRef}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {c.accepted ? (
            <span className="inline-flex items-center gap-2 rounded-xl bg-green-600/12 px-5 py-3 text-sm font-bold text-green-700">
              <Icon name="check" size={16} /> Brief accepted
            </span>
          ) : live ? (
            <button onClick={onAccept} disabled={accepting} className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60">
              {accepting ? "Accepting…" : "Accept brief"} <Icon name="check" size={16} />
            </button>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-xl bg-ink/5 px-5 py-3 text-sm font-bold text-ink/50">
              <Icon name="clock" size={16} /> Closed
            </span>
          )}
          {c.productSlug && (
            <a href={`${LANDING_URL}/shop/${c.productSlug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-coal px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90">
              <Icon name="link" size={16} /> View product
            </a>
          )}
        </div>
      </div>
      {acceptState && (
        <p className={`mt-2 text-xs font-bold ${acceptState.ok ? "text-green-700" : "text-red-600"}`}>{acceptState.message}</p>
      )}

      {/* Brief hero */}
      <div className="relative mt-6 overflow-hidden rounded-2xl bg-[#161616] p-7 text-white">
        <div aria-hidden className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-[0.07]" style={{ backgroundImage: "linear-gradient(var(--color-brand) 1px,transparent 1px),linear-gradient(90deg,var(--color-brand) 1px,transparent 1px)", backgroundSize: "40px 40px" }} />
        <div className="relative flex flex-wrap gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold">
            <span className={`h-1.5 w-1.5 rounded-full ${statusDot[c.status] ?? statusDot.DRAFT}`} /> {titleCase(c.status)}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" /> {cpaLabel(c)} / sale
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold text-brand">
            <Icon name="calendar" size={13} /> {fmtDate(c.startDate)} → {fmtDate(c.endDate)}
          </span>
        </div>
        <h2 className="relative mt-5 text-[26px] font-bold">{c.title}</h2>
        <p className="relative mt-3 max-w-2xl text-sm leading-relaxed text-white/70">{c.brief}</p>
      </div>

      {/* Real stat cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon="link" label="Clicks" value={c.clicks.toLocaleString()} sub="this campaign" />
        <Stat icon="grid" label="Conversions" value={String(c.conversions)} sub={c.payoutModel === "FLAT" ? "CPA model" : "commission model"} />
        <Stat icon="percent" label="Conversion rate" value={`${rate}%`} sub="clicks → sales" />
        <Stat icon="wallet" label="Earned" value={naira(money(c.earned))} sub="paid next Monday" />
      </div>

      {/* Two-column body */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="flex flex-col gap-6">
          {/* Tracking link + promo */}
          <div className={card}>
            <p className="font-bold">Your tracking link &amp; promo code</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-sm font-bold">Tracking link</span>
                  <CopyButton value={c.trackLink} className="text-xs font-bold text-brand" />
                </div>
                <p className="break-all rounded-xl bg-ink/[0.04] p-3 font-mono text-xs text-ink/60">{c.trackLink}</p>
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-sm font-bold">Promo code</span>
                  <CopyButton value={c.promoCode} className="text-xs font-bold text-brand" />
                </div>
                <div className="flex h-[calc(100%-26px)] items-center justify-center rounded-xl bg-brand py-6 text-xl font-bold tracking-wide text-white">{c.promoCode}</div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`https://wa.me/?text=${encodeURIComponent(c.trackLink)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl bg-coal px-4 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90">
                <Icon name="share" size={15} /> WhatsApp
              </a>
              <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(c.trackLink)}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-ink/15 px-4 py-2.5 text-sm font-bold transition-colors hover:bg-ink/5">
                <Icon name="share" size={15} /> X / Twitter
              </a>
              <CopyButton value={c.trackLink} className="rounded-xl border border-ink/15 px-4 py-2.5 text-sm font-bold transition-colors hover:bg-ink/5" />
            </div>
          </div>

          {/* Do / Don't */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-green-200 bg-green-50/60 p-5">
              <p className="flex items-center gap-2 font-bold text-green-700"><Icon name="check" size={16} /> Do</p>
              <ul className="mt-3 space-y-2 text-sm text-ink/70">
                {DOS.map((t) => <li key={t} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-500" /> {t}</li>)}
              </ul>
            </div>
            <div className="rounded-2xl border border-red-200 bg-red-50/60 p-5">
              <p className="flex items-center gap-2 font-bold text-red-600"><Icon name="close" size={16} /> Don&apos;t</p>
              <ul className="mt-3 space-y-2 text-sm text-ink/70">
                {DONTS.map((t) => <li key={t} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-400" /> {t}</li>)}
              </ul>
            </div>
          </div>

          {/* Submissions */}
          <div className={card}>
            <p className="flex items-center gap-2 font-bold"><Icon name="send" size={16} className="text-brand" /> Your submitted posts</p>
            {c.submissions.length === 0 ? (
              <p className="mt-3 text-sm text-ink/55">You haven&apos;t submitted a post for this campaign yet.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {c.submissions.map((s, i) => (
                  <li key={`${s.postUrl}-${i}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink/10 px-4 py-3">
                    <a href={s.postUrl} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-sm font-bold text-ink hover:text-brand">{s.postUrl}</a>
                    <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${submissionStyle[s.status] ?? "bg-ink/10 text-ink/60"}`}>{titleCase(s.status)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          {/* Posting checklist */}
          <div className={card}>
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 font-bold"><Icon name="check" size={16} className="text-brand" /> Posting checklist</p>
              <span className="text-sm font-bold text-ink/45">{checkedCount}/{CHECKLIST.length}</span>
            </div>
            <ul className="mt-4 space-y-2.5">
              {CHECKLIST.map((t, i) => (
                <li key={t}>
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm text-ink/70">
                    <input type="checkbox" checked={!!done[i]} onChange={(e) => setDone((d) => ({ ...d, [i]: e.target.checked }))} className="mt-0.5 h-4 w-4 shrink-0 accent-brand" />
                    <span className={done[i] ? "line-through text-ink/40" : ""}>{t}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>

          {/* Submit proof */}
          <div className={card}>
            <p className="flex items-center gap-2 font-bold"><Icon name="send" size={16} className="text-brand" /> Submit proof of post</p>
            <p className="mt-1 text-xs leading-relaxed text-ink/55">Paste your post URL once it&apos;s live. Conversions track via your promo code and tracking link.</p>
            {!live ? (
              <p className="mt-4 rounded-xl bg-ink/5 px-4 py-3 text-sm text-ink/60">This campaign is {c.status.toLowerCase()} — new posts can no longer be submitted.</p>
            ) : !c.accepted ? (
              <p className="mt-4 rounded-xl bg-amber-500/10 px-4 py-3 text-sm font-bold text-amber-700">Accept the brief first, then you can submit your post.</p>
            ) : (
              <form action={submitAction} className="mt-4">
                <input name="postUrl" type="url" required defaultValue={submitState?.ok ? "" : (submitState?.postUrl ?? "")} key={submitState?.ok ? "clear" : (submitState?.postUrl ?? "empty")} placeholder="https://instagram.com/p/..." className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand" />
                <label className="mt-3 flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-ink/70">
                  <input type="checkbox" name="hasAdDisclosure" className="mt-0.5 h-4 w-4 shrink-0 accent-brand" />
                  My post carries the paid-partnership disclosure (#ad).
                </label>
                <button disabled={submitting} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60">
                  <Icon name="send" size={15} /> {submitting ? "Submitting…" : "Submit for review"}
                </button>
              </form>
            )}
            {submitState && (
              <p className={`mt-3 rounded-xl px-4 py-3 text-sm font-bold ${submitState.ok ? "bg-green-600/10 text-green-700" : "bg-red-500/10 text-red-600"}`}>{submitState.message}</p>
            )}
          </div>

          {/* Compliance */}
          <div className={card}>
            <p className="flex items-center gap-2 font-bold"><Icon name="shield-check" size={16} className="text-brand" /> Compliance</p>
            <p className="mt-2 text-xs leading-relaxed text-ink/60">Disclose the paid partnership in your caption (e.g. #ad or &ldquo;Paid partnership with Daniliya&rdquo;). Posts without disclosure are not eligible for payout.</p>
          </div>
        </div>
      </div>
    </>
  );
}
