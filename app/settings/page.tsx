import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfileForm } from "@/components/profile/profile-form";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { PageHeader } from "@/components/ui/page-header";
import { getProfile } from "@/lib/services/users";
import { requirePageUser } from "@/lib/session";

export const metadata: Metadata = { title: "Settings" };

// Dynamic: loads the signed-in user's own profile.
export default async function SettingsPage() {
  const user = await requirePageUser("/settings");
  const profile = await getProfile(user.username);
  if (!profile) notFound();
  return (
    <>
      <PageHeader title="Settings">This is what others see on your public profile.</PageHeader>
      <ProfileForm profile={profile} />
      <section aria-labelledby="session-title" className="mt-12 max-w-2xl border-t border-line pt-6">
        <h2 id="session-title" className="mb-3 text-lg font-semibold">Session</h2>
        <SignOutButton />
      </section>
    </>
  );
}
