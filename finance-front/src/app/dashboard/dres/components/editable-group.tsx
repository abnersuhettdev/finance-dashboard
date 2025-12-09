import { EditableField } from '@/components/editable-field';

interface EditableItemProps {
  label: string;
  value: number;
  onSave: (newValue: number) => void;
  bold?: boolean;
  fieldColor?: string;
  border?: boolean;
  editable?: boolean;
  isMoneyField?: boolean;
  isNegative?: boolean;
}

export const EditableItem = ({
  label,
  value,
  onSave,
  bold = true,
  fieldColor,
  border = false,
  editable = true,
  isMoneyField = true,
  isNegative = false,
}: EditableItemProps) => (
  <div
    className={`flex  ${bold ? 'font-semibold' : ''} ${
      border ? 'border border-slate-300 rounded-md' : ''
    } `}
  >
    <div className={`flex-1  p-2 ${bold ? 'bg-slate-200 rounded-l-md' : ''}`}>
      {label}
    </div>
    <div className={`flex-1 ${bold ? 'bg-slate-100 rounded-r-md' : ''}`}>
      <EditableField
        value={value}
        fieldColor={fieldColor}
        onSave={onSave}
        editable={editable}
        isMoneyField={isMoneyField}
        isNegative={isNegative}
      />
    </div>
  </div>
);

interface EditableGroupProps {
  items: EditableItemProps[];
  className?: string;
}

export const EditableGroup = ({
  items,
  className = '',
}: EditableGroupProps) => (
  <div
    className={`border bg-slate-100 border-slate-300 rounded-md flex flex-col ${className}`}
  >
    {items.map((item, index) => (
      <EditableItem
        key={index}
        label={item.label}
        value={item.value}
        onSave={item.onSave}
        bold={item.bold}
        fieldColor={item.fieldColor}
        editable={item.editable}
        isNegative={item.isNegative}
      />
    ))}
  </div>
);
