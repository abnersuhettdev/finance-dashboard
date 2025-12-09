'use client';

import { usePathname } from 'next/navigation';
import * as React from 'react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from '@/components/ui/sidebar';
import { Separator } from '../ui/separator';
import { Company } from './company';
import { NavMain } from './nav-main';
import { NavResources } from './nav-resources';
import { NavUser } from './nav-user';

import {
  Coins,
  FileText,
  Globe,
  House,
  List,
  Network,
  Percent,
  Tags,
} from 'lucide-react';
import { NavSettings } from './nav-settings';

export const sideBarData = {
  navMain: [
    { title: 'Visão Geral', key: 'overview', icon: House },
    { title: 'Extratos', key: 'statements', icon: List },
    { title: 'Vendas', key: 'sales', icon: Coins },
    { title: "DRE's", key: 'dres', icon: FileText },
  ],
  resources: [
    { title: 'Categorias', key: 'categories', icon: Tags },
    { title: 'Centros de Custo', key: 'sections', icon: Globe },
    { title: 'Taxas', key: 'fees', icon: Percent },
  ],
  settings: [{ title: 'Gateways', key: 'gateways', icon: Network }],
};

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();

  const root = pathname.split('/').filter(Boolean)[1] ?? 'overview';

  const navMainWithActive = sideBarData.navMain.map((item) => ({
    ...item,
    isActive: item.key === root,
    href: `/dashboard/${item.key}`,
  }));

  const navResourceWithActive = sideBarData.resources.map((item) => ({
    ...item,
    isActive: item.key === root,
    href: `/dashboard/${item.key}`,
  }));

  const navSettingsWithActive = sideBarData.settings.map((item) => ({
    ...item,
    isActive: item.key === root,
    href: `/dashboard/${item.key}`,
  }));

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="bg-slate-100">
        <Company />
      </SidebarHeader>
      <Separator className="w-full" />

      <SidebarContent className="text-slate-700 bg-slate-100">
        <NavMain items={navMainWithActive} />
        <NavResources resources={navResourceWithActive} />
        <NavSettings settings={navSettingsWithActive} />
      </SidebarContent>

      <SidebarFooter className="bg-slate-100">
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
