'use client';
import { useParams, useRouter } from 'next/navigation';
import { DetailsPage } from '../../components/details-page';

export default function Page() {
  const { id, monthRef } = useParams<{ id: string; monthRef: string }>();
  const router = useRouter();

  return (
    <DetailsPage
      id={Number(id)}
      monthRef={decodeURIComponent(monthRef)}
      onBack={() => router.back()}
    />
  );
}
