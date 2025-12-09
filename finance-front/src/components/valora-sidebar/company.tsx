'use client';

import { SidebarMenu, SidebarMenuItem } from '@/components/ui/sidebar';
import Image from 'next/image';
import valoraLogo from '../../../public/assets/valora-sidebar.png';

export function Company() {
  return (
    <SidebarMenu>
      <SidebarMenuItem className="flex gap-3 w-full">
        <div className="shrink-0 flex items-center justify-center">
          <Image
            src={valoraLogo}
            alt="VALORA-DASH"
            className="size-8 object-contain"
            priority
          />
        </div>
        <div className="grid flex-1 text-left text-slate-500 leading-tight">
          <span className="truncate font-semibold text-slate-700 text-lg">
            Valora Dash
          </span>
          <span className="truncate text-xs">Dashboard financeiro</span>
        </div>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
