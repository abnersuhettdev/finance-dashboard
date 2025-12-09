/* eslint-disable @typescript-eslint/no-explicit-any */
import { DatePicker } from '@/components/date-picker';
import { MoneyInput } from '@/components/money-input';
import MultiSelect from '@/components/multiselect';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { UniqueSelect } from '@/components/unique-select/unique-select';
import { getCategories } from '@/services/category.service';
import {
  createManualStatement,
  getStatementById,
  updateManualStatement,
} from '@/services/statements.service';
import { Category } from '@/types/category';
import { Check, Plus } from 'lucide-react';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface IStatementsModal {
  id?: number;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  fetchData: () => void;
}

const bankOptions = [
  { id: 1, label: 'Conta Simples', value: 'SIMPLE_ACCOUNT' },
  { id: 2, label: 'Portão3', value: 'PORTAO3' },
];

type CategoryType = 'ALL' | 'GREATER_THAN' | 'LESS_THAN' | 'EQUAL';

export const StatementsModal = ({
  id,
  open,
  setOpen,
  fetchData,
}: IStatementsModal) => {
  const [categoriesOptions, setCategoriesOptions] =
    useState<{ label: string; value: string }[]>();
  const [selectedCategory, setSelectedCategory] = useState<string[]>([]);
  const [selectedBankAccount, setSelectedBankAccount] =
    useState<string>('SIMPLE_ACCOUNT');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [description, setDescription] = useState('');
  const [value, setValue] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  const validateCategoryValue = (
    categoryId: string,
    statementValue: number
  ): boolean => {
    const category = categories.find((cat) => cat.id.toString() === categoryId);

    if (!category) return false;

    const categoryType = category.type as CategoryType;
    const categoryValue = category.value || 0;

    switch (categoryType) {
      case 'ALL':
        return true;

      case 'GREATER_THAN':
        return statementValue > categoryValue;

      case 'LESS_THAN':
        return statementValue < categoryValue;

      case 'EQUAL':
        return statementValue === categoryValue;

      default:
        return false;
    }
  };

  const validateAndFilterCategories = (
    categoryIds: string[],
    statementValue: number
  ): string[] => {
    return categoryIds.filter((categoryId) =>
      validateCategoryValue(categoryId, statementValue)
    );
  };

  const getCategoryValidationMessage = (
    categoryId: string,
    statementValue: number
  ): string => {
    const category = categories.find((cat) => cat.id.toString() === categoryId);

    if (!category) return 'Categoria não encontrada';

    const categoryType = category.type as CategoryType;
    const categoryValue = category.value || 0;

    switch (categoryType) {
      case 'GREATER_THAN':
        return `A categoria "${category.name}" só pode ser usada para valores maiores que ${categoryValue}`;

      case 'LESS_THAN':
        return `A categoria "${category.name}" só pode ser usada para valores menores que ${categoryValue}`;

      case 'EQUAL':
        return `A categoria "${category.name}" só pode ser usada para valores iguais a ${categoryValue}`;

      default:
        return `A categoria "${category.name}" não pode ser aplicada a este valor`;
    }
  };

  useEffect(() => {
    if (selectedCategory.length > 0 && value !== 0) {
      const validCategories = validateAndFilterCategories(
        selectedCategory,
        value
      );

      if (validCategories.length !== selectedCategory.length) {
        const removedCategories = selectedCategory.filter(
          (catId) => !validCategories.includes(catId)
        );

        removedCategories.forEach((catId) => {
          const message = getCategoryValidationMessage(catId, value);
          toast.error(message);
        });

        setSelectedCategory(validCategories);
      }
    }
  }, [value, selectedCategory, categories]);

  const handleCategoryChange = (newSelectedCategories: string[]) => {
    if (value === 0) {
      setSelectedCategory(newSelectedCategories);
      return;
    }

    const invalidCategories: string[] = [];
    const validCategories: string[] = [];

    newSelectedCategories.forEach((categoryId) => {
      if (validateCategoryValue(categoryId, value)) {
        validCategories.push(categoryId);
      } else {
        invalidCategories.push(categoryId);
      }
    });

    invalidCategories.forEach((categoryId) => {
      const message = getCategoryValidationMessage(categoryId, value);
      toast.error(message);
    });

    setSelectedCategory(validCategories);
  };

  const createStatement = async (statement: {
    date: Date;
    description: string;
    value: number;
    categories: { id: number; name: string }[];
    bankAccount: string;
  }) => {
    try {
      await createManualStatement(statement);
      fetchData();
      toast.success('Extrato criado com sucesso!');
    } catch (err) {
      toast.error('Erro ao criar extrato');
    } finally {
      setIsLoading(false);
    }
  };

  const updateStatement = async (
    id: number,
    statement: {
      date: Date;
      description: string;
      value: number;
      categories: { id: number; name: string }[];
      bankAccount: string;
    }
  ) => {
    try {
      await updateManualStatement(id, statement);
      fetchData();
      toast.success('Extrato atualizado com sucesso!');
    } catch (err) {
      toast.error('Erro ao atualizar extrato');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = () => {
    setIsLoading(true);

    if (!date) {
      toast.error('Insira uma data válida!');
      setIsLoading(false);
      return;
    }

    if (!description.trim()) {
      toast.error('A descrição não pode estar vazia!');
      setIsLoading(false);
      return;
    }

    if (!value) {
      toast.error('Insira um valor válido!');
      setIsLoading(false);
      return;
    }

    if (!selectedBankAccount) {
      toast.error('Selecione uma conta bancária!');
      setIsLoading(false);
      return;
    }

    const finalValidCategories = validateAndFilterCategories(
      selectedCategory,
      value
    );
    if (finalValidCategories.length !== selectedCategory.length) {
      toast.error(
        'Algumas categorias selecionadas não são válidas para este valor!'
      );
      setIsLoading(false);
      return;
    }

    const selectedDate = new Date(date);
    const now = new Date();

    const brDate = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      selectedDate.getDate(),
      now.getHours(),
      now.getMinutes(),
      now.getSeconds(),
      now.getMilliseconds()
    );

    const statement = {
      date: brDate,
      description: description,
      value: value,
      categories: finalValidCategories.map((id) => {
        const category = categoriesOptions?.find((c) => c.value === id);
        return { id: Number(id), name: category?.label || '' };
      }),
      bankAccount: selectedBankAccount,
    };

    if (id) {
      updateStatement(id, statement);
    } else {
      createStatement(statement);
    }

    setOpen(false);
    handleClear();
  };

  const handleClear = () => {
    setDate(undefined);
    setDescription('');
    setValue(0);
    setSelectedCategory([]);
    setSelectedBankAccount('SIMPLE_ACCOUNT');
    setOpen(false);
  };

  const getStatement = async (id: number) => {
    setIsLoading(true);
    try {
      const data = await getStatementById(id);
      const statement = data.statement;
      const statementsCategories = (statement.categories || []).map(
        (c: any) => {
          return c.id.toString();
        }
      );

      setDate(new Date(statement.date));
      setDescription(statement.description);
      setValue(statement.value);
      setSelectedCategory(statementsCategories);
      setSelectedBankAccount(statement.bankAccount);
    } catch (err) {
      toast.error('Erro ao buscar extrato');
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoriesOptions = async () => {
    setIsLoading(true);

    try {
      const data = await getCategories({ limit: 100 });
      const categoriesMapped = data.categories.map((c: Category) => {
        return {
          label: c.name,
          value: c.id.toString(),
        };
      });
      setCategories(data.categories);
      setCategoriesOptions(categoriesMapped);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao buscar categorias');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      if (id) {
        getStatement(id);
      }

      getCategoriesOptions();
    }
  }, [id, open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{id ? 'Editar Extrato' : 'Criar Extrato'}</DialogTitle>
        </DialogHeader>

        <div className="flex gap-2">
          <div className="flex flex-1 flex-col gap-2">
            <Label className="text-slate-500">Data</Label>
            <DatePicker value={date} onChange={setDate} />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label className="text-slate-500">Valor</Label>
          <MoneyInput
            className="bg-slate-50 border-slate-300 shadow-none text-slate-700 font-medium"
            value={value}
            onChange={setValue}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label className="text-slate-500">Descrição</Label>
          <Input
            className="bg-slate-50 border-slate-300 shadow-none text-slate-500"
            placeholder="Digite o nome do extrato..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label className="text-slate-500">Categorias</Label>
          <MultiSelect
            className="border-slate-300 shadow-none text-slate-500"
            options={categoriesOptions}
            value={selectedCategory}
            onChange={handleCategoryChange}
            placeholder="Selecione as categorias..."
            isLoading={isLoading}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label className="text-slate-500">Conta bancária</Label>

          <UniqueSelect
            options={bankOptions}
            onChange={setSelectedBankAccount}
            placeholder="Selecione a conta bancária..."
            value={selectedBankAccount!}
          />
        </div>

        <DialogFooter>
          <Button
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 cursor-pointer"
            onClick={handleClear}
          >
            Descartar
          </Button>
          <Button
            className="bg-purple-500 hover:bg-purple-600 cursor-pointer"
            onClick={handleSubmit}
          >
            {id ? <Check /> : <Plus />}
            {id ? 'Salvar Alterações' : 'Criar Extrato'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
