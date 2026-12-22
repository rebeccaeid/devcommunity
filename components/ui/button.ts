const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors disabled:opacity-60";

const variants = {
  primary: "bg-accent text-on-accent enabled:hover:bg-accent-hover [a&]:hover:bg-accent-hover",
  secondary: "border border-line bg-surface text-text enabled:hover:bg-raised [a&]:hover:bg-raised",
  quiet: "text-soft enabled:hover:bg-raised enabled:hover:text-text [a&]:hover:bg-raised [a&]:hover:text-text",
  danger: "border border-danger/50 text-danger enabled:hover:bg-danger-surface",
} as const;

const sizes = { md: "min-h-11 px-4 text-sm", sm: "min-h-9 px-3 text-sm" } as const;

/** Shared by <button> and <Link>, so actions look the same whichever element is right. */
export function buttonClass(variant: keyof typeof variants = "primary", size: keyof typeof sizes = "md") {
  return `${base} ${variants[variant]} ${sizes[size]}`;
}
