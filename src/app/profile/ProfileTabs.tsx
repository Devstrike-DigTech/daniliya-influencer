"use client";

import { useState } from "react";
import Icon from "@/components/Icon";
import CopyButton from "@/components/CopyButton";
import PasswordField from "@/components/PasswordField";
import { creator, notificationPrefs } from "@/lib/dashboard";

const TABS = ["Personal & KYC", "Security"] as const;
const label = "mb-1.5 block text-sm font-bold";
const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";
const card = "rounded-2xl border border-ink/10 bg-white p-6";

export default function ProfileTabs() {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Personal & KYC");

  return (
    <>
      <h1 className="text-2xl font-bold sm:text-[28px]">Profile &amp; KYC</h1>
      <p className="mt-1 text-sm text-ink/55">
        Keep your details up to date so payouts and verification go smoothly.
      </p>

      {/* Tabs */}
      <div className="mt-6 flex gap-1 rounded-2xl bg-ink/5 p-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
              tab === t ? "bg-white shadow-sm" : "text-ink/55 hover:text-ink"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Personal & KYC" ? (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
          {/* Creator form */}
          <div className={card}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Primary niche</label>
                <select className={input} defaultValue={creator.niche}>
                  <option>{creator.niche}</option>
                  <option>Fashion & Style</option>
                  <option>Food & Cooking</option>
                </select>
              </div>
              <div>
                <label className={label}>Total following (all platforms)</label>
                <input className={input} defaultValue={creator.following} />
              </div>
            </div>
            <div className="mt-4">
              <label className={label}>Bio / pitch</label>
              <textarea className={`${input} min-h-[100px] resize-y`} defaultValue={creator.bio} />
            </div>

            <p className="mt-6 font-bold">Social handles</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {([
                ["Instagram", creator.socials.instagram],
                ["X / Twitter", creator.socials.twitter],
                ["YouTube", creator.socials.youtube],
                ["TikTok", creator.socials.tiktok],
              ] as const).map(([lbl, val]) => (
                <div key={lbl}>
                  <label className={label}>{lbl}</label>
                  <input className={input} defaultValue={val} />
                </div>
              ))}
            </div>

            <p className="mt-6 font-bold">Payout account</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Bank</label>
                <input className={input} defaultValue={creator.bank.name} />
              </div>
              <div>
                <label className={label}>Account number</label>
                <input className={input} defaultValue={creator.bank.masked} />
              </div>
            </div>
            <button className="mt-6 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90">
              Save Details
            </button>
          </div>

          {/* Right column */}
          <div className="flex flex-col gap-6">
            <div className={card}>
              <p className="flex items-center gap-2 font-bold">
                <Icon name="shield-check" size={16} className="text-green-600" /> Verification
              </p>
              <p className="mt-3 text-[22px] font-bold">{creator.verification}</p>
              <p className="mt-1.5 text-sm text-ink/55">
                You&apos;re cleared to run all open Daniliya campaigns.
              </p>
            </div>

            <div className={card}>
              <p className="flex items-center gap-2 font-bold">
                <Icon name="bell" size={16} className="text-brand" /> Notifications
              </p>
              <div className="mt-3 divide-y divide-ink/10">
                {notificationPrefs.map(([t, d, on]) => (
                  <label key={t} className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
                    <span>
                      <span className="block text-sm font-bold">{t}</span>
                      <span className="block text-xs text-ink/50">{d}</span>
                    </span>
                    <input type="checkbox" defaultChecked={on} className="peer sr-only" />
                    <span className="relative h-6 w-11 shrink-0 rounded-full bg-ink/20 transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-5" />
                  </label>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-coal p-6 text-white">
              <p className="text-sm font-bold text-brand">Your creator code</p>
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-white/[0.06] px-4 py-3">
                <span className="font-mono text-lg font-bold tracking-wide">{creator.code}</span>
                <CopyButton value={creator.code} className="rounded-lg bg-white/10 p-2 text-white" />
              </div>
              <p className="mt-3 text-xs text-white/55">
                Used inside every campaign UTM link and promo code you share.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
          <div className={card}>
            <p className="font-bold">Change password</p>
            <div className="mt-4 space-y-4">
              <div>
                <label className={label}>Current password</label>
                <PasswordField placeholder="Current password" />
              </div>
              <div>
                <label className={label}>New password</label>
                <PasswordField placeholder="At least 8 characters" />
              </div>
              <div>
                <label className={label}>Confirm new password</label>
                <PasswordField placeholder="Repeat new password" />
              </div>
              <button className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90">
                Save Password
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <div className={card}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold">Two-factor authentication</p>
                  <p className="mt-1 text-sm text-ink/55">Add an extra layer of security to your account.</p>
                </div>
                <button className="shrink-0 rounded-xl border border-brand px-5 py-2.5 text-sm font-bold text-brand transition-colors hover:bg-brand/10">
                  Enable
                </button>
              </div>
            </div>
            <div className={card}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold">Active sessions</p>
                  <p className="mt-1 text-sm text-ink/55">Devices currently signed in to your account.</p>
                </div>
                <button className="shrink-0 rounded-xl border border-ink/15 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-ink/5">
                  Manage
                </button>
              </div>
            </div>
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
              <p className="font-bold text-red-600">Danger zone</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <a href="/login" className="rounded-xl border border-red-300 px-5 py-2.5 text-sm font-bold text-red-600 transition-colors hover:bg-red-100">
                  Log out
                </a>
                <button className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90">
                  Close my account
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
