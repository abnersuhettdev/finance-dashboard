import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Check } from 'lucide-react';
import { Dispatch, SetStateAction } from 'react';

interface IStatementsDeleteModal {
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  handleDelete: () => void;
  title: string;
  content: string;
}

export const StatementsDeleteModal = ({
  open,
  setOpen,
  handleDelete,
  title,
  content,
}: IStatementsDeleteModal) => {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="text-slate-700">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="text-center text-slate-500 font-medium py-2">
          <p>{content}</p>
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
