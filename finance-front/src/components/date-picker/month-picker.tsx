'use client';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import * as React from 'react';

const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

interface MonthPickerProps {
  value?: Date | null;
  onChange?: (date: Date | null) => void;
  placeholder?: string;
}

export function MonthPicker({
  value,
  onChange,
  placeholder = 'Selecione um mês',
}: MonthPickerProps) {
  const [open, setOpen] = React.useState(false);
  const [internalDate, setInternalDate] = React.useState<Date | undefined>(
    value ?? undefined
  );
  const [year, setYear] = React.useState<number>(
    value?.getFullYear() ?? new Date().getFullYear()
  );

  React.useEffect(() => {
    setInternalDate(value ?? undefined);
    setYear(value?.getFullYear() ?? new Date().getFullYear());
  }, [value]);

  const handleSelect = (monthIndex: number) => {
    const selected = new Date(year, monthIndex, 1);
    setInternalDate(selected);
    onChange?.(selected);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="justify-between w-32 text-slate-500 bg-slate-50 border-slate-300 shadow-none cursor-pointer hover:bg-slate-100 hover:text-slate-600"
        >
          {internalDate
            ? internalDate
                .toLocaleString('pt-BR', { month: 'long' })
                .replace(/^./, (c) => c.toUpperCase())
            : placeholder}
          <CalendarIcon />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-72 p-4" align="start">
        <div className="flex justify-between items-center mb-4 text-slate-700">
          <Button
            size="sm"
            onClick={() => setYear((y) => y - 1)}
            className="bg-slate-500 "
          >
            <ChevronLeft />
          </Button>
          <span className="font-medium">{year}</span>
          <Button
            size="sm"
            onClick={() => setYear((y) => y + 1)}
            className="bg-slate-500 "
          >
            <ChevronRight />
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-2 text-slate-700">
          {MONTHS.map((month, idx) => (
            <Button
              key={month}
              size="sm"
              variant={
                internalDate?.getMonth() === idx &&
                internalDate.getFullYear() === year
                  ? 'default'
                  : 'outline'
              }
              className={`${
                internalDate?.getMonth() === idx &&
                internalDate.getFullYear() === year
                  ? 'bg-slate-500 hover:bg-slate-600'
                  : ''
              } cursor-pointer`}
              onClick={() => handleSelect(idx)}
            >
              {month.slice(0, 3)}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
