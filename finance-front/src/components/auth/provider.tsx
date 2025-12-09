'use client';

import { Toaster } from '@/components/ui/sonner';
import AutoSignOutOnClose from '@/lib/auto-sign-out';
import { SessionProvider } from 'next-auth/react';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AutoSignOutOnClose />
      {children}
      <Toaster richColors theme="light" />
    </SessionProvider>
  );
}
