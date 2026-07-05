import type { Metadata } from "next";
import ProfileTabs from "./ProfileTabs";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return <ProfileTabs />;
}
