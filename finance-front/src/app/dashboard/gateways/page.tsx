'use client';
import { getPlatforms, updatePlatform } from '@/services/platforms.service';
import { Platform } from '@/types/platform';
import { Loader } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PlatformCard } from './components/platform-card';

const Gateways = () => {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchPlatforms = async () => {
    setLoading(true);
    try {
      const data = await getPlatforms();
      setPlatforms(data.data.platforms);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao buscar plataformas');
    } finally {
      setLoading(false);
    }
  };

  const updatePlatformRetention = async (
    id: number,
    retentionActive?: boolean,
    daysAmount?: number,
    onlyBusinessDays?: boolean
  ) => {
    setLoading(true);

    try {
      await updatePlatform(id, {
        retentionActive,
        daysAmount,
        onlyBusinessDays,
      });
      await fetchPlatforms();
      toast.success('Plataforma atualizada com sucesso');
    } catch (err) {
      console.error(err);
      toast.error('Erro ao atualizar plataforma');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlatforms();
  }, []);

  return (
    <div className="relative">
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70">
          <Loader className="w-16 h-16 animate-spin text-purple-500" />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        {platforms.map((p) => (
          <div key={p.id} className="self-start">
            <PlatformCard
              platform={p}
              updateRetentionStatus={updatePlatformRetention}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Gateways;
