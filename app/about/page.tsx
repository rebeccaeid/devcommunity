import type { Metadata } from "next";

export const metadata: Metadata = { title: "About and guidelines" };

// Static: no data at all, so it is built once and only changes with a deploy.
const guidelines = [
  ["Write from experience", "Say what you tried, what happened and what you would do differently."],
  ["Show the code that matters", "Trim examples to the lines that make the point, and say which version you used."],
  ["Credit your sources", "Link to the documentation, issue or article that helped you."],
  ["Discuss the work", "Disagree with an approach in the comments. Leave the person out of it."],
];

export default function AboutPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-semibold tracking-tight">About DevCommunity</h1>
      <p className="mt-4 text-lg text-soft">
        DevCommunity is a place for developers to publish technical posts and find others working with
        the same tools. Reading is open to everyone. Sign in with GitHub or Google to write, comment,
        join communities and save posts.
      </p>
      <h2 className="mt-10 text-xl font-semibold">Guidelines</h2>
      <dl className="mt-4 divide-y divide-line">
        {guidelines.map(([title, text]) => (
          <div key={title} className="py-4">
            <dt className="font-medium">{title}</dt>
            <dd className="mt-1 text-soft">{text}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-10 text-xl font-semibold">What we keep</h2>
      <p className="mt-3 text-soft">
        Signing in gives us your name, picture and email from GitHub or Google. Your email address is
        never shown on the site. Your bookmarks are visible only to you.
      </p>
    </div>
  );
}
