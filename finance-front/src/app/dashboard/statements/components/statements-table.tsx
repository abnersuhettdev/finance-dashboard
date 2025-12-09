import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { formatDate, formatMoney } from '@/lib/formatters';
import { deleteStatementById } from '@/services/statements.service';
import { Statement } from '@/types/statements';
import { PencilRuler, Trash, TriangleAlert } from 'lucide-react';
import { Dispatch, SetStateAction, useState } from 'react';
import { toast } from 'sonner';
import { StatementsDeleteModal } from './statements-delete-modal';
import { StatementsModal } from './statements-modal';

interface IStatementsTable {
  statementsData: Statement[];
  fetchData: () => void;
  deletingMode: boolean;
  setDeleteIdList: Dispatch<SetStateAction<number[]>>;
  deleteIdList: number[];
}

export const StatementsTable = ({
  statementsData,
  fetchData,
  deletingMode,
  setDeleteIdList,
  deleteIdList,
}: IStatementsTable) => {
  const [openEditModal, setOpenEditModal] = useState<boolean>(false);
  const [openDeleteModal, setOpenDeleteModal] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<number | undefined>(undefined);

  const selectAllToDelete = (checked: boolean) => {
    if (checked) {
      const statementsIds = statementsData.map((s) => s.id);
      setDeleteIdList([...statementsIds]);
    } else {
      setDeleteIdList([]);
    }
  };

  const selectStatementToDelete = (checked: boolean, id: number) => {
    if (checked) {
      setDeleteIdList((prev) => [...prev, id]);
    } else {
      setDeleteIdList((prev) => prev.filter((s) => s !== id));
    }
  };

  const handleDelete = async () => {
    if (!selectedId) return;

    try {
      await deleteStatementById(selectedId);
      toast.success('Extrato deletado com sucesso!');
      fetchData();
    } catch (err) {
      toast.error('Erro ao deletar extrato');
    } finally {
      setOpenDeleteModal(false);
    }
  };

  return (
    <>
      <div className="rounded-lg border border-slate-300 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-200 text-xs">
            <TableRow>
              {deletingMode && (
                <TableHead className="min-w-12">
                  <Checkbox
                    onCheckedChange={(checked) =>
                      selectAllToDelete(Boolean(checked))
                    }
                  />
                </TableHead>
              )}
              <TableHead className="text-slate-700">DATA</TableHead>
              <TableHead className="text-slate-700">CONTA BANCÁRIA</TableHead>
              <TableHead className="text-slate-700">VALOR</TableHead>
              <TableHead className="text-slate-700">DESCRIÇÃO</TableHead>
              <TableHead className="text-slate-700">CATEGORIA</TableHead>
              <TableHead className="text-slate-700">CENTRO DE CUSTO</TableHead>
              <TableHead className="text-slate-700">AÇÕES</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {statementsData.map((data) => (
              <TableRow
                key={data.id}
                className={`text-slate-700 font-medium bg-slate-100 ${
                  deletingMode ? 'cursor-pointer' : 'cursor-default'
                }`}
                onClick={() => {
                  if (!deletingMode) return;
                  const checked = deleteIdList.some((id) => id === data.id);
                  selectStatementToDelete(!checked, data.id);
                }}
              >
                {deletingMode && (
                  <TableCell className="min-w-12">
                    <Checkbox
                      checked={deleteIdList.some((id) => id === data.id)}
                      onCheckedChange={(checked) =>
                        selectStatementToDelete(Boolean(checked), data.id)
                      }
                      onClick={(e) => e.stopPropagation()}
                    />
                  </TableCell>
                )}
                <TableCell className="py-2 flex items-center gap-2">
                  {data.isDuplicate && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <TriangleAlert className="text-yellow-600 size-4" />
                        </TooltipTrigger>
                        <TooltipContent className="flex flex-col gap-1">
                          Extrato possivelmente duplicado.
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                  {formatDate(data.date)}
                </TableCell>
                <TableCell className="py-2">
                  {data.bankAccount === 'SIMPLE_ACCOUNT'
                    ? 'Conta simples'
                    : 'Portão3'}
                </TableCell>
                <TableCell
                  className={`py-2 ${
                    data.value < 0 ? 'text-rose-500' : 'text-green-600'
                  }`}
                >
                  {formatMoney(data.value)}
                </TableCell>
                <TableCell className="py-2">{data.description}</TableCell>
                <TableCell className="py-2">
                  {data.categories.slice(0, 2).map((p, idx) => (
                    <Badge
                      className="bg-slate-200 mr-2 text-slate-700"
                      key={idx}
                    >
                      {p.name}
                    </Badge>
                  ))}

                  {data.categories.length > 2 && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge className="bg-slate-200 text-slate-700 cursor-pointer">
                            + {data.categories.length - 2}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent className="flex flex-col gap-1">
                          {data.categories.slice(2).map((extra, idx) => (
                            <span key={idx}>{extra.name}</span>
                          ))}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </TableCell>

                <TableCell className="py-2">
                  {data.sections.slice(0, 2).map((p, idx) => (
                    <Badge
                      className="bg-slate-200 mr-2 text-slate-700"
                      key={idx}
                    >
                      {p.name}
                    </Badge>
                  ))}

                  {data.sections.length > 2 && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge className="bg-slate-200 text-slate-700 cursor-pointer">
                            + {data.sections.length - 2}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent className="flex flex-col gap-1">
                          {data.sections.slice(2).map((extra, idx) => (
                            <span key={idx}>{extra.name}</span>
                          ))}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </TableCell>

                <TableCell className="py-2 flex items-center gap-2 ">
                  <Button
                    onClick={() => {
                      setSelectedId(data.id);
                      setOpenEditModal(true);
                    }}
                    className={`${
                      deletingMode
                        ? 'opacity-50 pointer-events-none'
                        : 'pointer-events-auto'
                    } text-slate-700 w-8 h-8 bg-slate-200 hover:bg-slate-300 cursor-pointer`}
                  >
                    <PencilRuler />
                  </Button>
                  <Button
                    className={`${
                      deletingMode
                        ? 'opacity-50 pointer-events-none'
                        : 'pointer-events-auto'
                    } text-rose-500 w-8 h-8 bg-rose-100 hover:bg-rose-200 cursor-pointer`}
                    onClick={() => {
                      setSelectedId(data.id);
                      setOpenDeleteModal(true);
                    }}
                  >
                    <Trash />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <StatementsModal
        open={openEditModal}
        setOpen={setOpenEditModal}
        id={selectedId}
        fetchData={fetchData}
      />

      <StatementsDeleteModal
        open={openDeleteModal}
        setOpen={setOpenDeleteModal}
        handleDelete={handleDelete}
        title="Excluir Extrato"
        content="Tem certeza que deseja excluir este extrato?"
      />
    </>
  );
};
