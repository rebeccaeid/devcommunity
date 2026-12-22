import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { upsertOAuthUser } from "@/lib/services/users";

/**
 * Client ids and secrets are read from AUTH_GITHUB_*, AUTH_GOOGLE_* and AUTH_SECRET.
 *
 * Sessions are encrypted JWT cookies holding only our user id. Anything that can
 * change (role, name) is read from the database when it matters.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [GitHub, Google],
  session: { strategy: "jwt" },
  pages: { signIn: "/signin", error: "/signin" },
  trustHost: true,
  callbacks: {
    async jwt({ token, user, account, profile }) {
      // `account` is present only on the request that completes an OAuth sign-in.
      if (!account) return token;
      const { id } = await upsertOAuthUser({
        provider: account.provider,
        providerAccountId: account.providerAccountId,
        name: user.name || "New developer",
        email: user.email,
        image: user.image,
        preferredUsername: typeof profile?.login === "string" ? profile.login : undefined,
      });
      return { sub: id };
    },
    session({ session, token }) {
      return { ...session, user: { ...session.user, id: token.sub ?? "" } };
    },
  },
});
