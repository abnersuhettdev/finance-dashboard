import { DateRangePicker } from '@/components/date-picker/range-date-picker';
import MultiSelect from '@/components/multiselect';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getCategories } from '@/services/category.service';
import { Category } from '@/types/category';
import { addDays, startOfDay } from 'date-fns';
import { Funnel, Search } from 'lucide-react';
import { Dispatch, SetStateAction, useEffect, useMemo, useState } from 'react';
import { DateRange } from 'react-day-picker';
import { toast } from 'sonner';

interface StatementsFilterModalProps {
  initialDateRange: DateRange | undefined;
  setInitialDateRange: Dispatch<SetStateAction<DateRange | undefined>>;
  setFilters: Dispatch<SetStateAction<IFilter>>;
  setCurrentPage: Dispatch<SetStateAction<number>>;
}

export interface IFilter {
  filterDateRange?: DateRange | undefined;
  description?: string | undefined;
  categories?: string[];
  bankAccounts?: string[];
}

export const StatementsFilterModal = ({
  initialDateRange,
  setInitialDateRange,
  setFilters,
  setCurrentPage,
}: StatementsFilterModalProps) => {
  const bankOptions = [
    { label: 'Conta Simples', value: 'SIMPLE_ACCOUNT' },
    { label: 'Portão3', value: 'PORTAO3' },
  ];
  const [categoriesOptions, setCategoriesOptions] =
    useState<{ label: string; value: string }[]>();
  const [selectedCategory, setSelectedCategory] = useState<string[]>([]);

  const [dateRange, setDateRange] = useState<DateRange | undefined>(
    initialDateRange ?? undefined
  );

  const [selectedBankAccount, setSelectedBankAccount] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);

  const normalize = (date: Date, type: 'start' | 'end') => {
    const d = new Date(date);
    if (type === 'start') d.setHours(0, 0, 0, 0);
    else d.setHours(23, 59, 59, 999);
    return d;
  };

  const handleSearch = () => {
    const from = dateRange?.from
      ? normalize(dateRange.from, 'start')
      : undefined;
    const to = dateRange?.to ? normalize(dateRange.to, 'end') : undefined;

    setFilters({
      filterDateRange: { from, to },
      description,
      categories: selectedCategory,
      bankAccounts: selectedBankAccount,
    });

    setInitialDateRange({ from, to });
    setCurrentPage(1);
    setOpenModal(false);
  };

  const handleClear = () => {
    setDateRange(undefined);
    setInitialDateRange(undefined);
    setDescription('');
    setSelectedCategory([]);
    setSelectedBankAccount([]);

    setFilters({
      filterDateRange: undefined,
      description: '',
      categories: [],
      bankAccounts: [],
    });

    setOpenModal(false);
  };

  const getCategoriesOptions = async () => {
    setIsLoading(true);

    try {
      const data = await getCategories({ limit: 100 });
      const mapped = data.categories.map((c: Category) => ({
        label: c.name,
        value: c.id.toString(),
      }));
      setCategoriesOptions(mapped);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao buscar categorias');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (openModal) getCategoriesOptions();
  }, [openModal]);

  useEffect(() => {
    setDateRange(initialDateRange ?? undefined);
  }, [initialDateRange]);

  const presets = useMemo(() => {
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
    <Dialog open={openModal} onOpenChange={setOpenModal}>
      <DialogTrigger asChild>
        <Button className="bg-slate-200 hover:bg-slate-300 text-slate-700 cursor-pointer">
          <Funnel />
          Filtrar
        </Button>
      </DialogTrigger>
      <DialogContent
        showCloseButton={false}
        className="w-full max-w-md sm:max-w-lg mx-auto my-6 rounded-lg shadow-lg px-4 sm:px-6"
      >
        <DialogHeader>
          <div className="flex justify-between items-center gap-2">
            <DialogTitle>Filtros</DialogTitle>
            <Button
              variant="ghost"
              className="tracking-widest text-purple-500 cursor-pointer hover:underline hover:text-purple-500 w-full sm:w-auto"
              onClick={handleClear}
            >
              LIMPAR FILTROS
            </Button>
          </div>
        </DialogHeader>

        <div className="flex flex-col gap-2 w-full">
          <Label className="text-slate-500">Periodo</Label>

          <DateRangePicker
            value={dateRange}
            presets={presets}
            disableToday={false}
            onChange={setDateRange}
          />
        </div>

        <div className="flex flex-col gap-2 mt-4">
          <Label className="text-slate-500">Descrição</Label>
          <Input
            className="bg-slate-50 border-slate-300 shadow-none text-slate-500 w-full"
            placeholder="Digite o nome do extrato..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2 mt-4">
          <Label className="text-slate-500">Categorias</Label>
          <MultiSelect
            className="border-slate-300 shadow-none text-slate-500 w-full"
            options={categoriesOptions}
            value={selectedCategory}
            onChange={setSelectedCategory}
            placeholder="Selecione as categorias..."
            isLoading={isLoading}
          />
        </div>

        <div className="flex flex-col gap-2 mt-4">
          <Label className="text-slate-500">Conta bancária</Label>
          <MultiSelect
            className="border-slate-300 shadow-none text-slate-500 w-full"
            options={bankOptions}
            value={selectedBankAccount}
            onChange={setSelectedBankAccount}
            placeholder="Selecione as contas bancárias..."
            isLoading={isLoading}
          />
        </div>

        <DialogFooter className="mt-4">
          <Button
            className="bg-purple-500 hover:bg-purple-600 cursor-pointer w-full sm:w-auto flex justify-center items-center gap-1"
            onClick={handleSearch}
          >
            <Search />
            Buscar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
