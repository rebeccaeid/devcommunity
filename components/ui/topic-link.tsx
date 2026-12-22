import Link from "next/link";

export function TopicLink({ topic }: { topic: string }) {
  return (
    <Link href={`/blogs?topic=${encodeURIComponent(topic)}`} className="font-mono text-[0.8125rem] text-muted hover:text-accent">
      #{topic}
    </Link>
  );
}
