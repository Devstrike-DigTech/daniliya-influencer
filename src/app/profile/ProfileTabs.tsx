"use client";

import { useActionState, useState } from "react";
import Icon from "@/components/Icon";
import PasswordField from "@/components/PasswordField";
import {
  shortDate,
  titleCase,
  type KycMe,
  type Me,
  type OnboardingStatus,
} from "@/lib/influencer";
import type { Bank } from "@/components/onboarding/BankAccountFields";
import { changePassword, type PasswordState } from "./actions";
import KycModal from "./KycModal";

const TABS = ["Personal & KYC", "Security"] as const;
const label = "mb-1.5 block text-sm font-bold";
const readonly =
  "w-full rounded-xl border border-ink/10 bg-paper px-4 py-3 text-sm text-ink/80";
const card = "rounded-2xl border border-ink/10 bg-white p-6";

/**
 * Everything here is read-only: there is no profile-update endpoint, so the
 * editable niche / following / bio / social-handle / bank inputs and their
 * "Save details" button were removed rather than left as controls that do
 * nothing. Niche, follower count and social handles are captured at onboarding
 * but the API never reads them back, so they cannot be displayed at all.
 *
 * Also removed: the Notifications preference toggles (no notifications
 * endpoint), the two-factor-authentication and active-sessions cards (no
 * endpoints), the "Close my account" button (no endpoint), and the creator
 * code panel — the API's code is a raw cuid, not a shareable handle. The only
 * working write on this page is the password change.
 */
export default function ProfileTabs({
  me,
  status,
  kyc,
  bankList,
}: {
  me: Me | null;
  status: OnboardingStatus | null;
  kyc: KycMe | null;
  bankList: Bank[];
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Personal & KYC");
  const [kycModal, setKycModal] = useState<{ needsKyc: boolean } | null>(null);
  const [state, formAction, pending] = useActionState<PasswordState, FormData>(
    changePassword,
    null,
  );

  return (
    <>
      <h1 className="text-2xl font-bold sm:text-[28px]">Profile &amp; KYC</h1>
      <p className="mt-1 text-sm text-ink/55">
        Your account details as they are held by Daniliya.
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
          <div className={card}>
            <p className="font-bold">Personal details</p>
            <p className="mt-1 text-xs text-ink/50">
              These are read-only — the API has no profile-update endpoint.
              Contact support to change them.
            </p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <span className={label}>First name</span>
                <p className={readonly}>{me?.firstName || "—"}</p>
              </div>
              <div>
                <span className={label}>Last name</span>
                <p className={readonly}>{me?.lastName || "—"}</p>
              </div>
              <div>
                <span className={label}>Email</span>
                <p className={`${readonly} truncate`}>{me?.email || "—"}</p>
              </div>
              <div>
                <span className={label}>Phone</span>
                <p className={readonly}>{me?.phone || "—"}</p>
              </div>
              <div>
                <span className={label}>Account type</span>
                <p className={readonly}>{me ? titleCase(me.role) : "—"}</p>
              </div>
              <div>
                <span className={label}>Member since</span>
                <p className={readonly}>{shortDate(me?.createdAt)}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className={card}>
              <p className="flex items-center gap-2 font-bold">
                <Icon name="shield-check" size={16} className="text-green-600" /> Creator status
              </p>
              <p className="mt-3 text-[22px] font-bold">
                {status?.approved
                  ? "Approved creator"
                  : status
                    ? titleCase(status.step)
                    : "—"}
              </p>
              <p className="mt-1.5 text-sm text-ink/55">
                {status?.approved
                  ? "You're cleared to run campaigns assigned to you."
                  : status?.rejectedReason
                    ? status.rejectedReason
                    : "Your application is with the Daniliya team."}
              </p>
              {me && (
                <p className="mt-3 text-xs text-ink/45">
                  Account status: {titleCase(me.status)}
                </p>
              )}
            </div>

            <div className={card}>
              <p className="flex items-center gap-2 font-bold">
                <Icon name="bank" size={16} className="text-brand" /> Payout verification (KYC)
              </p>
              {/* GET /kyc/me returns a status alongside submitted=false, which
                  reads as contradictory — so the submitted flag is shown as the
                  headline and the raw status only as a secondary line. */}
              <p className="mt-3 text-[18px] font-bold">
                {kyc?.submitted ? "Submitted" : "Not submitted"}
              </p>
              {kyc?.status && (
                <p className="mt-1.5 text-sm text-ink/55">
                  Recorded status: {titleCase(kyc.status)}
                </p>
              )}
              {!kyc?.submitted && (
                <button
                  onClick={() => setKycModal({ needsKyc: true })}
                  className="mt-3 inline-block rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                >
                  Complete verification
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
          <div className={card}>
            <p className="font-bold">Change password</p>
            <form action={formAction} className="mt-4 space-y-4">
              <div>
                <label className={label} htmlFor="currentPassword">
                  Current password
                </label>
                <PasswordField
                  id="currentPassword"
                  name="currentPassword"
                  placeholder="Current password"
                />
              </div>
              <div>
                <label className={label} htmlFor="newPassword">
                  New password
                </label>
                <PasswordField
                  id="newPassword"
                  name="newPassword"
                  placeholder="At least 8 characters"
                />
              </div>
              <div>
                <label className={label} htmlFor="confirmPassword">
                  Confirm new password
                </label>
                <PasswordField
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Repeat new password"
                />
              </div>
              {state && (
                <p
                  className={`rounded-xl px-4 py-3 text-sm font-bold ${
                    state.ok ? "bg-green-600/10 text-green-700" : "bg-red-500/10 text-red-600"
                  }`}
                >
                  {state.message}
                </p>
              )}
              <button
                disabled={pending}
                className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {pending ? "Saving…" : "Save password"}
              </button>
            </form>
          </div>
        </div>
      )}

      {kycModal && (
        <KycModal
          bankList={bankList}
          needsKyc={kycModal.needsKyc}
          onClose={() => setKycModal(null)}
        />
      )}
    </>
  );
}
