import Form from "next/form";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { AccountMenu } from "./account-menu";
import { MobileMenu } from "./mobile-menu";
import { NavLinks } from "./nav-links";

function Wordmark() {
  return (
    <Link href="/" className="font-mono text-[0.9375rem] font-medium tracking-tight">
      dev<span className="text-accent">/</span>community
    </Link>
  );
}

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[88rem]">
      <a href="#main" className="sr-only z-20 rounded-md bg-accent px-4 py-2 text-on-accent focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line px-4 py-5 lg:flex">
        <div className="mb-7 px-3"><Wordmark /></div>
        <nav aria-label="Main"><NavLinks /></nav>
        <Link href="/about" className="mt-auto px-3 py-2 text-sm text-muted hover:text-text">
          About and guidelines
        </Link>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-line bg-ink">
          <div className="flex min-h-16 items-center gap-3 px-4 sm:px-8">
            <MobileMenu />
            <div className="max-md:hidden lg:hidden"><Wordmark /></div>
            <Form action="/search" role="search" className="relative min-w-0 max-w-md flex-1">
              <label htmlFor="site-search" className="sr-only">Search blogs, communities and developers</label>
              <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input
                id="site-search"
                name="q"
                type="search"
                required
                minLength={2}
                maxLength={100}
                placeholder="Search"
                className="h-11 w-full rounded-md border border-line bg-surface pr-3 pl-9 placeholder:text-muted"
              />
            </Form>
            <div className="ml-auto"><AccountMenu /></div>
          </div>
        </header>
        <main id="main" className="flex-1 px-4 py-8 sm:px-8">{children}</main>
        <footer className="border-t border-line px-4 py-5 text-sm text-muted sm:px-8 lg:hidden">
          <Link href="/about" className="hover:text-text">About and guidelines</Link>
        </footer>
      </div>
    </div>
  );
}
