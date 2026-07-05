"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import {
  GatedShell,
  OnboardingAside,
  WhatHappensNext,
} from "@/components/onboarding/shells";
import { useOnboarding } from "@/components/onboarding/OnboardingContext";
import { nigerianBanks } from "@/lib/data";

const label = "mb-1.5 block text-sm font-bold";
const base =
  "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";

const niches = [
  "Lifestyle & Beauty",
  "Fashion & Style",
  "Food & Cooking",
  "Tech & Gadgets",
  "Fitness & Wellness",
  "Comedy & Entertainment",
  "Business & Finance",
  "Travel",
  "Parenting & Family",
];

const NEXT_STEPS = [
  { text: "We review your application within 24 hours.", done: true },
  { text: "You get Approved or Denied by email & SMS.", done: true },
  { text: "Start earning from brand campaigns." },
];

export default function RegisterStep() {
  const router = useRouter();
  const { profile, firstName } = useOnboarding();

  const [niche, setNiche] = useState("");
  const [following, setFollowing] = useState("");
  const [bio, setBio] = useState("");
  const [socials, setSocials] = useState({ instagram: "", twitter: "", youtube: "", tiktok: "" });
  const [bank, setBank] = useState("");
  const [account, setAccount] = useState("");
  const [touched, setTouched] = useState(false);

  const accountName = bank && account.length === 10 ? "KATE E. ESTHER" : "";
  const hasSocial = Object.values(socials).some((v) => v.trim());

  const errors = {
    niche: !niche ? "Select your primary niche." : "",
    following: !following.trim() ? "Enter your total following." : "",
    bio: !bio.trim() ? "Tell us why you'd be a good fit." : "",
    social: !hasSocial ? "Add at least one social handle." : "",
    bank: !bank ? "Select your bank." : "",
    account: account.length !== 10 ? "Enter your 10-digit account number." : "",
  };
  const isValid = Object.values(errors).every((e) => !e);

  const cls = (err: string) =>
    `${base} ${touched && err ? "border-red-400" : "border-ink/15"}`;
  const Err = ({ msg }: { msg: string }) =>
    touched && msg ? <p className="mt-1.5 text-xs font-medium text-red-500">{msg}</p> : null;

  const setSocial = (k: keyof typeof socials, v: string) =>
    setSocials((s) => ({ ...s, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (isValid) router.push("/join/review");
  };

  return (
    <GatedShell name={firstName}>
      <p className="max-w-2xl text-sm text-ink/60">
        Tell us about your platform and audience. Our team reviews and approves
        creators personally — your data is encrypted and never shared.
      </p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <form noValidate className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8" onSubmit={submit}>
          <p className="font-bold">Creator application</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label}>
                Primary niche <span className="text-red-500">*</span>
              </label>
              <select value={niche} onChange={(e) => setNiche(e.target.value)} className={cls(errors.niche)}>
                <option value="" disabled>Select a niche</option>
                {niches.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
              <Err msg={errors.niche} />
            </div>
            <div>
              <label className={label}>
                Total following (all platforms) <span className="text-red-500">*</span>
              </label>
              <input
                value={following}
                onChange={(e) => setFollowing(e.target.value)}
                placeholder="How many followers across all socials"
                className={cls(errors.following)}
              />
              <Err msg={errors.following} />
            </div>
          </div>
          <div className="mt-4">
            <label className={label}>
              Bio / pitch <span className="text-red-500">*</span>
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Let us know why you'd be a good fit"
              className={`${cls(errors.bio)} min-h-[110px] resize-y`}
            />
            <Err msg={errors.bio} />
          </div>

          <p className="mt-6 font-bold">Social handles <span className="text-sm font-normal text-ink/50">(at least one)</span></p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {([
              ["Instagram", "instagram"],
              ["X / Twitter", "twitter"],
              ["YouTube", "youtube"],
              ["TikTok", "tiktok"],
            ] as const).map(([lbl, key]) => (
              <div key={key}>
                <label className={label}>{lbl}</label>
                <input
                  value={socials[key]}
                  onChange={(e) => setSocial(key, e.target.value)}
                  placeholder="@handle"
                  className={`${base} border-ink/15`}
                />
              </div>
            ))}
          </div>
          {touched && errors.social && (
            <p className="mt-1.5 text-xs font-medium text-red-500">{errors.social}</p>
          )}

          <p className="mt-6 font-bold">Payout account</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label}>
                Bank <span className="text-red-500">*</span>
              </label>
              <select value={bank} onChange={(e) => setBank(e.target.value)} className={cls(errors.bank)}>
                <option value="" disabled>Select your bank</option>
                {nigerianBanks.map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
              <Err msg={errors.bank} />
            </div>
            <div>
              <label className={label}>
                Account Number <span className="text-red-500">*</span>
              </label>
              <input
                value={account}
                onChange={(e) => setAccount(e.target.value.replace(/\D/g, "").slice(0, 10))}
                inputMode="numeric"
                placeholder="10-digit bank account number"
                className={cls(errors.account)}
              />
              <Err msg={errors.account} />
            </div>
          </div>
          <div className="mt-4">
            <label className={label}>Account Name</label>
            <input
              value={accountName}
              readOnly
              placeholder="Your account name will display here"
              className={`${base} border-ink/15 bg-ink/[0.03] text-ink/70`}
            />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => router.push("/join/role")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-coal py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
            >
              <Icon name="arrow-left" size={16} /> Go Back
            </button>
            <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90">
              Proceed <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </form>

        <OnboardingAside profile={profile}>
          <WhatHappensNext steps={NEXT_STEPS} />
        </OnboardingAside>
      </div>
    </GatedShell>
  );
}
