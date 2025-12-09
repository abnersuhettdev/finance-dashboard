/* eslint-disable @typescript-eslint/no-explicit-any */
import { api } from '@/lib/api';
import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

function parseDurationToMs(s?: string) {
  if (!s) return 0;
  const m = /^(\d+)([smhd])$/.exec(s.trim());
  if (!m) return 0;
  const n = Number(m[1]);
  const u = m[2];
  const mult = u === 's' ? 1 : u === 'm' ? 60 : u === 'h' ? 3600 : 86400; // d
  return n * mult * 1000;
}

export const authOptions = {
  session: { strategy: 'jwt' as const, maxAge: 30 * 24 * 60 * 60 },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'E-mail', type: 'email' },
        password: { label: 'Senha', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;

        const remember =
          typeof req.body?.remember !== 'undefined'
            ? req.body.remember === 'true' || req.body.remember === true
            : false;

        const loginRes = await api.post('/auth/login', {
          email: credentials.email,
          password: credentials.password,
          remember,
        });

        const token: string | undefined = loginRes?.data?.data?.token;
        const expiresIn: string | undefined = loginRes?.data?.data?.expiresIn;

        if (!token) return null;

        const profileRes = await api.get('/user/me', {
          headers: { Authorization: `Bearer ${token}` },
        });

        const user = profileRes?.data?.data;

        return {
          id: String(user?.id ?? ''),
          name: user?.name ?? null,
          email: user?.email ?? credentials.email,
          accessToken: token,
          remember,
          expiresIn,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }: any) {
      if (user) {
        token.accessToken = (user as any).accessToken;
        token.user = {
          id: user.id,
          name: user.name,
          email: user.email,
        };
        token.remember = user.remember ?? false;
        const ms = parseDurationToMs(user.expiresIn);
        token.expiresAt = ms ? Date.now() + ms : undefined;
      }
      return token;
    },
    async session({ session, token }: any) {
      session.user = token.user as any;
      session.accessToken = token.accessToken as string | undefined;
      (session as any).remember = Boolean(token.remember);
      (session as any).expiresAt = token.expiresAt as number | undefined;
      return session;
    },
  },
  cookies: {
    sessionToken: {
      name:
        process.env.NODE_ENV === 'production'
          ? '__Secure-next-auth.session-token'
          : 'next-auth.session-token',
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
  pages: {
    signIn: '/',
  },
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
