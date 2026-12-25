import type { Metadata } from "next";
import { ProfileView } from "@/features/profile";

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân",
};

export default function ProfilePage() {
  return <ProfileView />;
}
