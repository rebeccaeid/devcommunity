"use client"; // <dialog>.showModal() and pending state only exist in the browser

import { useRef, useState, type ReactNode } from "react";
import { messageOf } from "@/lib/api-client";
import { buttonClass } from "./button";
import { Notice } from "./states";

type Props = {
  label: string;
  title: string;
  children: ReactNode;
  className?: string;
  onConfirm: () => Promise<void>;
};

export function ConfirmButton({ label, title, children, className, onConfirm }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function confirm() {
    setPending(true);
    setError("");
    try {
      await onConfirm();
      dialog.current?.close();
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" className={className ?? buttonClass("danger", "sm")} onClick={() => dialog.current?.showModal()}>
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-label={title}
        className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-lg border border-line bg-surface p-6 text-text backdrop:bg-ink/80"
      >
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="mt-2 text-soft">{children}</p>
        {error && <div className="mt-4"><Notice tone="error">{error}</Notice></div>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className={buttonClass("quiet")} onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button type="button" disabled={pending} className={buttonClass("danger")} onClick={confirm}>
            {pending ? "Working…" : label}
          </button>
        </div>
      </dialog>
    </>
  );
}
