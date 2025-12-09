'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Input } from '../ui/input';

interface PercentualInputProps {
  value: number; // valor decimal real: 0.00 a 100.00
  onChange: (value: number) => void;
  className?: string;
}

export const PercentualInput = ({
  value,
  onChange,
  className,
}: PercentualInputProps) => {
  const [input, setInput] = useState<string>(() => formatDisplay(value));
  const [focused, setFocused] = useState(false);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!focused) {
      setInput(formatDisplay(value));
    } else if (!mountedRef.current) {
      setInput(formatDisplay(value));
      mountedRef.current = true;
    }
  }, [value, focused]);

  function formatDisplay(num: number) {
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.min(Math.max(num, 0), 100));
  }

  function normalizeForParse(s: string) {
    let str = s.trim();
    if (str === '') return '';
    if (str.includes('.') && str.includes(',')) {
      str = str.replace(/\./g, '').replace(',', '.');
    } else if (str.includes(',')) {
      str = str.replace(',', '.');
    }
    str = str.replace(/[^0-9.]/g, '');
    const parts = str.split('.');
    if (parts.length > 2) {
      str = parts.shift() + '.' + parts.join('');
    }
    return str;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const normalized = normalizeForParse(raw);

    if (normalized === '' || normalized === '.') {
      setInput(raw);
      onChange(0);
      return;
    }

    let parsed = parseFloat(normalized);
    if (isNaN(parsed)) return;

    // limita o valor para não passar de 100
    if (parsed > 100) parsed = 100;

    // atualiza input local com o valor digitado pelo usuário
    // mantém string digitada se <=100, senão corrige para 100
    setInput(parsed >= 100 ? '100' : raw);

    onChange(parsed);
  };

  const handleFocus = () => {
    setFocused(true);
    setInput(String(value ?? ''));
  };

  const handleBlur = () => {
    setFocused(false);
    setInput(formatDisplay(value));
  };

  return (
    <div className="relative">
      <Input
        className={`pr-10 ${className || ''}`}
        value={input}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
        %
      </span>
    </div>
  );
};
