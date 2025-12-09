'use client';

import { MonthPicker } from '@/components/date-picker/month-picker';
import { PaginationComponent } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { getDreList } from '@/services/dre.service';
import { DRE } from '@/types/dre';
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { DresTable } from './components/dres-table';

export const Dres = ({
  onOpenDetails,
}: {
  onOpenDetails: (id: number, monthRef: string) => void;
}) => {
  const today = new Date();
  const [toMonth, setToMonth] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [fromMonth, setFromMonth] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth() - 5, 1)
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [dres, setDres] = useState<DRE[]>([]);

  const handleFromChange = (newFrom: Date | null) => {
    if (!newFrom) return;

    if (toMonth) {
      const diffYears = toMonth.getFullYear() - newFrom.getFullYear();
      const diffMonths = toMonth.getMonth() - newFrom.getMonth();

      if (diffYears > 1 || (diffYears === 1 && diffMonths > 0)) {
        toast.error('O intervalo máximo permitido é de 1 ano.');
        const maxFrom = new Date(
          toMonth.getFullYear(),
          toMonth.getMonth() - 12,
          1
        );
        setFromMonth(maxFrom);
        return;
      }
    }

    setFromMonth(newFrom);
  };

  const handleToChange = (newTo: Date | null) => {
    if (!newTo) return;

    if (fromMonth) {
      const diffYears = newTo.getFullYear() - fromMonth.getFullYear();
      const diffMonths = newTo.getMonth() - fromMonth.getMonth();

      if (diffYears > 1 || (diffYears === 1 && diffMonths > 0)) {
        toast.error('O intervalo máximo permitido é de 1 ano.');
        const maxTo = new Date(
          fromMonth.getFullYear(),
          fromMonth.getMonth() + 12,
          1
        );
        setToMonth(maxTo);
        return;
      }
    }

    setToMonth(newTo);
  };

  const fetchData = async (page = currentPage) => {
    setLoading(true);
    try {
      const data = await getDreList(page, { fromMonth, toMonth });
      setCurrentPage(data.pagination.currentPage);
      setTotalPages(data.pagination.totalPages);
      setDres(data.dres);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao buscar DRE's");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(currentPage);
  }, [currentPage]);

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:justify-between gap-4">
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 flex-wrap">
            <div className="flex gap-1 items-center">
              <Label className="px-1 text-slate-500">De</Label>
              <MonthPicker value={fromMonth} onChange={handleFromChange} />
            </div>

            <div className="flex gap-1 items-center">
              <Label className="px-1 text-slate-500">Até</Label>
              <MonthPicker value={toMonth} onChange={handleToChange} />
            </div>
          </div>

          <Button
            className="bg-purple-500 hover:bg-purple-600 cursor-pointer"
            onClick={() => fetchData(1)}
          >
            <Search />
            Buscar
          </Button>
        </div>

        <DresTable data={dres} onOpenDetails={onOpenDetails} />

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
