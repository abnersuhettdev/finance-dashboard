import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { Category } from '@/types/category';
import { PencilRuler, Trash } from 'lucide-react';
import { useState } from 'react';
import { CategoriesDeleteModal } from './categories-delete-modal';
import { CategoriesModal } from './categories-modal';

interface ICategoriesTable {
  categories: Category[];
  fetchData: () => void;
}

export const CategoriesTable = ({
  categories,
  fetchData,
}: ICategoriesTable) => {
  const [openEditModal, setOpenEditModal] = useState<boolean>(false);
  const [openDeleteModal, setOpenDeleteModal] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<number>();

  const typeDeclaration = (
    type: 'ALL' | 'GREATER_THAN' | 'LESS_THAN' | 'EQUAL'
  ) => {
    switch (type) {
      case 'ALL':
        return 'Todos';
      case 'GREATER_THAN':
        return 'Maior que';
      case 'LESS_THAN':
        return 'Menor que';
      case 'EQUAL':
        return 'Igual a';
    }
  };

  return (
    <>
      <div className="rounded-lg border border-slate-300 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-200 text-xs">
            <TableRow>
              <TableHead className="text-slate-700">DATA</TableHead>
              <TableHead className="text-slate-700">NOME</TableHead>
              <TableHead className="text-slate-700">
                PADRÕES DE DESCRIÇÃO
              </TableHead>
              <TableHead className="text-slate-700">VALOR</TableHead>
              <TableHead className="text-slate-700">CATEGORIA NEUTRA</TableHead>
              <TableHead className="text-slate-700">AÇÕES</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((data) => (
              <TableRow
                key={data.id}
                className="text-slate-700 font-medium bg-slate-100"
              >
                <TableCell className="py-2">
                  {formatDate(data.createdAt)}
                </TableCell>
                <TableCell className="py-2">{data.name}</TableCell>
                <TableCell className="py-2">
                  {data.patterns.slice(0, 3).map((p, idx) => (
                    <Badge
                      className="bg-slate-200 mr-2 text-slate-700"
                      key={idx}
                    >
                      {p.pattern}
                    </Badge>
                  ))}

                  {data.patterns.length > 3 && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge className="bg-slate-200 text-slate-700 cursor-pointer">
                            + {data.patterns.length - 3}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent className="flex flex-col gap-1">
                          {data.patterns.slice(3).map((extra, idx) => (
                            <span key={idx}>{extra.pattern}</span>
                          ))}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </TableCell>
                <TableCell className="py-2">
                  {typeDeclaration(data.type)}{' '}
                  {data.type !== 'ALL' ? formatMoney(data.value || 0) : ''}
                </TableCell>

                <TableCell className="py-2">
                  <Badge
                    className={`${
                      data.isNeutral ? 'bg-green-500' : 'bg-rose-500'
                    } mr-2 text-white`}
                  >
                    {data.isNeutral ? 'Sim' : 'Não'}
                  </Badge>
                </TableCell>

                <TableCell className="py-2 flex items-center gap-2 ">
                  <Button
                    onClick={() => {
                      setSelectedId(data.id);
                      setOpenEditModal(true);
                    }}
                    className="text-slate-700 w-8 h-8 bg-slate-200 hover:bg-slate-300 cursor-pointer"
                  >
                    <PencilRuler />
                  </Button>
                  <Button
                    className="text-rose-500 w-8 h-8 bg-rose-100 hover:bg-rose-200 cursor-pointer"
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

      <CategoriesDeleteModal
        id={selectedId}
        open={openDeleteModal}
        setOpen={setOpenDeleteModal}
        fetchData={fetchData}
      />

      <CategoriesModal
        id={selectedId}
        open={openEditModal}
        fetchData={fetchData}
        setOpen={setOpenEditModal}
      />
    </>
  );
};
