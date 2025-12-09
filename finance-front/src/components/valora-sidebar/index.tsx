'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../ui/breadcrumb';
import { Separator } from '../ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '../ui/sidebar';
import { AppSidebar } from './app-sidebar';

const titleMap: Record<string, { title: string; category: string }> = {
  overview: { title: 'Visão geral', category: 'Dados' },
  statements: { title: 'Extratos', category: 'Dados' },
  sales: { title: 'Vendas', category: 'Dados' },
  dres: { title: "DRE's", category: 'Dados' },
  categories: { title: 'Categorias', category: 'Recursos' },
  fees: { title: 'Taxas', category: 'Recursos' },
  sections: { title: 'Centros de custo', category: 'Recursos' },
  gateways: { title: 'Gateways', category: 'Configurações' },
};

export const ValoraSidebar = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const parts = pathname.split('/').filter(Boolean);
  const root = parts[1] ?? 'overview';
  const meta = titleMap[root];

  const isDreDetails = root === 'dres' && parts.length >= 4;
  const monthRef = isDreDetails ? decodeURIComponent(parts[3]) : null;

  return (
    <SidebarProvider>
      <AppSidebar />

      <SidebarInset className="bg-slate-50 overflow-hidden">
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1 text-slate-700 hover:text-slate-700 cursor-pointer" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4 text-slate-300"
            />

            <Breadcrumb>
              <BreadcrumbList>
                {meta && (
                  <>
                    <BreadcrumbItem className="hidden md:block text-slate-500">
                      <span>{meta.category}</span>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator className="hidden md:block text-slate-700" />

                    {!isDreDetails ? (
                      <BreadcrumbItem>
                        <BreadcrumbPage className="text-slate-700">
                          {meta.title}
                        </BreadcrumbPage>
                      </BreadcrumbItem>
                    ) : (
                      <BreadcrumbItem>
                        <BreadcrumbLink asChild>
                          <Link
                            href="/dashboard/dres"
                            className="text-slate-700 hover:underline"
                          >
                            {meta.title}
                          </Link>
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                    )}
                  </>
                )}

                {isDreDetails && (
                  <>
                    <BreadcrumbSeparator className="hidden md:block text-slate-700" />
                    <BreadcrumbItem>
                      <BreadcrumbPage className="text-slate-700">
                        {monthRef}
                      </BreadcrumbPage>
                    </BreadcrumbItem>
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>

        <main className="p-4">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
};
