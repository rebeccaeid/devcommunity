import Image from "next/image";

const sizes = { sm: 24, md: 40, lg: 88 } as const;

export function Avatar({ name, image, size = "md" }: { name: string; image: string; size?: keyof typeof sizes }) {
  const pixels = sizes[size];
  if (image) {
    // Decorative: the person's name is always written next to it.
    return <Image src={image} alt="" width={pixels} height={pixels} className="shrink-0 rounded-full bg-raised" />;
  }
  const initials = name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span
      aria-hidden="true"
      style={{ width: pixels, height: pixels, fontSize: pixels * 0.38 }}
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-raised font-medium text-soft"
    >
      {initials}
    </span>
  );
}
