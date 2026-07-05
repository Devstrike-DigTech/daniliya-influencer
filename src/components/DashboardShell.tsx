"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Icon from "@/components/Icon";
import CopyButton from "@/components/CopyButton";
import { creator, dashboardNav } from "@/lib/dashboard";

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

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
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

      <div className="mt-5 flex items-center justify-between rounded-2xl bg-white/[0.06] p-4">
        <div>
          <p className="text-sm font-bold">{creator.firstName}</p>
          <p className="text-xs text-white/55">{creator.code}</p>
        </div>
        <CopyButton value={creator.code} className="rounded-lg bg-white/10 p-2 text-white" />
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
          {creator.initials}
        </span>
        <span className="flex-1">
          <span className="block text-sm font-bold">{creator.firstName}</span>
          <span className="block text-xs text-white/50">{creator.code}</span>
        </span>
        <Icon name="chevron-right" size={16} className="text-white/40" />
      </Link>
      <a
        href="/login"
        className="mt-2 flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold text-red-400 transition-colors hover:bg-white/5"
      >
        <Icon name="logout" size={18} /> Sign out
      </a>
    </div>
  );
}

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Onboarding (/join) and the auth pages bring their own chrome.
  const bare = ["/join", "/login", "/forgot-password", "/reset-password"];
  if (pathname && bare.some((r) => pathname.startsWith(r))) return <>{children}</>;

  return (
    <div className="min-h-screen bg-paper lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[260px] shrink-0 bg-[#161616] lg:block">
        <SidebarBody />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-[280px] bg-[#161616] shadow-xl">
            <SidebarBody onNavigate={() => setOpen(false)} />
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
            Hello, {creator.firstName} 👋
          </p>
          <div className="ml-auto flex items-center gap-4">
            <button
              aria-label="Notifications"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/10 text-ink/60 transition-colors hover:bg-ink/5"
            >
              <Icon name="bell" size={18} />
            </button>
            <Link href="/profile" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                {creator.initials}
              </span>
              <span className="hidden sm:block">
                <span className="block text-sm font-bold leading-tight">{creator.firstName}</span>
                <span className="block text-xs text-ink/50">{creator.code}</span>
              </span>
            </Link>
          </div>
        </header>

        <main className="px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
