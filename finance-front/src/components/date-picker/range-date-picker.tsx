'use client';

import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Calendar as CalendarIcon } from 'lucide-react';
import * as React from 'react';
import type { DateRange } from 'react-day-picker';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import CalendarRange from './calendar-range';

interface DatePickerProps {
  value?: DateRange | undefined;
  onChange?: (range: DateRange | undefined) => void;
  disableToday?: boolean;
  minDays?: number;
  numberOfMonths?: number;
  presets?: { label: string; range: DateRange }[];
}

export function DateRangePicker({
  value,
  onChange,
  disableToday,
  minDays = 0,
  numberOfMonths = 1,
  presets,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [internalRange, setInternalRange] = React.useState<
    DateRange | undefined
  >(value);

  React.useEffect(() => {
    setInternalRange(value);
  }, [value]);

  const disabledDays = React.useCallback(
    (date: Date) => {
      const today = new Date();
      today.setHours(23, 59, 59, 999);

      if (disableToday) {
        const isToday =
          date.getDate() === today.getDate() &&
          date.getMonth() === today.getMonth() &&
          date.getFullYear() === today.getFullYear();
        if (isToday) return true;
      }
      if (date > today) return true;
      return false;
    },
    [disableToday]
  );

  function handleSelect(next: DateRange | undefined) {
    setInternalRange(next);
    onChange?.(next);
  }

  const label =
    internalRange?.from && internalRange?.to
      ? `${format(internalRange.from, 'dd/MM/yyyy', {
          locale: ptBR,
        })} - ${format(internalRange.to, 'dd/MM/yyyy', { locale: ptBR })}`
      : 'Selecione um período';

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          id="date"
          className="min-w-[220px] justify-between font-medium text-slate-400 bg-slate-50 border-slate-300 shadow-none cursor-pointer hover:bg-slate-100 hover:text-slate-400"
        >
          {label}
          <CalendarIcon />
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className="w-auto overflow-hidden p-0 bg-transparent border-none"
        align="start"
      >
        <CalendarRange
          value={internalRange}
          onChange={handleSelect}
          disabled={disabledDays}
          minDays={minDays}
          numberOfMonths={numberOfMonths}
          presets={presets}
          disableToday={disableToday}
        />
      </PopoverContent>
    </Popover>
  );
}
