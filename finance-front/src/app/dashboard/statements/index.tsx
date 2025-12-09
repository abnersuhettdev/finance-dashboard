import { DateRangePicker } from '@/components/date-picker/range-date-picker';
import { PaginationComponent } from '@/components/pagination';
import { Button } from '@/components/ui/button';
import { ButtonGroup } from '@/components/ui/button-group';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  deleteManyStatements,
  getStatements,
} from '@/services/statements.service';
import { Statement } from '@/types/statements';
import { addDays, startOfDay } from 'date-fns';
import {
  Check,
  ChevronRight,
  Ellipsis,
  Loader,
  Plus,
  Search,
  Trash,
  TriangleAlert,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DateRange } from 'react-day-picker';
import { toast } from 'sonner';
import { ImportStatementsModal } from './components/import-statements-modal';
import { StatementsDeleteModal } from './components/statements-delete-modal';
import {
  IFilter,
  StatementsFilterModal,
} from './components/statements-filter-modal';
import { StatementsModal } from './components/statements-modal';
import { StatementsTable } from './components/statements-table';

export const Statements = () => {
  const now = new Date();

  const oneMonthAgo = new Date(
    now.getFullYear(),
    now.getMonth() - 1,
    now.getDate()
  );

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: oneMonthAgo,
    to: today,
  });

  const start = dateRange?.from;
  const end = dateRange?.to;

  const [statements, setStatements] = useState<Statement[]>([]);
  const [openModalStatement, setOpenModalStatement] = useState<boolean>(false);
  const [openImportStatementModal, setOpenImportStatementModal] =
    useState<boolean>(false);
  const [type, setType] = useState<'PORTAO3' | 'SIMPLE_ACCOUNT'>(
    'SIMPLE_ACCOUNT'
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [nonCategorizedNum, setNonCategorizedNum] = useState(0);
  const [duplicatedNum, setDuplicatedNum] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<IFilter>({
    bankAccounts: [],
    categories: [],
    description: '',
    filterDateRange: undefined,
  });

  const [deletingMode, setDeletingMode] = useState<boolean>(false);
  const [deleteIdList, setDeleteIdList] = useState<number[]>([]);
  const [showOnlyDuplicates, setShowOnlyDuplicates] = useState<boolean>(false);
  const [showOnlyNonCategorized, setShowOnlyNonCategorized] =
    useState<boolean>(false);
  const [openDeleteModal, setOpenDeleteModal] = useState<boolean>(false);

  const normalizeDate = (date: Date, type: 'start' | 'end') => {
    const d = new Date(date);
    if (type === 'start') d.setHours(0, 0, 0, 0);
    else d.setHours(23, 59, 59, 999);
    return d;
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const fromDateRaw = filters.filterDateRange?.from ?? start ?? new Date();

      const toDateRaw = filters.filterDateRange?.to ?? end ?? new Date();

      const adjustedFromDate = normalizeDate(fromDateRaw, 'start');
      const adjustedToDate = normalizeDate(toDateRaw, 'end');

      const data = await getStatements({
        fromDate: adjustedFromDate,
        toDate: adjustedToDate,
        description: filters.description,
        categories: filters.categories,
        bankAccounts: filters.bankAccounts,
        page: currentPage,
        showOnlyNonCategorized,
        showOnlyDuplicates,
      });

      setCurrentPage(data.pagination.currentPage);
      setTotalPages(data.pagination.totalPages);
      setNonCategorizedNum(data.totalNonCategorized);
      setDuplicatedNum(data.totalDuplicates);
      setStatements(data.statements);
    } catch (err) {
      console.error(err);
      toast.error('erro ao buscar extratos');
    } finally {
      setLoading(false);
    }
  };

  const confirmDeleteMany = async () => {
    try {
      const response = await deleteManyStatements(deleteIdList);

      toast.success(`${response.deletedCount} Extratos deletados com sucesso`);
      setDeleteIdList([]);
      setDeletingMode(false);
      fetchData();
    } catch (err) {
      console.error(err);
      toast.error('erro ao buscar extratos');
    } finally {
      setOpenDeleteModal(false);
    }
  };

  useEffect(() => {
    fetchData();

    if (filters.filterDateRange) {
      setDateRange(filters.filterDateRange);
    }
  }, [currentPage, filters, showOnlyDuplicates, showOnlyNonCategorized]);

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
    <div className="flex flex-col gap-4">
      <div className="flex flex-col md:flex-row md:justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 flex-wrap">
          <DateRangePicker
            value={dateRange}
            presets={presets}
            disableToday={false}
            onChange={setDateRange}
          />

          <StatementsFilterModal
            initialDateRange={dateRange}
            setInitialDateRange={setDateRange}
            setFilters={setFilters}
            setCurrentPage={setCurrentPage}
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  className={`${
                    showOnlyDuplicates
                      ? 'bg-yellow-500 text-white'
                      : 'bg-yellow-100 text-yellow-500'
                  } relative px-4 hover:bg-yellow-500 hover:text-white cursor-pointer w-full sm:w-auto group`}
                  onClick={() => setShowOnlyDuplicates(!showOnlyDuplicates)}
                >
                  <TriangleAlert />

                  <span
                    className={`${
                      showOnlyDuplicates ? 'bg-yellow-800' : 'bg-yellow-600'
                    } absolute text-center top-1 text-[8px] right-1 text-white  group-hover:bg-yellow-800 px-1 rounded-full`}
                  >
                    {duplicatedNum}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {duplicatedNum} extratos possivelmente duplicados. Clique para
                  mostrar.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  className={`${
                    showOnlyNonCategorized
                      ? 'bg-rose-500 text-white'
                      : 'bg-rose-100  text-rose-500'
                  } relative hover:bg-rose-500 hover:text-white cursor-pointer w-full sm:w-auto group`}
                  onClick={() =>
                    setShowOnlyNonCategorized(!showOnlyNonCategorized)
                  }
                >
                  <TriangleAlert />

                  <span
                    className={`${
                      showOnlyNonCategorized ? 'bg-rose-900' : 'bg-rose-500'
                    } absolute top-1 text-[8px] right-1 text-white  group-hover:bg-rose-900 px-1 rounded-full`}
                  >
                    {nonCategorizedNum}
                  </span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {nonCategorizedNum} extratos sem categoria. Clique para
                  mostrar.
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          <Button
            className="bg-purple-500 hover:bg-purple-600 cursor-pointer w-full sm:w-auto flex justify-center items-center gap-1"
            onClick={fetchData}
          >
            <Search />
            Buscar
          </Button>

          {deletingMode ? (
            <div className="flex gap-2">
              <Button
                disabled={deleteIdList.length === 0}
                className="bg-rose-500 hover:bg-rose-600 cursor-pointer w-full sm:w-auto flex justify-center items-center gap-1"
                onClick={() => setOpenDeleteModal(true)}
              >
                <Check />
                Excluir {deleteIdList.length} selecionados
              </Button>

              <Button
                className="bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer w-full sm:w-auto flex justify-center items-center gap-1"
                onClick={() => {
                  setDeletingMode(false);
                  setDeleteIdList([]);
                }}
              >
                <X />
              </Button>
            </div>
          ) : (
            <ButtonGroup>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="bg-slate-200 border-r-[1px] border-slate-300 text-slate-700 hover:bg-slate-300 cursor-pointer w-full sm:w-auto flex justify-center items-center gap-1">
                    <Plus />
                    Novo Extrato
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end">
                  <DropdownMenuItem onClick={() => setOpenModalStatement(true)}>
                    Manual
                  </DropdownMenuItem>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <DropdownMenuItem>
                        Importar planilha
                        <DropdownMenuShortcut>
                          <ChevronRight />
                        </DropdownMenuShortcut>
                      </DropdownMenuItem>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="center">
                      <DropdownMenuItem
                        onClick={() => {
                          setOpenImportStatementModal(true);
                          setType('SIMPLE_ACCOUNT');
                        }}
                      >
                        Conta Simples
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setOpenImportStatementModal(true);
                          setType('PORTAO3');
                        }}
                      >
                        Portão3
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer w-full sm:w-auto flex justify-center items-center gap-1">
                    <Ellipsis />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    className="text-rose-500 hover:text-rose-500!"
                    onClick={() => setDeletingMode(true)}
                  >
                    <Trash className="text-rose-500" />
                    Excluir em massa
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </ButtonGroup>
          )}
        </div>
      </div>

      {/* Conteúdo */}
      {loading ? (
        <div className="w-full flex-1 flex justify-center items-center">
          <Loader className="w-10 h-10 animate-spin text-slate-500" />
        </div>
      ) : (
        <StatementsTable
          statementsData={statements}
          fetchData={fetchData}
          deletingMode={deletingMode}
          setDeleteIdList={setDeleteIdList}
          deleteIdList={deleteIdList}
        />
      )}

      <PaginationComponent
        currentPage={currentPage}
        totalPages={totalPages}
        loading={loading}
        onPageChange={setCurrentPage}
      />

      {/* Modais */}
      <ImportStatementsModal
        open={openImportStatementModal}
        setOpen={setOpenImportStatementModal}
        type={type}
        fetchData={fetchData}
      />

      <StatementsModal
        open={openModalStatement}
        setOpen={setOpenModalStatement}
        fetchData={fetchData}
      />

      <StatementsDeleteModal
        open={openDeleteModal}
        setOpen={setOpenDeleteModal}
        handleDelete={confirmDeleteMany}
        title="Excluir Extratos"
        content={`Tem certeza que deseja excluir ${deleteIdList.length} extratos?`}
      />
    </div>
  );
};
