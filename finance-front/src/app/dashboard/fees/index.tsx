import MultiSelect from '@/components/multiselect';
import { PaginationComponent } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { getFees } from '@/services/fees.service';
import { getPlatforms } from '@/services/platforms.service';
import { Fee } from '@/types/fees';
import { Platform } from '@/types/platform';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { FeesModal } from './components/fees-modal';
import { FeesTable } from './components/fees-table';

export const Fees = () => {
  const [openFeeModal, setOpenFeeModal] = useState<boolean>(false);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [fees, setFees] = useState<Fee[]>([]);
  const [platforms, setPlatforms] = useState<
    {
      id: number;
      label: string;
      value: string;
    }[]
  >([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const data = await getFees({
        page: currentPage,
        platforms: selectedPlatforms,
      });

      setCurrentPage(data.pagination.currentPage);
      setTotalPages(data.pagination.totalPages);
      setFees(data.fees);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao buscar categorias');
    } finally {
      setLoading(false);
    }
  };

  const fetchPlatforms = async () => {
    setLoading(true);
    try {
      const data = await getPlatforms();
      const platformsOptions = data.data.platforms.map((p: Platform) => {
        return { id: p.id, label: p.label, value: p.id.toString() };
      });

      setPlatforms(platformsOptions);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao buscar plataformas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [currentPage, selectedPlatforms]);

  useEffect(() => {
    fetchPlatforms();
  }, []);

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:justify-between gap-4">
          <div>
            <MultiSelect
              className="border-slate-300 shadow-none text-slate-500"
              options={platforms}
              value={selectedPlatforms}
              onChange={setSelectedPlatforms}
              placeholder="Selecione as plataformas..."
            />
          </div>

          <Button
            className="bg-purple-500 hover:bg-purple-600 cursor-pointer"
            onClick={() => setOpenFeeModal(true)}
          >
            <Plus />
            Nova Taxa
          </Button>
        </div>

        <FeesTable fees={fees} fetchData={fetchData} />

        <FeesModal
          open={openFeeModal}
          setOpen={setOpenFeeModal}
          fetchData={fetchData}
        />

        <PaginationComponent
          currentPage={currentPage}
          totalPages={totalPages}
          loading={loading}
          onPageChange={setCurrentPage}
        />
      </div>
    </>
  );
};
