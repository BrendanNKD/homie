import "server-only";

import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { verifyCredentials } from "./credentials";
import {
  clearLoginFailures,
  clientAddressFromRequest,
  createThrottleIdentifier,
  isLoginAllowed,
  recordLoginFailure,
} from "./throttle";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: { strategy: "jwt", maxAge: 12 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "Username and password",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const username = process.env.AUTH_USERNAME ?? "";
        const passwordHash = process.env.AUTH_PASSWORD_HASH ?? "";
        const secret = process.env.NEXTAUTH_SECRET ?? "";
        if (!username || !passwordHash || secret.length < 32) return null;

        const identifier = createThrottleIdentifier(username, clientAddressFromRequest(request), secret);
        try {
          if (!(await isLoginAllowed(identifier))) return null;
          const user = await verifyCredentials(credentials ?? {}, { username, passwordHash });
          if (user) {
            await clearLoginFailures(identifier);
            return user;
          }
          await recordLoginFailure(identifier);
          return null;
        } catch {
          console.warn("AUTHENTICATION_DEPENDENCY_UNAVAILABLE");
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.sub = "owner";
      return token;
    },
    async session({ session, token }) {
      if (session.user) session.user.name = token.name ?? process.env.AUTH_USERNAME ?? "Owner";
      return session;
    },
  },
};
