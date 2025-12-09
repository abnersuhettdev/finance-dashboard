'use client';

import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart';
import { formatMoney } from '@/lib/formatters';
import { Cell, Pie, PieChart, Tooltip } from 'recharts';

interface PieData {
  id: number;
  name: string;
  value: number;
}

interface ChartPieLegendProps {
  data: PieData[];
}

const COLORS = [
  '#8FC4FF',
  '#193CB8',
  '#2B80FF',
  '#00C49F',
  '#FFBB28',
  '#FF8042',
  '#A28EFF',
  '#FF6F91',
];

export const description = 'A pie chart with a legend';

export function ChartPieLegend({ data }: ChartPieLegendProps) {
  const chartConfig = {
    value: { label: 'Total', color: 'var(--chart-1)' },
    ...Object.fromEntries(
      data.map((d, i) => [
        d.name,
        { label: d.name, color: COLORS[i % COLORS.length] },
      ])
    ),
  } satisfies ChartConfig;

  const colorMap = Object.fromEntries(
    data.map((d, i) => [d.name, COLORS[i % COLORS.length]])
  );

  return (
    <ChartContainer
      config={chartConfig}
      className="mx-auto aspect-square max-h-[300px] w-full"
    >
      <PieChart>
        <Pie
          data={data.map((d) => ({ ...d, value: Math.abs(d.value) }))}
          dataKey="value"
          nameKey="name"
          outerRadius={80}
          minAngle={5}
          paddingAngle={1}
          strokeWidth={1}
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>

        <Tooltip
          cursor={{ fill: 'transparent' }}
          content={({ active, payload }) => {
            if (!active || !payload || payload.length === 0) return null;

            const item = payload[0].payload as PieData;
            const color = colorMap[item.name];

            return (
              <div className="bg-slate-50 border border-slate-300 rounded-md shadow-lg p-2 text-xs flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="font-medium">{item.name}</span>
                </div>
                <div className="text-slate-600">{formatMoney(item.value)}</div>
              </div>
            );
          }}
        />

        <ChartLegend
          content={<ChartLegendContent nameKey="name" />}
          className="-translate-y-2 flex-wrap gap-4 *:justify-center text-xs"
        />
      </PieChart>
    </ChartContainer>
  );
}
