import type { Metadata } from "next";
import LoginForm from "@/components/auth/LoginForm";
import { safeNext } from "@/lib/onboarding";

export const metadata: Metadata = { title: "Log in" };

/**
 * `?next=` is read on the server and passed down, so the form needs no
 * `useSearchParams` (and therefore no Suspense boundary).
 */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const next = safeNext((await searchParams).next);
  return <LoginForm next={next} />;
}
