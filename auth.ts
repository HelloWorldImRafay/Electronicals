import { acceptTicket, checkPassword, verifyCode } from "./lib/password-login";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { db } from "./lib/prisma";
import { challenge, limit, originIP } from "./lib/security";
export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 3600 },
  providers: [
    ...(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
      ? [Google]
      : []),
    Credentials({
      credentials: { email: {}, password: {}, token: {}, code: {}, ticket: {} },
      async authorize(input) {
        if (input.ticket) return acceptTicket(input.ticket, input.code);
        await limit("login", await originIP(), 12);
        if (!(await challenge(input.token))) return null;
        const user = await checkPassword(input.email, input.password);
        if (
          !user ||
          (user.totp && !(await verifyCode(user.id, user.totp, input.code)))
        )
          return null;
        return { id: user.id, email: user.email };
      },
    }),
  ],
  callbacks: {
    async signIn({ account, profile, user }) {
      if (account?.provider !== "google") return true;
      if (profile?.email_verified !== true || !user.email) return false;
      const email = user.email.toLowerCase();
      const record = await db.user.upsert({
        where: { email },
        create: { email, googleId: account.providerAccountId },
        update: {},
      });
      return record.googleId === account.providerAccountId;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        const u = await db.user.findUniqueOrThrow({
          where: { email: user.email.toLowerCase() },
        });
        token.sub = u.id;
        token.role = u.role;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.sub!;
      return session;
    },
  },
});
