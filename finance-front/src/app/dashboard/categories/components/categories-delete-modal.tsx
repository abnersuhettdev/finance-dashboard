import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { deleteCategoryById } from '@/services/category.service';
import { Check } from 'lucide-react';
import { Dispatch, SetStateAction } from 'react';
import { toast } from 'sonner';

interface ICategoriesDeleteModal {
  id?: number;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  fetchData: () => void;
}

export const CategoriesDeleteModal = ({
  id,
  open,
  setOpen,
  fetchData,
}: ICategoriesDeleteModal) => {
  const handleDelete = async () => {
    if (!id) return;

    try {
      await deleteCategoryById(id);
      toast.success('Categoria deletada com sucesso!');
      fetchData();
    } catch (err) {
      toast.error('Erro ao deletar categoria');
    } finally {
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="text-slate-700">
        <DialogHeader>
          <DialogTitle>Excluir Categoria</DialogTitle>
        </DialogHeader>

        <div className="text-center text-slate-500 font-medium py-2">
          <p>Tem certeza que deseja excluir esta categoria?</p>
          <span className="text-sm">Essa ação é irreversível.</span>
        </div>

        <DialogFooter>
          <Button
            className="bg-slate-200 hover:bg-slate-300 text-slate-700 cursor-pointer"
            onClick={() => setOpen(false)}
          >
            Cancelar
          </Button>
          <Button
            className="bg-rose-500 hover:bg-rose-600 cursor-pointer"
            onClick={handleDelete}
          >
            <Check />
            Excluir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
