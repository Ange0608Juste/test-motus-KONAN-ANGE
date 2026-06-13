import type { NextAuthConfig } from 'next-auth';

export const authConfig: NextAuthConfig = {
  providers: [],
  trustHost: true,
  pages: { signIn: '/login' },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const protected_ = ['/play', '/leaderboard'];
      if (protected_.some(p => nextUrl.pathname.startsWith(p))) {
        return isLoggedIn;
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id as string;
      return session;
    },
  },
  session: { strategy: 'jwt', maxAge: 24 * 60 * 60 },
};
