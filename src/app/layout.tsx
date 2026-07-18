import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import DashboardShell from "@/components/DashboardShell";
import { apiFetchSafe } from "@/lib/api";
import type { Me } from "@/lib/influencer";
import "./globals.css";

// Fallback until the real Product Sans files are dropped in public/fonts/.
const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-fallback",
});

export const metadata: Metadata = {
  title: {
    default: "Creator Dashboard",
    template: "%s | Daniliya Influencer",
  },
  description:
    "Run brand campaigns, submit your posts and track your CPA earnings on Daniliya.",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Null on the auth/onboarding pages (no session, or no influencer profile
  // yet) — the shell renders those bare anyway.
  const me = await apiFetchSafe<Me>("/auth/me");

  return (
    <html lang="en" className={`${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full">
        <DashboardShell user={me}>{children}</DashboardShell>
      </body>
    </html>
  );
}
