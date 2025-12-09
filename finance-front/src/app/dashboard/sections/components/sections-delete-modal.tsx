import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { deleteSectionById } from '@/services/section.service';
import { Check } from 'lucide-react';
import { Dispatch, SetStateAction } from 'react';
import { toast } from 'sonner';

interface ICategoriesDeleteModal {
  id?: number;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  fetchData: () => void;
}

export const SectionsDeleteModal = ({
  id,
  open,
  setOpen,
  fetchData,
}: ICategoriesDeleteModal) => {
  const handleDelete = async () => {
    if (!id) return;

    try {
      await deleteSectionById(id);
      toast.success('Centro de custo deletado com sucesso!');
      fetchData();
    } catch (err) {
      toast.error('Erro ao deletar centro de custo');
    } finally {
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="text-slate-700">
        <DialogHeader>
          <DialogTitle>Excluir Centro de custo</DialogTitle>
        </DialogHeader>

        <div className="text-center text-slate-500 font-medium py-2">
          <p>Tem certeza que deseja excluir este centro de custo?</p>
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
