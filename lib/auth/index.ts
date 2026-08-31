import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq, or } from "drizzle-orm";

const nextAuth = NextAuth({
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        identifier: { label: "Email or username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const identifier = credentials?.identifier as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!identifier || !password) return null;

        const [user] = await db
          .select()
          .from(users)
          .where(or(eq(users.email, identifier), eq(users.username, identifier)))
          .limit(1);

        if (!user) return null;
        if (user.suspended) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.username,
          email: user.email,
          image: user.avatarUrl ?? undefined,
          role: user.role,
          theme: user.theme,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role;
        token.theme = (user as any).theme;
        token.id = (user as any).id;
        return token;
      }
      // Re-validate on every subsequent request so a suspend/role change
      // takes effect without waiting for re-login.
      if (token.id) {
        const [fresh] = await db
          .select({ role: users.role, suspended: users.suspended, theme: users.theme })
          .from(users)
          .where(eq(users.id, token.id as string))
          .limit(1);
        if (!fresh || fresh.suspended) {
          return { ...token, role: undefined, suspended: true };
        }
        token.role = fresh.role;
        token.theme = fresh.theme;
      }
      return token;
    },
    async session({ session, token }) {
      if (token.suspended) {
        // Force an empty session so callers treat this as logged out.
        return { ...session, user: undefined } as any;
      }
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).theme = token.theme;
      }
      return session;
    },
  },
});

export const { handlers, signIn, signOut, auth } = nextAuth;
export const { GET, POST } = nextAuth.handlers;

/**
 * Returns the current session's user if they have the "admin" role,
 * otherwise null. Use this to guard superadmin server actions and pages.
 */
export async function requireAdmin() {
  const session = await auth();
  const user = session?.user as any;
  if (!user || user.role !== "admin") return null;
  return user;
}
