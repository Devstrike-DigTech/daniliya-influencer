"use client";

import { useActionState, useState } from "react";
import Icon from "@/components/Icon";
import {
  GatedShell,
  OnboardingAside,
  WhatHappensNext,
  type Profile,
} from "@/components/onboarding/shells";
import { submitInfluencerApplication } from "@/app/join/actions";
import { IDLE } from "@/app/join/action-state";

const label = "mb-1.5 block text-sm font-bold";
const base =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";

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

const SOCIALS = [
  ["Instagram", "instagram"],
  ["X / Twitter", "twitter"],
  ["YouTube", "youtube"],
  ["TikTok", "tiktok"],
] as const;

const LINK_FIELDS = ["contentLink1", "contentLink2", "contentLink3"] as const;

export default function RegisterStep({
  profile,
  firstName,
  reapplying,
  rejectedReason,
  nextSteps,
}: {
  profile: Profile;
  firstName: string;
  reapplying: boolean;
  rejectedReason: string | null;
  nextSteps: { text: string; done?: boolean }[];
}) {
  const [state, formAction, pending] = useActionState(
    submitInfluencerApplication,
    IDLE,
  );
  const [followers, setFollowers] = useState("");

  return (
    <GatedShell name={firstName}>
      <p className="max-w-2xl text-sm text-ink/60">
        Tell us about your platform and audience. Every creator application is
        read by a Daniliya reviewer before it is approved.
      </p>

      {reapplying && (
        <div className="mt-5 rounded-2xl bg-red-50 p-5">
          <p className="text-sm font-bold">
            Your last application was <span className="text-red-500">not approved</span>
          </p>
          {/* The reviewer's own words — never a substitute we invented. */}
          <p className="mt-1 text-sm text-ink/65">
            {rejectedReason?.trim()
              ? rejectedReason
              : "No reason was recorded by the reviewer. Update your details below and submit again."}
          </p>
        </div>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
        <form
          action={formAction}
          className="rounded-2xl border border-ink/10 bg-white p-6 sm:p-8"
        >
          <p className="font-bold">Creator application</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="niche">
                Primary niche <span className="text-red-500">*</span>
              </label>
              <select id="niche" name="niche" defaultValue="" className={base} required>
                <option value="" disabled>
                  Select a niche
                </option>
                {niches.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="followerCount">
                Total following (all platforms) <span className="text-red-500">*</span>
              </label>
              {/* The API takes an integer, so only digits are accepted here. */}
              <input
                id="followerCount"
                name="followerCount"
                value={followers}
                onChange={(e) => setFollowers(e.target.value.replace(/\D/g, ""))}
                inputMode="numeric"
                placeholder="How many followers across all socials"
                className={base}
                required
              />
            </div>
          </div>

          <p className="mt-6 font-bold">
            Social handles{" "}
            <span className="text-sm font-normal text-ink/50">(at least one)</span>
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {SOCIALS.map(([lbl, key]) => (
              <div key={key}>
                <label className={label} htmlFor={key}>
                  {lbl}
                </label>
                <input
                  id={key}
                  name={key}
                  placeholder="@handle"
                  className={base}
                  autoComplete="off"
                />
              </div>
            ))}
          </div>

          <p className="mt-6 font-bold">
            Content links{" "}
            <span className="text-sm font-normal text-ink/50">(optional)</span>
          </p>
          {/* Daniliya has no file-upload endpoint, so samples are links to
              content that is already published — nothing here uploads a file. */}
          <p className="mt-1 text-xs text-ink/50">
            Link to posts that show your work. We can&apos;t accept file uploads —
            paste public URLs (Instagram, TikTok, YouTube, a portfolio page).
          </p>
          <div className="mt-4 space-y-4">
            {LINK_FIELDS.map((field, i) => (
              <div key={field}>
                <label className="sr-only" htmlFor={field}>
                  Content link {i + 1}
                </label>
                <input
                  id={field}
                  name={field}
                  type="url"
                  placeholder={`https://… (link ${i + 1})`}
                  className={base}
                />
              </div>
            ))}
          </div>

          {state.error && (
            <p
              role="alert"
              className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600"
            >
              {state.error}
            </p>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <a
              href="/join/role"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-coal py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
            >
              <Icon name="arrow-left" size={16} /> Go Back
            </a>
            <button
              disabled={pending}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? "Submitting…" : "Submit application"}
              {!pending && <Icon name="arrow-right" size={16} />}
            </button>
          </div>
        </form>

        <OnboardingAside profile={profile}>
          <WhatHappensNext steps={nextSteps} />
        </OnboardingAside>
      </div>
    </GatedShell>
  );
}
