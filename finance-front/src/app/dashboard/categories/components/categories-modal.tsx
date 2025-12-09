/* eslint-disable @typescript-eslint/no-explicit-any */
import { MoneyInput } from '@/components/money-input';
import { TagsInput } from '@/components/tags-input';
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
import { Switch } from '@/components/ui/switch';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { UniqueSelect } from '@/components/unique-select/unique-select';
import {
  createCategory,
  getCategoryById,
  updateCategory,
} from '@/services/category.service';
import { Check, Info, Plus } from 'lucide-react';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface ICategoriesModal {
  id?: number;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  fetchData: () => void;
}

const types = [
  { id: 1, label: 'Todos', value: 'ALL' },
  { id: 2, label: 'Maior que', value: 'GREATER_THAN' },
  { id: 3, label: 'Menor que', value: 'LESS_THAN' },
  { id: 4, label: 'Igual a', value: 'EQUAL' },
];

export const CategoriesModal = ({
  id,
  open,
  setOpen,
  fetchData,
}: ICategoriesModal) => {
  const [name, setName] = useState('');
  const [value, setValue] = useState<number>(0);
  const [isNeutral, setIsNeutral] = useState<boolean>(false);
  const [tags, setTags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [type, setType] = useState<string>('ALL');

  const handleSubmit = () => {
    setIsLoading(true);

    if (!name.trim()) {
      toast.error('O nome não pode estar vazio!');
      setIsLoading(false);
      return;
    }

    if (tags.length === 0) {
      toast.error('O padrão de descrição não pode estar vazio!');
      setIsLoading(false);
      return;
    }

    if (
      type !== 'ALL' &&
      type !== 'LESS_THAN' &&
      type !== 'GREATER_THAN' &&
      value === 0
    ) {
      toast.error('O valor deve ser diferente de 0!');
      setIsLoading(false);
      return;
    }

    const category = {
      name,
      patterns: tags,
      type,
      value,
      isNeutral,
    };

    if (id) {
      update(id, category);
    } else {
      create(category);
    }

    setOpen(false);
    handleClear();
  };

  const handleClear = () => {
    setName('');
    setTags([]);
    setValue(0);
    setType('ALL');
    setOpen(false);
  };

  const create = async (category: {
    name: string;
    patterns: string[];
    type: string;
    value?: number;
    isNeutral: boolean;
  }) => {
    try {
      await createCategory(category);
      fetchData();
      toast.success('Categoria criada com sucesso!');
    } catch (err) {
      toast.error('Erro ao criar categoria');
    } finally {
      setIsLoading(false);
    }
  };

  const update = async (
    id: number,
    category: {
      name: string;
      patterns: string[];
      value?: number;
      type: string;
      isNeutral: boolean;
    }
  ) => {
    try {
      await updateCategory(id, category);
      fetchData();
      toast.success('Categoria atualizada com sucesso!');
    } catch (err) {
      toast.error('Erro ao editar categoria');
    } finally {
      setIsLoading(false);
    }
  };

  const getCategory = async (id: number) => {
    setIsLoading(true);
    try {
      const data = await getCategoryById(id);
      setName(data.category.name);
      const dataTags = data.category.patterns.map((p: any) => p.pattern);
      setTags([...dataTags]);
      setType(data.category.type);
      setValue(data.category.value);
      setIsNeutral(data.category.isNeutral);
    } catch (err) {
      toast.error('Erro ao buscar categoria');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id && open) {
      getCategory(id);
    }
  }, [id, open]);

  useEffect(() => {
    if (type === 'ALL') setValue(0);
  }, [type]);

  useEffect(() => {
    if (open === false) handleClear();
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {id ? 'Editar Categoria' : 'Criar Categoria'}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label className="text-slate-500">Nome</Label>
            <Input
              className="bg-slate-50 border-slate-300 shadow-none text-slate-500"
              placeholder="Digite o nome da categoria..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1 text-slate-500">
              <Label>Padrões de Extrato </Label>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-3" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-3xs text-center flex flex-col gap-1">
                    <p>
                      Digite palavras ou trechos que aparecem na descrição do
                      extrato e que você quer associar a esta categoria. Sempre
                      que um extrato contiver esse padrão, ele será classificado
                      nessa categoria.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <TagsInput value={tags} onChange={(tags) => setTags(tags)} />

            <div className="flex flex-col gap-2 text-slate-500">
              <div className="flex gap-2 items-center">
                <Label>Valor</Label>{' '}
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="size-3" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-3xs text-center flex flex-col gap-1">
                      <p>
                        Defina o valor do extrato precisa ser maior, menor ou
                        igual a um número para que o extrato entre nessa
                        categoria.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <div className="flex gap-3">
                <div className="basis-1/3">
                  <UniqueSelect
                    options={types}
                    placeholder="Selecione um tipo"
                    value={type}
                    onChange={setType}
                  />
                </div>
                <div
                  className={`flex-grow ${
                    type === 'ALL' ? 'pointer-events-none opacity-50' : ''
                  }`}
                >
                  <MoneyInput
                    className="bg-slate-50 border-slate-300 shadow-none text-slate-700 font-medium pl-10!"
                    value={value}
                    onChange={setValue}
                    allowNegative={false}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 mt-2">
                <Switch checked={isNeutral} onCheckedChange={setIsNeutral} />
                <Label>Categoria neutra</Label>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="size-3" />
                    </TooltipTrigger>
                    <TooltipContent className="max-w-3xs text-center flex flex-col gap-1">
                      <p>
                        Categorias neutras não afetam o saldo. Elas não entram
                        como receita nem despesa nos extratos.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 cursor-pointer"
            onClick={handleClear}
          >
            Descartar
          </Button>
          <Button
            disabled={isLoading}
            className="bg-purple-500 hover:bg-purple-600 cursor-pointer"
            onClick={handleSubmit}
          >
            {id ? <Check /> : <Plus />}
            {id ? 'Salvar Alterações' : 'Criar categoria'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
