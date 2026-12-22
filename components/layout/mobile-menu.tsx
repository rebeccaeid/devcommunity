"use client"; // opens and closes the menu, and closes it after navigation

import { useRef } from "react";
import { Icon } from "@/components/ui/icon";
import { NavLinks } from "./nav-links";

export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <div className="lg:hidden">
      <button type="button" aria-label="Open menu" className="grid size-11 place-items-center rounded-md hover:bg-surface" onClick={() => dialog.current?.showModal()}>
        <Icon name="menu" />
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] border-r border-line bg-ink p-4 text-text backdrop:bg-ink/80"
        onClick={(event) => {
          // A click on the backdrop lands on the dialog itself; a link click bubbles up.
          const target = event.target as HTMLElement;
          if (target === dialog.current || target.closest("a")) close();
        }}
      >
        <button type="button" aria-label="Close menu" className="mb-2 grid size-11 place-items-center rounded-md hover:bg-surface" onClick={close}>
          <Icon name="close" />
        </button>
        <nav aria-label="Main">
          <NavLinks />
        </nav>
      </dialog>
    </div>
  );
}
