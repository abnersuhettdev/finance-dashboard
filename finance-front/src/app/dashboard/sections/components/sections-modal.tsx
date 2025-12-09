/* eslint-disable @typescript-eslint/no-explicit-any */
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
import { getCategories } from '@/services/category.service';
import {
  createSection,
  getSectionById,
  updateSection,
} from '@/services/section.service';
import { Category } from '@/types/category';
import { Check, Plus } from 'lucide-react';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface ISectionsModal {
  id?: number;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  fetchData: () => void;
}

export const SectionsModal = ({
  id,
  open,
  setOpen,
  fetchData,
}: ISectionsModal) => {
  const [name, setName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [categoriesOptions, setCategoriesOptions] =
    useState<{ label: string; value: string }[]>();

  const handleSubmit = () => {
    if (!name.trim()) {
      toast.error('O nome não pode estar vazio!');
      setIsLoading(false);
      return;
    }

    if (selectedCategories.length === 0) {
      toast.error('Categorias não pode estar vazia!');
      setIsLoading(false);
      return;
    }

    const section = {
      name,
      categories: selectedCategories.map((c) => Number(c)),
    };

    if (id) {
      update(id, section);
    } else {
      create(section);
    }

    setOpen(false);
    handleClear();
  };

  const create = async (section: { name: string; categories: number[] }) => {
    try {
      await createSection(section);
      fetchData();
      toast.success('Centro de custo criado com sucesso!');
    } catch (err: any) {
      if (err?.message && typeof err.message === 'string') {
        toast.error(err.message);
      } else {
        toast.error('Erro ao criar centro de custo');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const update = async (
    id: number,
    section: {
      name: string;
      categories: number[];
    }
  ) => {
    try {
      await updateSection(id, section);
      fetchData();
      toast.success('Centro de custo atualizado com sucesso!');
    } catch (err: any) {
      if (err?.message && typeof err.message === 'string') {
        toast.error(err.message);
      } else {
        toast.error('Erro ao atualizar centro de custo');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setName('');
    setSelectedCategories([]);
    setOpen(false);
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
      setCategoriesOptions(categoriesMapped);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao buscar categorias');
    } finally {
      setIsLoading(false);
    }
  };

  const getSection = async (id: number) => {
    setIsLoading(true);
    try {
      const data = await getSectionById(id);
      const section = data.section;
      const dataCategories = data.section.categories.map((c: any) =>
        c.id.toString()
      );

      setName(section.name);
      setSelectedCategories(dataCategories);
    } catch (err) {
      toast.error('Erro ao buscar centro de custo');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      if (id) {
        getSection(id);
      }

      getCategoriesOptions();
    }
  }, [id, open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {id ? 'Editar Centro de Custo' : 'Criar Centro de Custo'}
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label className="text-slate-500">Nome</Label>
            <Input
              className="bg-slate-50 border-slate-300 shadow-none text-slate-500"
              placeholder="Digite o nome do setor..."
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1 text-slate-500">
              <Label>Categorias </Label>
            </div>
            <MultiSelect
              className="border-slate-300 shadow-none text-slate-500"
              options={categoriesOptions}
              value={selectedCategories}
              onChange={setSelectedCategories}
              placeholder="Selecione as categorias..."
            />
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
            className="bg-purple-500 hover:bg-purple-600 cursor-pointer"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {id ? <Check /> : <Plus />}
            {id ? 'Salvar Alterações' : 'Criar centro de custo'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
