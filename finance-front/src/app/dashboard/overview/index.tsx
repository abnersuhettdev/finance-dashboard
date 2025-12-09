import { MonthPicker } from '@/components/date-picker/month-picker';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMoney } from '@/lib/formatters';
import {
  getByCategory,
  getCashFlow,
  getCashHistory,
  getChargebackByPlatform,
  getExpectedByPlatform,
  getOverview,
  getRefundByPlatform,
  getRevenueByPlatform,
  updateOverview,
} from '@/services/overview.service';
import { getStatements } from '@/services/statements.service';
import { Statement } from '@/types/statements';
import { ArrowUpRight, Loader, Search, SquarePen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { CashFlowChart } from './components/cash-flow-chart';
import { CashHistoryChart } from './components/cash-history-chart';
import { ChartPieLegend } from './components/chart';
import { EditableMoneyInput } from './components/editable-input';
import { PlatformChart } from './components/invoice-chart';
import { LastTransactionsTable } from './components/last-transactions';

interface ICards {
  key: string;
  title: string;
  amount: number;
}

export const Overview = () => {
  const [cards, setCards] = useState<ICards[]>([]);
  const [lastTransactions, setLastTransactions] = useState<Statement[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const today = new Date();
  const [month, setMonth] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [categoryChartData, setCategoryChartData] = useState<
    { id: number; name: string; value: number }[]
  >([]);
  const [cashFlowChartData, setCashFlowChartData] = useState<
    { date: string; incomes: number; outputs: number; balance: number }[]
  >([]);
  const [cashHistoryChartData, setCashHistoryChartData] = useState<
    {
      date: string;
      totalCash: number;
      retainedBalance: number;
      availableBalance: number;
    }[]
  >([]);
  const [platformRevenueChartData, setPlatformRevenueChartData] = useState<
    {
      date: string;
      revenues: Record<string, number>;
      labels: Record<string, string>;
    }[]
  >([]);
  const [platformRefundChartData, setPlatformRefundChartData] = useState<
    {
      date: string;
      revenues: Record<string, number>;
      labels: Record<string, string>;
    }[]
  >([]);
  const [platformChargebackChartData, setPlatformChargebackChartData] =
    useState<
      {
        date: string;
        revenues: Record<string, number>;
        labels: Record<string, string>;
      }[]
    >([]);
  const [platformExpectedChartData, setPlatformExpectedChartData] = useState<
    {
      date: string;
      revenues: Record<string, number>;
      labels: Record<string, string>;
    }[]
  >([]);
  const router = useRouter();

  const handleEditCard = (key: string) => setEditingKey(key);

  const handleChangeAmount = (key: string, newAmount: number) =>
    setCards((prev) =>
      prev.map((c) => (c.key === key ? { ...c, amount: newAmount } : c))
    );

  const fetchData = async () => {
    setLoading(true);

    setCards([
      { key: 'totalCash', title: 'Caixa total', amount: 0 },
      { key: 'retainedBalance', title: 'Saldo retido', amount: 0 },
      { key: 'expenses', title: 'Despesas', amount: 0 },
      { key: 'availableBalance', title: 'Saldo disponível', amount: 0 },
    ]);
    setLastTransactions([]);
    setCategoryChartData([]);
    setCashFlowChartData([]);
    setPlatformRevenueChartData([]);
    setPlatformRefundChartData([]);
    setPlatformChargebackChartData([]);
    setPlatformExpectedChartData([]);
    setCashHistoryChartData([]);
    try {
      const selectedMonth = month.getMonth() + 1;
      const selectedYear = month.getFullYear();

      const overviewData = await getOverview(selectedMonth, selectedYear);

      const startOfMonth = new Date(selectedYear, selectedMonth - 1, 1);
      const endOfMonth = new Date(selectedYear, selectedMonth, 0);
      endOfMonth.setHours(23, 59, 59, 999);

      const last10Transactions = await getStatements({
        limit: 10,
        page: 1,
        fromDate: startOfMonth,
        toDate: endOfMonth,
      });

      const categoryChart = await getByCategory(month);

      const cashFlowChart = await getCashFlow(selectedMonth, selectedYear);

      const cashHistoryChart = await getCashHistory(
        selectedMonth,
        selectedYear
      );

      const revenueByPlatformChart = await getRevenueByPlatform(
        selectedMonth,
        selectedYear
      );

      const refundByPlatformChart = await getRefundByPlatform(
        selectedMonth,
        selectedYear
      );

      const chargebackByPlatformChart = await getChargebackByPlatform(
        selectedMonth,
        selectedYear
      );

      const expectedByPlatformChart = await getExpectedByPlatform(
        selectedMonth,
        selectedYear
      );

      if (!overviewData) {
        toast.error('Dados não encontrados para este mês');
      } else {
        setCards([
          {
            key: 'totalCash',
            title: 'Caixa total',
            amount: overviewData.totalCash,
          },
          {
            key: 'retainedBalance',
            title: 'Saldo retido',
            amount: overviewData.retainedBalance,
          },
          { key: 'expenses', title: 'Despesas', amount: overviewData.expenses },
          {
            key: 'availableBalance',
            title: 'Saldo disponível',
            amount: overviewData.availableBalance,
          },
        ]);
      }

      setLastTransactions(last10Transactions?.statements || []);
      setCategoryChartData(categoryChart || []);
      setCashFlowChartData(cashFlowChart || []);
      setCashHistoryChartData(cashHistoryChart || []);
      setPlatformRevenueChartData(revenueByPlatformChart || []);
      setPlatformRefundChartData(refundByPlatformChart || []);
      setPlatformChargebackChartData(chargebackByPlatformChart || []);
      setPlatformExpectedChartData(expectedByPlatformChart || []);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao buscar dados do overview');
    } finally {
      setLoading(false);
    }
  };

  const onSave = async (card: ICards, val: number) => {
    try {
      await updateOverview({
        [card.key]: val,
        month: month.getMonth() + 1,
        year: month.getFullYear(),
      });
      toast.success(`${card.title} atualizado`);
      handleChangeAmount(card.key, val);
      setEditingKey(null);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao atualizar valor');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="relative flex flex-col gap-4">
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70">
          <Loader className="w-16 h-16 animate-spin text-purple-500" />
        </div>
      )}

      <div className="w-full flex items-center gap-2 justify-end">
        <MonthPicker
          value={month}
          onChange={(date) => date && setMonth(date)}
        />
        <Button
          className="bg-purple-500 hover:bg-purple-600 cursor-pointer"
          onClick={fetchData}
        >
          <Search /> Buscar
        </Button>
      </div>

      <div className="flex gap-3 flex-wrap lg:flex-nowrap">
        {cards.map((card) => {
          const isEditing = editingKey === card.key;
          return (
            <Card
              key={card.key}
              className="group w-full border-slate-300 shadow-none p-4 gap-1 relative cursor-pointer"
              onClick={() => !isEditing && handleEditCard(card.key)}
            >
              <CardTitle className="text-base font-medium text-slate-500">
                {card.title}
              </CardTitle>
              <CardContent
                className={`text-3xl flex items-center gap-3 font-semibold ${
                  card.amount < 0 ? 'text-rose-500' : 'text-slate-700'
                } p-0`}
              >
                {isEditing ? (
                  <EditableMoneyInput
                    value={card.amount}
                    onSave={(val) => onSave(card, val)}
                    onCancel={() => setEditingKey(null)}
                    className="w-full"
                  />
                ) : (
                  <>
                    <p>{formatMoney(card.amount)}</p>
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <SquarePen className="w-5 h-5 text-slate-400" />
                    </span>
                  </>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        <Card className="border-slate-300 shadow-none flex-1 max-h-100">
          <CardHeader>
            <CardTitle className="font-medium text-slate-700 flex justify-between">
              Gastos por Categoria
              <span
                className="flex items-center gap-2 text-sm text-slate-500 hover:border-b border-b-slate-500 cursor-pointer"
                onClick={() => router.push('categories')}
              >
                Gerenciar Categorias <ArrowUpRight className="size-4" />
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categoryChartData.length > 0 ? (
              <ChartPieLegend data={categoryChartData} />
            ) : (
              <p className="text-center text-slate-400 py-20">
                Nenhum dado disponível para este mês
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-300 shadow-none flex-1 max-h-100">
          <CardHeader>
            <CardTitle className="font-medium text-slate-700">
              Previsão de Saldo
            </CardTitle>
          </CardHeader>
          {platformExpectedChartData.some((p) =>
            Object.values(p.revenues).some((v) => v > 0)
          ) ? (
            <PlatformChart maxH="max-h-65" data={platformExpectedChartData} />
          ) : (
            <p className="text-center text-slate-400 py-20">
              Nenhum dado disponível para este mês
            </p>
          )}
        </Card>
      </div>

      <Card className="border-slate-300 shadow-none flex-1">
        <CardHeader>
          <CardTitle className="font-medium text-slate-700">
            Fluxo de Caixa Diário
          </CardTitle>
        </CardHeader>

        {cashFlowChartData.some(
          (p) => p.balance !== 0 || p.incomes !== 0 || p.outputs !== 0
        ) ? (
          <CashFlowChart data={cashFlowChartData} />
        ) : (
          <p className="text-center text-slate-400 py-20">
            Nenhum dado disponível para este mês
          </p>
        )}

        <CardHeader>
          <CardTitle className="font-medium text-slate-700">
            Linha do Tempo do Caixa
          </CardTitle>
        </CardHeader>
        {cashHistoryChartData.some(
          (p) =>
            p.totalCash !== 0 ||
            p.retainedBalance !== 0 ||
            p.availableBalance !== 0
        ) ? (
          <CashHistoryChart data={cashHistoryChartData} />
        ) : (
          <p className="text-center text-slate-400 py-20">
            Nenhum dado disponível para este mês
          </p>
        )}
      </Card>

      <Card className="border-slate-300 shadow-none flex-1">
        <CardHeader>
          <CardTitle className="font-medium text-slate-700">
            Faturamento por plataforma
          </CardTitle>
        </CardHeader>

        {platformRevenueChartData.some((p) =>
          Object.values(p.revenues).some((v) => v > 0)
        ) ? (
          <PlatformChart data={platformRevenueChartData} />
        ) : (
          <p className="text-center text-slate-400 py-20">
            Nenhum dado disponível para este mês
          </p>
        )}

        <CardHeader>
          <CardTitle className="font-medium text-slate-700">
            Reembolsos por plataforma
          </CardTitle>
        </CardHeader>
        {platformRefundChartData.some((p) =>
          Object.values(p.revenues).some((v) => v > 0)
        ) ? (
          <PlatformChart data={platformRefundChartData} isReversed />
        ) : (
          <p className="text-center text-slate-400 py-20">
            Nenhum dado disponível para este mês
          </p>
        )}

        <CardHeader>
          <CardTitle className="font-medium text-slate-700">
            Chargeback por plataforma
          </CardTitle>
        </CardHeader>
        {platformChargebackChartData.some((p) =>
          Object.values(p.revenues).some((v) => v > 0)
        ) ? (
          <PlatformChart data={platformChargebackChartData} isReversed />
        ) : (
          <p className="text-center text-slate-400 py-20">
            Nenhum dado disponível para este mês
          </p>
        )}
      </Card>

      <Card className="border-slate-300 shadow-none flex-1">
        <CardHeader>
          <CardTitle className="font-medium text-slate-700 flex justify-between">
            Últimas Transações
            <span
              className="flex items-center gap-2 text-sm text-slate-500 hover:border-b border-b-slate-500 cursor-pointer"
              onClick={() => router.push('statements')}
            >
              Visualizar Extratos <ArrowUpRight className="size-4" />
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-y-auto">
          {lastTransactions.length > 0 ? (
            <LastTransactionsTable lastTransactionsData={lastTransactions} />
          ) : (
            <p className="text-center text-slate-400 py-20">
              Nenhuma transação encontrada
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
