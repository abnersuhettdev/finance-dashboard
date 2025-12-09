import { Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface EditableFieldProps {
  value: number;
  onSave?: (newValue: number) => void;
  className?: string;
  editable?: boolean;
  fieldColor?: string;
  isMoneyField?: boolean;
  isNegative?: boolean; // se true, já inicia negativo
}

export const EditableField = ({
  value,
  onSave,
  className = '',
  editable = true,
  fieldColor = '',
  isMoneyField = true,
  isNegative = false,
}: EditableFieldProps) => {
  const [editing, setEditing] = useState(false);
  const [inputValue, setInputValue] = useState<string>('');
  const [localNegative, setLocalNegative] = useState<boolean>(
    isNegative || value < 0
  );
  const inputRef = useRef<HTMLInputElement>(null);

  // Inicializa estado sempre que a prop value mudar
  useEffect(() => {
    const absVal = Math.abs(value || 0)
      .toFixed(2)
      .replace('.', '');
    setInputValue(absVal);
    setLocalNegative(isNegative || value < 0);
  }, [value, isNegative]);

  const formatDisplay = () => {
    const number = parseInt(inputValue || '0', 10) / 100;
    const formatted = new Intl.NumberFormat('pt-BR', {
      style: isMoneyField ? 'currency' : undefined,
      currency: isMoneyField ? 'BRL' : undefined,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(number);

    // só coloca '-' se for negativo e diferente de 0
    return localNegative && number !== 0 ? `- ${formatted}` : formatted;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    // Detecta sinal negativo
    const negative = raw.trim().startsWith('-');
    setLocalNegative(negative);

    // Remove tudo que não for dígito
    const digits = raw.replace(/\D/g, '');
    setInputValue(digits);

    if (!digits) {
      onSave?.(0);
      return;
    }

    const numericValue = parseInt(digits, 10) / 100;
    onSave?.(negative ? -numericValue : numericValue);
  };

  const handleSave = () => {
    if (!inputValue) {
      onSave?.(0);
      setEditing(false);
      return;
    }
    const numericValue = parseInt(inputValue, 10) / 100;
    onSave?.(localNegative ? -numericValue : numericValue);
    setEditing(false);
  };

  return (
    <div className={`relative ${className} group`}>
      {editing ? (
        <input
          ref={inputRef}
          type="text"
          value={formatDisplay()}
          onChange={handleChange}
          onBlur={handleSave}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSave();
            if (e.key === 'Escape') setEditing(false);
          }}
          autoFocus
          className={`w-full ${
            fieldColor || 'bg-slate-100'
          } p-2 rounded-r-md outline-none`}
        />
      ) : (
        <div
          className={`flex items-center ${
            fieldColor || 'bg-slate-100'
          } p-2 rounded-r-md`}
        >
          <span>{formatDisplay()}</span>
          {editable && (
            <Pencil
              className="ml-2 h-4 w-4 text-slate-500 opacity-0 group-hover:opacity-100 cursor-pointer"
              onClick={() => setEditing(true)}
            />
          )}
        </div>
      )}
    </div>
  );
};
