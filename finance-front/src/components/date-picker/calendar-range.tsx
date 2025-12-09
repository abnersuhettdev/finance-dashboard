'use client';

import { addDays } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import * as React from 'react';
import type { DateRange, Matcher } from 'react-day-picker';

import { Calendar } from '@/components/ui/calendar';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';

type Props = {
  value?: DateRange | undefined;
  onChange?: (range: DateRange | undefined) => void;
  disabled?: Matcher | Matcher[] | ((date: Date) => boolean);
  minDays?: number;
  numberOfMonths?: number;
  presets?: { label: string; range: DateRange }[];
  disableToday?: boolean;
};

export default function CalendarRange({
  value,
  onChange,
  disabled,
  minDays = 0,
  numberOfMonths = 1,
  presets,
  disableToday = true,
}: Props) {
  const [range, setRange] = React.useState<DateRange | undefined>(value);
  React.useEffect(() => setRange(value), [value]);

  function apply(next: DateRange | undefined) {
    setRange(next);
    onChange?.(next);
  }

  const normalizePreset = (r: DateRange): DateRange => {
    if (!r.from) return r;
    const required = Math.max(minDays - 1, 0);
    if (!r.to) return { from: r.from, to: addDays(r.from, required) };
    const ms = r.to.getTime() - r.from.getTime();
    const days = Math.floor(ms / 86400000);
    if (days < required) return { from: r.from, to: addDays(r.from, required) };
    return r;
  };

  const isSameLocalDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const mergedDisabled = React.useMemo<
    Matcher | Matcher[] | ((date: Date) => boolean) | undefined
  >(() => {
    if (!disableToday) return disabled;

    const disableTodayFn = (d: Date) => isSameLocalDay(d, new Date());

    if (!disabled) return disableTodayFn;

    if (typeof disabled === 'function') {
      return (d: Date) => disabled(d) || disableTodayFn(d);
    }

    const arr = Array.isArray(disabled) ? disabled : [disabled];
    return [...arr, disableTodayFn];
  }, [disabled, disableToday]);

  return (
    <Card className="py-0 bg-slate-100 border-slate-200">
      <CardContent className="px-4 flex gap-4">
        {presets?.length ? (
          <div className="flex flex-col gap-2 border-r border-slate-200 py-4 pr-4 min-w-40">
            {presets.map((p) => {
              const same =
                range?.from &&
                range?.to &&
                p.range.from &&
                p.range.to &&
                range.from.toDateString() === p.range.from.toDateString() &&
                range.to.toDateString() === p.range.to.toDateString();

              return (
                <Button
                  key={p.label}
                  variant={same ? 'secondary' : 'ghost'}
                  size="default"
                  className={`border-none w-min whitespace-nowrap hover:bg-slate-200  ${
                    same ? 'bg-slate-200 text-slate-700' : 'text-slate-700'
                  }`}
                  onClick={() => apply(normalizePreset(p.range))}
                >
                  {p.label}
                </Button>
              );
            })}
          </div>
        ) : null}

        <Calendar
          locale={ptBR}
          mode="range"
          numberOfMonths={numberOfMonths}
          selected={range}
          defaultMonth={range?.from ?? new Date()}
          onSelect={apply}
          disabled={mergedDisabled}
          min={minDays}
          captionLayout="dropdown"
          className="rounded-lg border-none px-0"
          max={90}
        />
      </CardContent>
    </Card>
  );
}
