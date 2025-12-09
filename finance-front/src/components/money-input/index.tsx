'use client';

import { useEffect, useState } from 'react';
import { Input } from '../ui/input';

interface MoneyInputProps {
  value: number;
  onChange: (value: number) => void;
  className?: string;
  allowNegative?: boolean;
}

export const MoneyInput = ({
  value,
  onChange,
  className,
  allowNegative = true,
}: MoneyInputProps) => {
  const [inputValue, setInputValue] = useState<string>(
    value ? Math.abs(value).toString() : ''
  );
  const [isNegative, setIsNegative] = useState(value < 0);

  useEffect(() => {
    const currentNumericValue = inputValue ? parseInt(inputValue, 10) / 100 : 0;
    const currentValue = isNegative
      ? -currentNumericValue
      : currentNumericValue;

    if (Math.abs(currentValue - value) > 0.009) {
      const absVal = value ? Math.abs(value).toFixed(2).replace('.', '') : '';
      setInputValue(absVal);
      setIsNegative(value < 0);
    }
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;

    const hasPlus = val.includes('+');
    const hasMinus = val.includes('-');

    let newIsNegative = isNegative;

    if (hasPlus && allowNegative) {
      newIsNegative = false;
    } else if (hasMinus && allowNegative) {
      newIsNegative = true;
    }

    setIsNegative(newIsNegative);

    const digits = val.replace(/[^\d]/g, '');
    setInputValue(digits);

    if (!digits) {
      onChange(0);
      return;
    }

    const numericValue = parseInt(digits, 10) / 100;
    onChange(newIsNegative ? -numericValue : numericValue);
  };

  const formatDisplay = () => {
    if (!inputValue) return '';
    const number = parseInt(inputValue, 10) / 100;
    return new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(number);
  };

  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
        {isNegative ? '- R$' : 'R$'}
      </span>
      <Input
        className={`${isNegative ? 'pl-12' : 'pl-10'} ${className || ''}`}
        value={formatDisplay()}
        onChange={handleChange}
      />
    </div>
  );
};
