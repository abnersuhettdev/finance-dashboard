/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { CardContent } from '@/components/ui/card';
import { ChartConfig, ChartContainer } from '@/components/ui/chart';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis } from 'recharts';

interface CashFlowItem {
  date: string;
  incomes: number;
  outputs: number;
  balance: number;
}

interface CashFlowChartProps {
  data: CashFlowItem[];
}

export function CashFlowChart({ data }: CashFlowChartProps) {
  const sortedData = data
    .slice()
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const chartData = sortedData.map((d) => ({
    day: format(parseISO(d.date), 'dd MMM', { locale: ptBR }),
    entradas: d.incomes,
    saidas: d.outputs,
    saldo: d.balance,
  }));

  const colors = {
    saldo: '#155DFC',
    entradas: 'oklch(62.7% 0.194 149.214)',
    saidas: 'oklch(64.5% 0.246 16.439)',
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || payload.length === 0) return null;

    const p = payload[0].payload;

    return (
      <div className="bg-white p-2 rounded shadow border border-slate-200 text-sm">
        <div className="text-slate-500 font-semibold mb-1">{`Dia ${label}`}</div>
        <div className="text-green-600">
          Entradas:{' '}
          {p.entradas.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </div>
        <div className="text-rose-500">
          Saídas:{' '}
          {p.saidas.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </div>
        <div className="text-slate-600">
          Saldo:{' '}
          {p.saldo.toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
          })}
        </div>
      </div>
    );
  };

  const chartConfig: ChartConfig = {
    saldo: { label: 'Saldo', color: colors.saldo },
    entradas: { label: 'Entradas', color: colors.entradas },
    saidas: { label: 'Saídas', color: colors.saidas },
  };

  return (
    <CardContent>
      <ChartContainer className="max-h-40 w-full" config={chartConfig}>
        <AreaChart data={chartData} margin={{ left: 12, right: 12 }}>
          <defs>
            <linearGradient id="saldoGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colors.saldo} stopOpacity={0.4} />
              <stop offset="100%" stopColor={colors.saldo} stopOpacity={0.1} />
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
            dataKey="saldo"
            type="monotone"
            stroke={colors.saldo}
            fill="url(#saldoGradient)"
            dot={{ r: 3 }}
          />
        </AreaChart>
      </ChartContainer>
    </CardContent>
  );
}
