'use client';

import { useRouter } from 'next/navigation';
import { Dres } from '.';

export default function Page() {
  const router = useRouter();

  return (
    <Dres
      onOpenDetails={(id: number, monthRef: string) =>
        router.push(`/dashboard/dres/${id}/${encodeURIComponent(monthRef)}`)
      }
    />
  );
}
