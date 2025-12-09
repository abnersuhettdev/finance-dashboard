/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { CardContent } from '@/components/ui/card';
import { ChartConfig, ChartContainer } from '@/components/ui/chart';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis } from 'recharts';

interface CashFlowItem {
  date: string;
  totalCash: number;
  retainedBalance: number;
  availableBalance: number;
}

interface CashFlowChartProps {
  data: CashFlowItem[];
}

export function CashHistoryChart({ data }: CashFlowChartProps) {
  const sortedData = data
    .slice()
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const chartData = sortedData.map((d) => ({
    day: format(parseISO(d.date), 'dd MMM', { locale: ptBR }),
    caixaTotal: d.totalCash,
    saldoRetido: d.retainedBalance,
    saldoDisponivel: d.availableBalance,
  }));

  const colors = {
    caixaTotal: '#00A63E',
    saldoRetido: '#143d23',
    saldoDisponivel: '#58ae78',
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || payload.length === 0) return null;

    const p = payload[0].payload;

    return (
      <div className="bg-white p-2 rounded shadow border border-slate-200 text-sm">
        <div className="text-slate-500 font-semibold mb-1">{`Dia ${label}`}</div>
        <div className="text-green-600">
          Caixa total:{' '}
          {p.caixaTotal.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </div>
        <div className="text-green-800">
          Saldo Retido:{' '}
          {p.saldoRetido.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </div>
        <div className="text-green-900">
          Saldo Disponível:{' '}
          {p.saldoDisponivel.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </div>
      </div>
    );
  };

  const chartConfig: ChartConfig = {
    caixaTotal: { label: 'Caixa Total', color: colors.caixaTotal },
    saldoRetido: { label: 'Saldo Retido', color: colors.saldoRetido },
    saldoDisponivel: {
      label: 'Saldo Disponível',
      color: colors.saldoDisponivel,
    },
  };

  return (
    <CardContent>
      <ChartContainer className="max-h-40 w-full" config={chartConfig}>
        <AreaChart data={chartData} margin={{ left: 12, right: 12 }}>
          <defs>
            <linearGradient id="totalCash" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={colors.caixaTotal}
                stopOpacity={0.4}
              />
              <stop
                offset="100%"
                stopColor={colors.caixaTotal}
                stopOpacity={0.1}
              />
            </linearGradient>
          </defs>

          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="day"
            type="category"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            className="text-slate-700"
            interval="preserveStartEnd"
          />

          <Tooltip content={CustomTooltip} cursor={false} />

          <Area
            dataKey="caixaTotal"
            type="monotone"
            stroke={colors.caixaTotal}
            fill="url(#totalCash)"
            dot={{ r: 3 }}
          />
        </AreaChart>
      </ChartContainer>
    </CardContent>
  );
}
