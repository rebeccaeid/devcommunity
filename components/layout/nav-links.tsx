"use client"; // usePathname() marks the current page

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { useViewer } from "@/components/viewer-provider";
import { personalNav, publicNav } from "@/constants/navigation";

export function NavLinks() {
  const pathname = usePathname();
  const { viewer } = useViewer();
  const items = viewer.user ? [...publicNav, ...personalNav] : publicNav;

  return (
    <ul className="space-y-1">
      {items.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className="flex min-h-11 items-center gap-3 rounded-md px-3 text-soft hover:bg-surface hover:text-text aria-[current=page]:bg-raised aria-[current=page]:text-accent"
            >
              <Icon name={item.icon} />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
