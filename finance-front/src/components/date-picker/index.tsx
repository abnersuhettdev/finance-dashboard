'use client';

import * as React from 'react';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Calendar as CalendarIcon } from 'lucide-react';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface DatePickerProps {
  value?: Date | undefined;
  onChange?: (date: Date | undefined) => void;
  type?: 'from' | 'to';
  referenceDate?: Date | undefined;
}

export function DatePicker({
  value,
  onChange,
  type,
  referenceDate,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [internalDate, setInternalDate] = React.useState<Date | undefined>(
    value ?? undefined
  );

  React.useEffect(() => {
    setInternalDate(value ?? undefined);
  }, [value]);

  const disabledDays = React.useCallback(
    (date: Date) => {
      const today = new Date();
      today.setHours(23, 59, 59, 999);

      if (date > today) {
        return true;
      }

      if (type === 'from') {
        return false;
      }

      if (type === 'to' && referenceDate) {
        const referenceDayStart = new Date(referenceDate);
        referenceDayStart.setHours(0, 0, 0, 0);

        const currentDayStart = new Date(date);
        currentDayStart.setHours(0, 0, 0, 0);

        return currentDayStart < referenceDayStart;
      }

      return false;
    },
    [type, referenceDate]
  );

  const handleSelect = (date: Date | undefined) => {
    setInternalDate(date);
    onChange?.(date ?? undefined);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          id="date"
          className="justify-between font-medium text-slate-500 bg-slate-50 border-slate-300 shadow-none cursor-pointer hover:bg-slate-100 hover:text-slate-600"
        >
          {internalDate
            ? internalDate.toLocaleDateString('pt-BR')
            : 'Selecione uma data'}
          <CalendarIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto overflow-hidden p-0" align="start">
        <Calendar
          mode="single"
          selected={internalDate}
          captionLayout="dropdown"
          onSelect={handleSelect}
          disabled={disabledDays}
        />
      </PopoverContent>
    </Popover>
  );
}
