"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/Icon";
import { dashboardNav } from "@/lib/dashboard";
import type { Me } from "@/lib/influencer";

/** Chrome data, fetched once in the root layout. */
type ShellProps = {
  /** GET /auth/me — null on the auth/onboarding pages. */
  user: Me | null;
  children: React.ReactNode;
};

const initials = (u: Me | null) =>
  u ? `${u.firstName?.[0] ?? ""}${u.lastName?.[0] ?? ""}`.toUpperCase() : "";

const fullName = (u: Me | null) =>
  u ? `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() : "";

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {dashboardNav.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${
              active ? "bg-brand text-white" : "text-white/60 hover:bg-white/5 hover:text-white"
            }`}
          >
            <Icon name={item.icon} size={18} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarBody({
  user,
  onNavigate,
}: {
  user: Me | null;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  // Revokes the refresh token server-side and clears both httpOnly cookies. A
  // plain link to /login would leave them intact and the proxy would silently
  // sign the user straight back in.
  const signOut = async () => {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/login");
    router.refresh();
  };

  return (
    <div className="flex h-full flex-col p-4 text-white">
      <Link href="/" onClick={onNavigate} className="flex items-center gap-2.5 px-1">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white">
          <Image src="/images/brand/emblem.png" alt="" width={32} height={32} className="h-7 w-7 object-contain" />
        </span>
        <span className="leading-tight">
          <span className="block text-xl font-bold text-brand">Daniliya</span>
          <span className="block text-[11px] font-bold uppercase tracking-wide text-white/45">
            Influencer
          </span>
        </span>
      </Link>

      {/* The creator "code" that used to sit here (with a copy button) is gone:
          the API's code is a raw cuid, not a shareable handle. The shareable
          things — promo code and UTM link — are per campaign. */}
      <div className="mt-5 rounded-2xl bg-white/[0.06] p-4">
        <p className="truncate text-sm font-bold">{fullName(user) || "—"}</p>
        <p className="truncate text-xs text-white/55">{user?.email ?? ""}</p>
      </div>

      <div className="mt-5 flex-1">
        <NavLinks onNavigate={onNavigate} />
      </div>

      <Link
        href="/profile"
        onClick={onNavigate}
        className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-white/5"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
          {initials(user)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">{user?.firstName ?? "—"}</span>
          <span className="block truncate text-xs text-white/50">Profile</span>
        </span>
        <Icon name="chevron-right" size={16} className="text-white/40" />
      </Link>
      <button
        onClick={signOut}
        disabled={signingOut}
        className="mt-2 flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold text-red-400 transition-colors hover:bg-white/5 disabled:opacity-60"
      >
        <Icon name="logout" size={18} /> {signingOut ? "Signing out…" : "Sign out"}
      </button>
    </div>
  );
}

export default function DashboardShell({ user, children }: ShellProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Onboarding (/join) and the auth pages bring their own chrome.
  const bare = ["/join", "/login", "/forgot-password", "/reset-password"];
  if (pathname && bare.some((r) => pathname.startsWith(r))) return <>{children}</>;

  return (
    <div className="min-h-screen bg-paper lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 bg-[#161616] lg:block">
        <SidebarBody user={user} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-[280px] bg-[#161616] shadow-xl">
            <SidebarBody user={user} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink/10 bg-white/90 px-4 backdrop-blur sm:px-8">
          <button
            aria-label="Menu"
            onClick={() => setOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-ink lg:hidden"
          >
            <Icon name="menu" size={22} />
          </button>
          <p className="hidden text-[15px] font-bold lg:block">
            Hello, {user?.firstName ?? "there"} 👋
          </p>
          <div className="ml-auto flex items-center gap-4">
            {/* The notifications bell was removed — there is no notifications
                endpoint, so it could only ever be decoration. */}
            <Link href="/profile" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                {initials(user)}
              </span>
              <span className="hidden min-w-0 sm:block">
                <span className="block truncate text-sm font-bold leading-tight">
                  {user?.firstName ?? "—"}
                </span>
                <span className="block truncate text-xs text-ink/50">{user?.email ?? ""}</span>
              </span>
            </Link>
          </div>
        </header>

        <main className="px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
