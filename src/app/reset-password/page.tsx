import type { Metadata } from "next";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = { title: "Reset password" };

/**
 * The reset token is read from `?token=` on the server and pre-fills the form;
 * users who received the raw code by email paste it in themselves.
 */
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <ResetPasswordForm initialToken={token ?? ""} />;
}
