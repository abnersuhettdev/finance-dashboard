'use client';

import { ValoraSidebar } from '@/components/valora-sidebar';
import { useAuthGuard } from '@/hooks/useAuthGuard';
import { useAutoLogout } from '@/lib/auto-sign-out';
import { ReactNode } from 'react';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  useAuthGuard();
  useAutoLogout();
  return <ValoraSidebar>{children}</ValoraSidebar>;
}
