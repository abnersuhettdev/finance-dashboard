'use client';

import { CardContent } from '@/components/ui/card';
import { ChartConfig, ChartContainer } from '@/components/ui/chart';
import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  TooltipProps,
  XAxis,
  YAxis,
} from 'recharts';

interface PlatformChartProps {
  data: {
    date: string;
    revenues: Record<string, number>;
    labels: Record<string, string>;
  }[];
  isReversed?: boolean;
  maxH?: string;
}

const baseConfig: ChartConfig = {
  disrupty: { label: 'Disrupty', color: '#F1B601' },
  cartpandaProducer: { label: 'Cartpanda Produtor', color: '#1E54F5' },
  cartpandaAffiliate: { label: 'Cartpanda Afiliado', color: '#809FF9' },
  perfectpay: { label: 'Perfect Pay', color: '#07948E' },
};

export function PlatformChart({ data, isReversed, maxH }: PlatformChartProps) {
  // monta dados do gráfico
  const chartData = data.map((item) => ({
    day: format(parseISO(item.date), 'dd MMM', { locale: ptBR }),
    ...item.revenues,
  }));

  // usa labels vindas do backend quando houver, mantendo as cores do baseConfig
  const labelsFromData = data[0]?.labels ?? {};
  const mergedConfig: ChartConfig = Object.fromEntries(
    Object.keys(baseConfig).map((k) => [
      k,
      { ...baseConfig[k], label: labelsFromData[k] ?? baseConfig[k].label },
    ])
  ) as ChartConfig;

  // pega apenas as chaves que têm algum valor ≠ 0 no período (sem arredondar; considera negativos também)
  const activeKeys = Object.keys(mergedConfig).filter((key) =>
    data.some((d) => Math.abs(d.revenues?.[key] ?? 0) > 0)
  );

  // se nada tiver dado, evita render vazio (o pai já checa, mas fica mais robusto)
  if (activeKeys.length === 0) {
    return (
      <CardContent>
        <p className="text-center text-slate-400 py-10">
          Nenhum dado disponível
        </p>
      </CardContent>
    );
  }

  // config filtrada só com o que será mostrado (impacta Tooltip/ChartContainer)
  const filteredConfig: ChartConfig = Object.fromEntries(
    activeKeys.map((k) => [k, mergedConfig[k]])
  ) as ChartConfig;

  // Tooltip customizado
  const CustomTooltip = ({
    active,
    payload,
    label,
  }: TooltipProps<number, string>) => {
    if (!active || !payload || payload.length === 0) return null;

    return (
      <div className="bg-white p-2 rounded-lg shadow-md border border-gray-200">
        <div className="font-semibold mb-1 text-slate-600">{label}</div>
        {payload
          .filter((p) => activeKeys.includes(p.dataKey as string))
          .map((p) => {
            const config = filteredConfig[p.dataKey as string];
            return (
              <div
                key={p.dataKey as string}
                className="flex items-center gap-2 text-slate-600"
              >
                <span
                  className="w-3 h-3 rounded-full inline-block"
                  style={{ backgroundColor: config?.color }}
                />
                <span className="text-sm">{config?.label}</span>
                <span className="ml-1 font-medium">
                  {(p.value as number).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  })}
                </span>
              </div>
            );
          })}
      </div>
    );
  };

  return (
    <CardContent>
      <ChartContainer
        className={`${maxH ? maxH : 'max-h-40'} w-full`}
        config={filteredConfig}
      >
        <BarChart accessibilityLayer data={chartData}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="day"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            orientation={isReversed ? 'top' : 'bottom'}
          />
          <YAxis reversed={isReversed} hide />
          <Tooltip
            content={<CustomTooltip />}
            cursor={{ fill: 'rgba(0,0,0,0.05)' }}
            wrapperStyle={{ pointerEvents: 'none' }}
          />
          {activeKeys.map((key) => (
            <Bar
              key={key}
              dataKey={key}
              fill={filteredConfig[key].color}
              radius={4}
            />
          ))}
        </BarChart>
      </ChartContainer>

      <div className="flex justify-center gap-6 mt-4">
        {activeKeys.map((key) => (
          <div key={key} className="flex items-center gap-2">
            <span
              className="w-3 h-3"
              style={{ backgroundColor: filteredConfig[key].color }}
            />
            <span className="text-sm text-muted-foreground">
              {filteredConfig[key].label}
            </span>
          </div>
        ))}
      </div>
    </CardContent>
  );
}
