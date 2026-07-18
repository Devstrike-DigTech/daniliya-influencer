"use client";

import Link from "next/link";
import Icon from "@/components/Icon";
import { Dots, OnboardingTopbar } from "@/components/onboarding/shells";
import { LANDING_URL } from "@/lib/dashboard";

export default function RejectedStep({
  firstName,
  reason,
}: {
  firstName: string;
  /** The reviewer's note from the API — null if none was recorded. */
  reason: string | null;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-paper">
      <OnboardingTopbar
        name={firstName}
        onExit={() => {
          window.location.href = LANDING_URL;
        }}
      />
      <Dots className="-right-10 top-20" />
      <Dots className="-left-10 bottom-10" />
      <div className="mx-auto max-w-[680px] px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-ink/10 bg-white p-8 text-center sm:p-10">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">
            <Icon name="alert" size={28} />
          </span>
          <span className="mt-4 inline-block rounded-full bg-red-500 px-4 py-1.5 text-xs font-bold text-white">
            Not approved
          </span>
          <h1 className="mt-4 text-2xl font-bold">
            Your application wasn&apos;t approved
          </h1>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink/55">
            Sorry, {firstName}. Read the reviewer&apos;s note below — you can
            update your details and apply again.
          </p>
          <div className="mt-6 rounded-xl bg-red-50 p-5 text-left">
            <p className="text-sm font-bold">
              Reviewer <span className="text-red-500">note</span>
            </p>
            {/* Exactly what the reviewer wrote — never invented copy. */}
            <p className="mt-1 text-sm text-ink/60">
              {reason?.trim() ||
                "No reason was recorded with this decision. Contact support if you need the detail."}
            </p>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <a
              href={LANDING_URL}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-coal py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
            >
              <Icon name="arrow-left" size={16} /> Go home
            </a>
            <Link
              href="/join/register"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
            >
              Apply again <Icon name="arrow-right" size={16} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
