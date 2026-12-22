"use client"; // signing out ends with a full page load, which clears cached private pages

import { signOut } from "next-auth/react";
import { buttonClass } from "@/components/ui/button";

export function SignOutButton({ quiet = false, className = "" }: { quiet?: boolean; className?: string }) {
  return (
    <button type="button" className={`${buttonClass(quiet ? "quiet" : "secondary")} ${className}`} onClick={() => signOut({ redirectTo: "/" })}>
      Sign out
    </button>
  );
}
