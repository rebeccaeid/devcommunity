"use client"; // depends on who is signed in, which cached pages can't contain

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useViewer } from "@/components/viewer-provider";
import { SignOutButton } from "./sign-out-button";

export function AccountMenu() {
  const { status, viewer } = useViewer();
  const pathname = usePathname();

  if (status === "loading") {
    return <div aria-hidden="true" className="h-11 w-24 animate-pulse rounded-md bg-surface" />;
  }
  if (!viewer.user) {
    const target = pathname === "/signin" ? "/signin" : `/signin?callbackUrl=${encodeURIComponent(pathname)}`;
    return <Link href={target} className={buttonClass("primary")}>Sign in</Link>;
  }
  return (
    <div className="flex items-center gap-2">
      <Link href="/create" className={`${buttonClass("primary")} max-sm:px-3`}>
        <Icon name="pen" className="size-4" />
        <span className="max-sm:sr-only">Write</span>
      </Link>
      <Link href={`/profile/${viewer.user.username}`} className="flex min-h-11 items-center gap-2 rounded-md px-2 hover:bg-surface">
        <Avatar name={viewer.user.name} image={viewer.user.image} size="sm" />
        <span className="max-w-32 truncate text-sm max-md:sr-only">{viewer.user.name}</span>
      </Link>
      <SignOutButton quiet className="max-sm:hidden" />
    </div>
  );
}
