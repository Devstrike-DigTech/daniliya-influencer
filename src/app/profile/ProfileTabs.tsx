"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import Icon from "@/components/Icon";
import CopyButton from "@/components/CopyButton";
import PasswordField from "@/components/PasswordField";
import {
  titleCase,
  type BankAccount,
  type InfluencerProfile,
  type KycMe,
  type Me,
  type OnboardingStatus,
} from "@/lib/influencer";
import type { Bank } from "@/components/onboarding/BankAccountFields";
import {
  changePassword,
  updateProfile,
  type PasswordState,
  type ProfileState,
} from "./actions";
import KycModal from "./KycModal";

const TABS = ["Personal & KYC", "Security"] as const;
const label = "mb-1.5 block text-sm font-bold";
const input =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-sm outline-none transition-colors placeholder:text-ink/35 focus:border-brand";
const card = "rounded-2xl border border-ink/10 bg-white p-6";

const NOTIFS = ["New campaign briefs", "Payout updates", "Weekly performance digest"];

export default function ProfileTabs({
  me,
  status,
  kyc,
  profile,
  banks,
  bankList,
}: {
  me: Me | null;
  status: OnboardingStatus | null;
  kyc: KycMe | null;
  profile: InfluencerProfile | null;
  banks: BankAccount[];
  bankList: Bank[];
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Personal & KYC");
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [kycModal, setKycModal] = useState<{ needsKyc: boolean } | null>(null);
  const [notifs, setNotifs] = useState<Record<string, boolean>>({ 0: true, 1: true, 2: true });
  const [prof, profAction, savingProf] = useActionState<ProfileState, FormData>(updateProfile, null);
  const [pw, pwAction, savingPw] = useActionState<PasswordState, FormData>(changePassword, null);

  const handles = profile?.socialHandles ?? {};
  const code = profile?.influencerCode ?? status?.code ?? "";

  const signOut = async () => {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/login");
    router.refresh();
  };

  return (
    <>
      <h1 className="text-2xl font-bold sm:text-[28px]">Profile &amp; KYC</h1>
      <p className="mt-1 text-sm text-ink/55">
        Keep your details up to date so payouts and verification go smoothly.
      </p>

      <div className="mt-6 flex gap-1 rounded-2xl bg-ink/5 p-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${tab === t ? "bg-white shadow-sm" : "text-ink/55 hover:text-ink"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Personal & KYC" ? (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
          {/* Editable form */}
          <form action={profAction} className={card}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Primary niche</label>
                <input name="niche" defaultValue={profile?.niche ?? ""} placeholder="e.g. Lifestyle" className={input} />
              </div>
              <div>
                <label className={label}>Total following (all platforms)</label>
                <input name="followerCount" inputMode="numeric" defaultValue={profile?.followerCount ?? ""} placeholder="e.g. 230000" className={input} />
              </div>
            </div>
            <div className="mt-4">
              <label className={label}>Bio / pitch</label>
              <textarea name="bio" defaultValue={profile?.bio ?? ""} placeholder="Let us know why you'd be a good fit" className={`${input} min-h-28 resize-y`} />
            </div>

            <p className="mt-6 font-bold">Social handles</p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Instagram</label>
                <input name="instagram" defaultValue={handles.instagram ?? ""} placeholder="@handle" className={input} />
              </div>
              <div>
                <label className={label}>X / Twitter</label>
                <input name="twitter" defaultValue={handles.twitter ?? ""} placeholder="@handle" className={input} />
              </div>
              <div>
                <label className={label}>YouTube</label>
                <input name="youtube" defaultValue={handles.youtube ?? ""} placeholder="@handle" className={input} />
              </div>
              <div>
                <label className={label}>TikTok</label>
                <input name="tiktok" defaultValue={handles.tiktok ?? ""} placeholder="@handle" className={input} />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between">
              <p className="font-bold">Bank &amp; verification</p>
              <span className="rounded-full bg-ink/8 px-3 py-1 text-xs font-bold text-ink/60">
                {kyc?.submitted ? titleCase(kyc.status ?? "PENDING") : "Not verified"}
              </span>
            </div>
            {banks.length === 0 ? (
              <p className="mt-3 text-sm text-ink/55">No payout account on file — add one so your earnings can be disbursed.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {banks.map((b) => (
                  <p key={b.id} className="flex items-center gap-2 text-sm">
                    <Icon name="bank" size={15} className="text-brand" />
                    <span className="font-bold">{b.bankName ?? b.bankCode}</span> · ****{b.accountNumber.slice(-4)}
                    {b.accountName ? ` · ${b.accountName}` : ""}
                  </p>
                ))}
              </div>
            )}
            <button type="button" onClick={() => setKycModal({ needsKyc: !kyc?.submitted })} className="mt-3 inline-flex items-center gap-2 rounded-xl border border-ink/15 px-5 py-2.5 text-sm font-bold transition-colors hover:bg-ink/5">
              <Icon name="plus" size={15} /> {kyc?.submitted ? (banks.length ? "Add another account" : "Add bank account") : "Complete verification"}
            </button>

            {prof && (
              <p className={`mt-5 rounded-xl px-4 py-3 text-sm font-bold ${prof.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"}`}>{prof.message}</p>
            )}
            <button type="submit" disabled={savingProf} className="mt-5 w-full rounded-xl bg-brand py-3.5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60">
              {savingProf ? "Saving…" : "Save changes"}
            </button>
          </form>

          {/* Sidebar */}
          <div className="flex flex-col gap-6">
            <div className={card}>
              <p className="flex items-center gap-2 font-bold">
                <Icon name="shield-check" size={16} className="text-green-600" /> Verification
              </p>
              <p className="mt-3 text-[22px] font-bold">
                {status?.approved ? "Approved creator" : status ? titleCase(status.step) : "—"}
              </p>
              <p className="mt-1.5 text-sm text-ink/55">
                {status?.approved
                  ? "You're cleared to run all open Daniliya campaigns."
                  : status?.rejectedReason ?? "Your application is with the Daniliya team."}
              </p>
            </div>

            <div className={card}>
              <p className="flex items-center gap-2 font-bold"><Icon name="bell" size={16} className="text-brand" /> Notifications</p>
              <div className="mt-4 space-y-3">
                {NOTIFS.map((n, i) => (
                  <div key={n} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-ink/70">{n}</span>
                    <button
                      type="button"
                      onClick={() => setNotifs((s) => ({ ...s, [i]: !s[i] }))}
                      role="switch"
                      aria-checked={!!notifs[i]}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${notifs[i] ? "bg-brand" : "bg-ink/20"}`}
                    >
                      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${notifs[i] ? "left-0.5 translate-x-5" : "left-0.5"}`} />
                    </button>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-ink/45">Saved preferences are coming soon — these transactional emails are on by default.</p>
            </div>

            {code && (
              <div className="overflow-hidden rounded-2xl bg-coal p-6 text-white">
                <p className="text-sm font-bold text-brand">Creator code</p>
                <div className="mt-2 flex items-center gap-3">
                  <p className="font-mono text-lg font-bold">{code}</p>
                  <CopyButton value={code} className="text-brand" />
                </div>
                <p className="mt-3 text-xs text-white/55">Used inside every tracking link to attribute clicks and conversions to you.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-6 space-y-6">
          <div className={card}>
            <p className="flex items-center gap-2 font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand/12 text-brand"><Icon name="lock" size={16} /></span> Password
            </p>
            <form action={pwAction} className="mt-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={label}>Current password</label>
                  <PasswordField name="currentPassword" placeholder="Enter your current password" />
                </div>
                <div>
                  <label className={label}>New password</label>
                  <PasswordField name="newPassword" placeholder="Create a new strong password" />
                </div>
                <div>
                  <label className={label}>Confirm password</label>
                  <PasswordField name="confirmPassword" placeholder="Repeat the new password" />
                </div>
              </div>
              {pw && <p className={`mt-3 text-sm font-bold ${pw.ok ? "text-green-600" : "text-red-600"}`}>{pw.message}</p>}
              <button disabled={savingPw} className="mt-4 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60">
                {savingPw ? "Saving…" : "Save password"}
              </button>
            </form>
          </div>

          <div className={`${card} flex flex-wrap items-center justify-between gap-4`}>
            <div>
              <p className="font-bold">Two-factor authentication</p>
              <p className="mt-0.5 text-sm text-ink/55">Add an extra layer via SMS or authenticator.</p>
            </div>
            <button disabled className="cursor-not-allowed rounded-xl border border-ink/15 px-6 py-2.5 text-sm font-bold text-ink/40">Coming soon</button>
          </div>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <p className="font-bold text-red-600">Danger zone</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-ink/80">Sign out</p>
                <p className="text-xs text-ink/55">Ends this session on this device.</p>
              </div>
              <button onClick={signOut} disabled={signingOut} className="rounded-xl border border-red-300 px-6 py-2.5 text-sm font-bold text-red-600 transition-colors hover:bg-red-100 disabled:opacity-60">
                {signingOut ? "Signing out…" : "Log out"}
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-red-200 pt-4">
              <div>
                <p className="text-sm font-bold text-ink/80">Close my account</p>
                <p className="text-xs text-ink/55">Contact support to close a creator account.</p>
              </div>
              <button disabled className="cursor-not-allowed rounded-xl border border-red-200 px-6 py-2.5 text-sm font-bold text-red-300">Coming soon</button>
            </div>
          </div>
        </div>
      )}

      {kycModal && <KycModal bankList={bankList} needsKyc={kycModal.needsKyc} onClose={() => setKycModal(null)} />}
    </>
  );
}
