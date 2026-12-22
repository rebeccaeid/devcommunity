import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { buttonClass } from "@/components/ui/button";
import { Notice } from "@/components/ui/states";
import { getCurrentUser } from "@/lib/session";
import { safeCallback } from "@/lib/text";

export const metadata: Metadata = { title: "Sign in" };

const providers = [
  { id: "github", name: "GitHub" },
  { id: "google", name: "Google" },
] as const;

export default async function SignInPage({ searchParams }: PageProps<"/signin">) {
  const { callbackUrl, error } = await searchParams;
  const redirectTo = safeCallback(callbackUrl);
  if (await getCurrentUser()) redirect(redirectTo);

  return (
    <div className="mx-auto max-w-sm py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-3 text-soft">Your profile is created the first time you sign in.</p>
      {error && (
        <div className="mt-6">
          <Notice tone="error">
            {error === "AccessDenied" ? "Sign-in was cancelled." : "Sign-in didn’t work. Try again, or use the other provider."}
          </Notice>
        </div>
      )}
      <div className="mt-8 space-y-3">
        {providers.map((provider) => (
          <form
            key={provider.id}
            action={async () => {
              "use server";
              await signIn(provider.id, { redirectTo });
            }}
          >
            <button type="submit" className={`${buttonClass("secondary")} w-full`}>Continue with {provider.name}</button>
          </form>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        Use the same provider each time. A GitHub and a Google sign-in are separate accounts here.
      </p>
    </div>
  );
}
