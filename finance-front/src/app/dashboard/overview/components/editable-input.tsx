'use client';

import { useEffect, useRef, useState } from 'react';

interface EditableMoneyInputProps {
  value: number; // valor em decimal real (ex: 1095856.34)
  onSave: (newValue: number) => void;
  allowNegative?: boolean;
  onCancel?: () => void;
  className?: string;
}

export const EditableMoneyInput = ({
  value,
  onSave,
  allowNegative = true,
  onCancel,
  className = '',
}: EditableMoneyInputProps) => {
  const [inputValue, setInputValue] = useState(formatCurrency(Math.abs(value)));
  const [isNegative, setIsNegative] = useState(value < 0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInputValue(formatCurrency(Math.abs(value)));
    setIsNegative(value < 0);
    inputRef.current?.focus();
  }, [value]);

  function formatCurrency(num: number) {
    return num.toLocaleString('pt-BR', {
      style: 'decimal',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function parseCurrency(str: string) {
    const normalized = str.replace(/\./g, '').replace(',', '.');
    const parsed = parseFloat(normalized);
    return isNaN(parsed) ? 0 : parsed;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let raw = e.target.value;

    // permite negativo apenas se allowNegative
    if (allowNegative) {
      // se campo está vazio, remove sinal
      if (raw === '') {
        setIsNegative(false);
      } else {
        // verifica se usuário digitou + ou -
        const hasPlus = raw.includes('+');
        const hasMinus = raw.includes('-');

        // remove todos os sinais do texto visível
        raw = raw.replace(/[+-]/g, '');

        if (hasMinus) setIsNegative(true);
        if (hasPlus) setIsNegative(false);
      }
    } else {
      setIsNegative(false);
      raw = raw.replace(/-/g, '');
    }

    setInputValue(raw);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const target = e.currentTarget as HTMLInputElement;
    const selStart = target.selectionStart ?? 0;

    // remover sinal apenas se Backspace no início
    if (
      allowNegative &&
      e.key === 'Backspace' &&
      selStart === 0 &&
      isNegative
    ) {
      e.preventDefault();
      setIsNegative(false);
      return;
    }

    if (e.key === 'Enter') {
      saveValue();
    } else if (e.key === 'Escape') {
      if (onCancel) onCancel();
      else setInputValue(formatCurrency(Math.abs(value)));
    }
  };

  const saveValue = () => {
    let parsed = parseCurrency(inputValue);
    if (isNegative) parsed = -Math.abs(parsed);
    onSave(parsed);
  };

  const handleBlur = () => {
    saveValue();
    onCancel?.();
  };

  return (
    <div className="relative w-full">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none text-lg">
        {allowNegative && isNegative ? '- R$' : 'R$'}
      </span>
      <input
        ref={inputRef}
        type="text"
        className={`pl-14 py-1 border border-slate-300 rounded-md w-full text-xl font-semibold ${className}`}
        value={inputValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
      />
    </div>
  );
};
