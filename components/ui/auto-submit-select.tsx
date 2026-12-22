"use client"; // applies a filter as soon as it is chosen; the form still works without it

import type { ComponentProps } from "react";
import { inputClass } from "./field";

export function AutoSubmitSelect(props: ComponentProps<"select">) {
  return <select {...props} className={inputClass} onChange={(event) => event.currentTarget.form?.requestSubmit()} />;
}
