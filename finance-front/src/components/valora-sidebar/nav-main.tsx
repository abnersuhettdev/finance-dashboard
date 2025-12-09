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

export function NavMain({
  items,
}: {
  items: {
    title: string;
    key: string;
    icon?: LucideIcon;
    isActive?: boolean;
    href: string;
  }[];
}) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-slate-500">Dados</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item, idx) => (
          <SidebarMenuItem key={idx}>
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
