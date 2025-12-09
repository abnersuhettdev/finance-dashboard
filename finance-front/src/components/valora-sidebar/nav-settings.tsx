'use client';

import { type LucideIcon } from 'lucide-react';
import Link from 'next/link';

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';

export function NavSettings({
  settings,
}: {
  settings: {
    title: string;
    icon: LucideIcon;
    isActive: boolean;
    key: string;
    href: string;
  }[];
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-slate-500">
        Configurações
      </SidebarGroupLabel>
      <SidebarMenu>
        {settings.map((item) => (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton
              asChild
              tooltip={item.title}
              className={`cursor-pointer font-medium hover:bg-slate-200 hover:text-slate-700 ${
                item.isActive ? 'bg-slate-200' : ''
              }`}
            >
              <Link href={item.href}>
                {item.icon && <item.icon />}
                <span>{item.title}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
