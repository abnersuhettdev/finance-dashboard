/* eslint-disable @typescript-eslint/no-explicit-any */
import { DateRangePicker } from '@/components/date-picker/range-date-picker';
import MultiSelect from '@/components/multiselect';
import { PaginationComponent } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { getPlatforms } from '@/services/platforms.service';
import { exportSales, getSales } from '@/services/sales.service';
import { Platform } from '@/types/platform';
import { Sale } from '@/types/sale';
import { addDays, startOfDay } from 'date-fns';
import { FileSpreadsheet, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DateRange } from 'react-day-picker';
import { toast } from 'sonner';
import { SalesTable } from './components/sales-table';

const status = [
  { label: 'Pago', value: 'PAID' },
  { label: 'Reembolsado', value: 'REIMBURSED' },
  { label: 'Chargeback', value: 'CHARGEBACK' },
];

export const Sales = () => {
  const now = new Date();
  const oneMonthAgo = new Date(
    now.getFullYear(),
    now.getMonth() - 1,
    now.getDate()
  );
  oneMonthAgo.setHours(0, 0, 0, 0);

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  today.setHours(23, 59, 59, 999);

  const [sales, setSales] = useState<Sale[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState<string[]>([]);
  const [platforms, setPlatforms] = useState<
    {
      id: number;
      label: string;
      value: string;
    }[]
  >([]);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: oneMonthAgo,
    to: today,
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingExport, setLoadingExport] = useState(false);

  const adjustDates = (from: Date | undefined, to: Date | undefined) => {
    const adjustedFrom = from ? new Date(from) : undefined;
    const adjustedTo = to ? new Date(to) : undefined;

    if (adjustedFrom) {
      adjustedFrom.setHours(0, 0, 0, 0);
    }

    if (adjustedTo) {
      adjustedTo.setHours(23, 59, 59, 999);
    }

    return { adjustedFrom, adjustedTo };
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const { adjustedFrom, adjustedTo } = adjustDates(
        dateRange?.from,
        dateRange?.to
      );

      const data = await getSales({
        fromDate: adjustedFrom,
        toDate: adjustedTo,
        platforms: selectedPlatform,
        status: selectedStatus as ('PAID' | 'REIMBURSED' | 'CHARGEBACK')[],
        page: currentPage,
      });

      setSales(data.sales);
      setCurrentPage(data.pagination.currentPage);
      setTotalPages(data.pagination.totalPages);
    } catch (err) {
      console.error(err);
      toast.error('erro ao buscar vendas');
    } finally {
      setLoading(false);
    }
  };

  const exportData = async () => {
    setLoadingExport(true);
    const toastId = toast.loading('Exportando vendas...');

    try {
      const { adjustedFrom, adjustedTo } = adjustDates(
        dateRange?.from,
        dateRange?.to
      );

      const { blob, filename } = await exportSales({
        fromDate: adjustedFrom,
        toDate: adjustedTo,
        platforms: selectedPlatform,
        status: selectedStatus as ('PAID' | 'REIMBURSED' | 'CHARGEBACK')[],
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);

      toast.success('Vendas exportadas com sucesso.');
    } catch (err: any) {
      console.error('[EXPORT FRONT ERROR]', err);
      toast.error(err?.message || 'Erro ao exportar vendas');
    } finally {
      toast.dismiss(toastId);
      setLoadingExport(false);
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
  }, [currentPage]);

  useEffect(() => {
    fetchPlatforms();
  }, []);

  const presets: { label: string; range: DateRange }[] = useMemo(() => {
    const today = startOfDay(new Date());
    const yesterday = addDays(today, -1);
    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    return [
      { label: 'Hoje', range: { from: today, to: today } },
      { label: 'Ontem', range: { from: yesterday, to: yesterday } },
      {
        label: 'Últimos 7 dias',
        range: { from: addDays(today, -6), to: today },
      },
      { label: 'Este mês', range: { from: firstOfMonth, to: today } },
    ];
  }, []);

  return (
    <>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:justify-between gap-4">
          <div className="flex flex-col items-center sm:flex-row gap-2 sm:gap-4 flex-wrap sm:flex-nowrap">
            <DateRangePicker
              value={dateRange}
              presets={presets}
              disableToday={false}
              onChange={setDateRange}
            />

            <MultiSelect
              className="border-slate-300 shadow-none text-slate-500"
              options={status}
              value={selectedStatus}
              onChange={setSelectedStatus}
              placeholder="Selecione os status..."
            />
            <MultiSelect
              className="border-slate-300 shadow-none text-slate-500"
              options={platforms}
              value={selectedPlatform}
              onChange={setSelectedPlatform}
              placeholder="Selecione as plataformas..."
            />
          </div>

          <div className="flex gap-2">
            <Button
              className="bg-purple-500 hover:bg-purple-600 cursor-pointer"
              onClick={fetchData}
            >
              <Search />
              Buscar
            </Button>
            <Button
              className="bg-slate-200 hover:bg-slate-300 text-slate-700 cursor-pointer"
              onClick={exportData}
              disabled={loadingExport}
            >
              <FileSpreadsheet />
              Exportar
            </Button>
          </div>
        </div>

        <SalesTable sales={sales} />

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
