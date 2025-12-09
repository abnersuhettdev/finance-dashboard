/* eslint-disable @typescript-eslint/no-explicit-any */
import { signOut, useSession } from 'next-auth/react';
import { useEffect, useRef } from 'react';

export function useAutoLogout() {
  const { data } = useSession();

  useEffect(() => {
    if (!data) return;

    const remember = (data as any)?.remember as boolean | undefined;
    if (remember) return;

    const expiresAt = (data as any)?.expiresAt as number | undefined;
    if (!expiresAt) return;

    const now = Date.now();
    if (expiresAt <= now) return;

    const warnAt = Math.max(0, expiresAt - 60_000);
    const timeToWarn = Math.max(0, warnAt - now);
    const timeToLogout = Math.max(0, expiresAt - now);

    const warnTimer = setTimeout(() => {}, timeToWarn);

    const logoutTimer = setTimeout(() => {
      signOut({ callbackUrl: '/' });
    }, timeToLogout);

    return () => {
      clearTimeout(warnTimer);
      clearTimeout(logoutTimer);
    };
  }, [data]);
}

export default function AutoSignOutOnClose() {
  const { data: session } = useSession();
  const csrfRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;

    async function getCsrf() {
      try {
        const res = await fetch('/api/auth/csrf', { cache: 'no-store' });
        const json = await res.json();
        if (active) csrfRef.current = json?.csrfToken ?? null;
      } catch {
        csrfRef.current = null;
      }
    }

    if (!session?.remember) {
      getCsrf();

      const onPageHide = () => {
        const token = csrfRef.current;
        if (!token) return;

        const body = new URLSearchParams({ csrfToken: token });
        const blob = new Blob([body.toString()], {
          type: 'application/x-www-form-urlencoded;charset=UTF-8',
        });

        navigator.sendBeacon('/api/auth/signout', blob);
      };

      window.addEventListener('pagehide', onPageHide);
      return () => {
        active = false;
        window.removeEventListener('pagehide', onPageHide);
      };
    }
  }, [session?.remember]);

  return null;
}
