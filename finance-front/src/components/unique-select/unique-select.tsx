import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface IUniqueSelect {
  placeholder: string;
  options: { id: number; value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}

export const UniqueSelect = ({
  options,
  placeholder,
  value,
  onChange,
}: IUniqueSelect) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full bg-slate-50 border-slate-300 shadow-none text-slate-500">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem
            key={o.id}
            value={o.value}
            className="text-slate-700 hover:bg-slate-300! focus:bg-slate-300!"
          >
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
