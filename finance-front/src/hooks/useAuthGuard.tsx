'use client';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function useAuthGuard() {
  const router = useRouter();
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === 'loading') return;
    const token = session?.accessToken;
    const user = session?.user;
    if (!(token && user) || status !== 'authenticated') {
      router.replace('/');
    }
  }, [status, session, router]);
}
