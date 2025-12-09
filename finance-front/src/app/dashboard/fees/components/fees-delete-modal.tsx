import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { deleteFeeById } from '@/services/fees.service';
import { Check } from 'lucide-react';
import { Dispatch, SetStateAction } from 'react';
import { toast } from 'sonner';

interface IFeesDeleteModal {
  id?: number;
  open: boolean;
  fetchData: () => void;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

export const FeesDeleteModal = ({
  id,
  open,
  setOpen,
  fetchData,
}: IFeesDeleteModal) => {
  const handleDelete = async () => {
    if (!id) return;

    try {
      await deleteFeeById(id);
      toast.success('Taxa deletada com sucesso!');
      fetchData();
    } catch (err) {
      toast.error('Erro ao deletar taxa');
    } finally {
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="text-slate-700">
        <DialogHeader>
          <DialogTitle>Excluir Taxa</DialogTitle>
        </DialogHeader>

        <div className="text-center text-slate-500 font-medium py-2">
          <p>Tem certeza que deseja excluir esta taxa?</p>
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
