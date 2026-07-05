"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/Icon";
import CopyButton from "@/components/CopyButton";
import { type Campaign, weeklySales } from "@/lib/dashboard";

const maxBar = Math.max(...weeklySales.map((d) => d.value));
const card = "rounded-2xl border border-ink/10 bg-white p-6";

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-white p-5">
      <p className="text-sm text-ink/55">{label}</p>
      <p className="mt-2 text-[24px] font-bold leading-none">{value}</p>
      <p className="mt-2 text-xs text-ink/45">{sub}</p>
    </div>
  );
}

export default function CampaignBrief({ campaign: c }: { campaign: Campaign }) {
  const [accepted, setAccepted] = useState(false);
  const [checks, setChecks] = useState(c.checklist.map((i) => i.done));
  const [proof, setProof] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const done = checks.filter(Boolean).length;

  const toggle = (i: number) =>
    setChecks((prev) => prev.map((v, n) => (n === i ? !v : v)));

  return (
    <>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link
            href="/campaigns"
            aria-label="Back to campaigns"
            className="mt-1 flex h-8 w-8 items-center justify-center rounded-lg text-ink/60 transition-colors hover:bg-ink/5"
          >
            <Icon name="arrow-left" size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold sm:text-[28px]">{c.product}</h1>
            <p className="mt-1 text-sm text-ink/55">{c.brand} · {c.id}</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setAccepted((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-colors ${
              accepted ? "bg-green-600 text-white" : "bg-brand text-white hover:opacity-90"
            }`}
          >
            {accepted ? "Brief accepted" : "Accept Brief"} <Icon name="check" size={16} />
          </button>
          <Link
            href="/campaigns"
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90"
          >
            <Icon name="arrow-up-right" size={16} /> View product
          </Link>
        </div>
      </div>

      {/* Brief hero */}
      <div className="relative mt-6 overflow-hidden rounded-2xl bg-[#161616] p-7 text-white">
        <div
          aria-hidden
          className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(var(--color-brand) 1px,transparent 1px),linear-gradient(90deg,var(--color-brand) 1px,transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative flex flex-wrap gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold">
            <span className="h-1.5 w-1.5 rounded-full bg-green-400" /> {c.status}
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" /> CPA · ₦{c.cpa.toLocaleString()} / sale
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold">
            <Icon name="calendar" size={13} className="text-brand" /> {c.window}
          </span>
        </div>
        <h2 className="relative mt-5 text-[26px] font-bold">{c.product}</h2>
        <p className="relative mt-3 max-w-2xl text-sm leading-relaxed text-white/70">
          {c.description}
        </p>
      </div>

      {/* Stat cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Clicks" value={c.clicks.toLocaleString()} sub="this campaign" />
        <Stat label="Conversions" value={String(c.conversions)} sub="CPA model" />
        <Stat label="Conversion rate" value={c.conversionRate} sub="vs 2.4% avg" />
        <Stat label="Earned" value={c.earned} sub="paid next Monday" />
      </div>

      {/* Two-column body */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        {/* Left column */}
        <div className="flex flex-col gap-6">
          {/* Tracking link + promo */}
          <div className={card}>
            <p className="font-bold">Your tracking link &amp; promo code</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-sm font-bold">UTM link</span>
                  <CopyButton value={c.utmLink} className="text-xs font-bold text-brand" />
                </div>
                <p className="break-all rounded-xl bg-ink/[0.04] p-3 font-mono text-xs text-ink/60">
                  {c.utmLink}
                </p>
              </div>
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-sm font-bold">Promo code</span>
                  <CopyButton value={c.promoCode} className="text-xs font-bold text-brand" />
                </div>
                <div className="flex h-[calc(100%-26px)] items-center justify-center rounded-xl bg-brand py-6 text-xl font-bold tracking-wide text-white">
                  {c.promoCode}
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { l: "WhatsApp", i: "share" },
                { l: "Instagram", i: "share" },
                { l: "X/Twitter", i: "share" },
                { l: "Copy Hashtags", i: "copy" },
              ].map((b) => (
                <button
                  key={b.l}
                  className="inline-flex items-center gap-2 rounded-lg border border-ink/15 px-4 py-2.5 text-sm font-bold transition-colors hover:border-ink/40"
                >
                  <Icon name={b.i} size={14} /> {b.l}
                </button>
              ))}
            </div>
          </div>

          {/* Do / Don't */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-green-600/20 bg-green-600/[0.05] p-5">
              <p className="flex items-center gap-2 font-bold">
                <Icon name="check" size={16} className="text-green-600" /> Do
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-ink/70">
                {c.dos.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <Icon name="check" size={14} className="mt-0.5 shrink-0 text-green-600" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-5">
              <p className="flex items-center gap-2 font-bold">
                <Icon name="close" size={16} className="text-red-500" /> Don&apos;t
              </p>
              <ul className="mt-3 space-y-2.5 text-sm text-ink/70">
                {c.donts.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <Icon name="close" size={14} className="mt-0.5 shrink-0 text-red-500" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Creative assets */}
          <div className={card}>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold">Creative assets</p>
                <p className="text-xs text-ink/50">Branded files ready to drop into your post.</p>
              </div>
              <button className="inline-flex items-center gap-2 rounded-lg border border-ink/15 px-4 py-2.5 text-sm font-bold transition-colors hover:border-ink/40">
                <Icon name="download" size={14} /> Download all
              </button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {c.assets.map((a) => (
                <div key={a.title} className="rounded-xl border border-ink/10 p-3">
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-lg bg-ink/5">
                    <Image src={c.image} alt="" fill sizes="200px" className="object-cover" />
                  </span>
                  <p className="mt-2.5 text-sm font-bold">{a.title}</p>
                  <p className="text-xs text-ink/50">{a.meta}</p>
                  <button className="mt-2.5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand py-2 text-xs font-bold text-white transition-opacity hover:opacity-90">
                    <Icon name="download" size={13} /> Download
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 7-day performance */}
          <div className={card}>
            <p className="font-bold">7-day performance</p>
            <p className="text-xs text-ink/50">Clicks driven by your link this week.</p>
            <div className="mt-6 flex h-48 items-stretch gap-3 sm:gap-5">
              {weeklySales.map((d) => (
                <div key={d.day} className="flex h-full flex-1 flex-col items-center gap-2">
                  <div className="flex w-full flex-1 items-end">
                    <div
                      className="w-full rounded-t-md bg-brand"
                      style={{ height: `${(d.value / maxBar) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-ink/50">{d.day}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          {/* Posting checklist */}
          <div className={card}>
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-2 font-bold">
                <Icon name="check" size={16} className="text-brand" /> Posting checklist
              </p>
              <span className="text-sm font-bold text-ink/50">{done}/{checks.length}</span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/10">
              <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(done / checks.length) * 100}%` }} />
            </div>
            <div className="mt-4 space-y-1">
              {c.checklist.map((item, i) => (
                <label key={item.label} className="flex cursor-pointer items-center gap-3 rounded-lg py-2">
                  <input type="checkbox" checked={checks[i]} onChange={() => toggle(i)} className="h-4 w-4 accent-brand" />
                  <span className={`text-sm ${checks[i] ? "text-ink/40 line-through" : "text-ink/80"}`}>
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Deliverables */}
          <div className={card}>
            <p className="flex items-center gap-2 font-bold">
              <Icon name="check" size={16} className="text-brand" /> Deliverables
            </p>
            <div className="mt-4 space-y-3">
              {c.deliverables.map((d) => (
                <div key={d} className="flex items-center gap-3 rounded-xl border border-ink/10 px-4 py-3 text-sm font-bold">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-brand" /> {d}
                </div>
              ))}
            </div>
          </div>

          {/* Submit proof */}
          <div className={card}>
            <p className="flex items-center gap-2 font-bold">
              <Icon name="send" size={16} className="text-brand" /> Submit proof of post
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink/55">
              Paste your post URL once it&apos;s live. We verify within 24h and
              conversions auto-track via UTM.
            </p>
            {submitted ? (
              <p className="mt-4 flex items-center gap-2 rounded-xl bg-green-600/10 px-4 py-3 text-sm font-bold text-green-700">
                <Icon name="check" size={16} /> Submitted — under review.
              </p>
            ) : (
              <form
                className="mt-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (proof.trim()) setSubmitted(true);
                }}
              >
                <input
                  value={proof}
                  onChange={(e) => setProof(e.target.value)}
                  placeholder="https://instagram.com/..."
                  className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand"
                />
                <button className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-bold text-white transition-opacity hover:opacity-90">
                  <Icon name="send" size={15} /> Submit for review
                </button>
              </form>
            )}
          </div>

          {/* Compliance */}
          <div className={card}>
            <p className="flex items-center gap-2 font-bold">
              <Icon name="clock" size={16} className="text-brand" /> Compliance
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink/60">
              Disclose the paid partnership in your caption (e.g. #ad or &ldquo;Paid
              partnership with Daniliya&rdquo;). Posts without disclosure are not
              eligible for payout.
            </p>
          </div>

          {/* Need help */}
          <div className={card}>
            <p className="flex items-center gap-2 font-bold">
              <Icon name="send" size={16} className="text-brand" /> Need help?
            </p>
            <p className="mt-2 text-xs leading-relaxed text-ink/60">
              Your campaign manager replies in under 4 hours during business days.
            </p>
            <button className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-sm font-bold text-white transition-opacity hover:opacity-90">
              <Icon name="send" size={15} /> Message the team
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
