import { open } from "./lib/totp";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { compare } from "bcryptjs";
import { authenticator } from "otplib";
import { db } from "./lib/prisma";
import { challenge, limit, originIP } from "./lib/security";
export const { handlers, auth, signIn, signOut } = NextAuth({
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 3600 },
  providers: [
    ...(process.env.AUTH_GOOGLE_ID&&process.env.AUTH_GOOGLE_SECRET?[Google]:[]),
    Credentials({
      credentials: { email: {}, password: {}, token: {}, code: {} },
      async authorize(c) {
        await limit("login", await originIP(), 12);
        if (
          !(await challenge(c.token)) ||
          typeof c.email !== "string" ||
          typeof c.password !== "string" ||
          c.password.length > 72
        )
          return null;
        const user = await db.user.findUnique({
          where: { email: c.email.trim().toLowerCase() },
        });
        if (!user?.password || !(await compare(c.password, user.password)))
          return null;
        if (
          user.totp &&
          !authenticator.check(String(c.code ?? ""), open(user.totp))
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
