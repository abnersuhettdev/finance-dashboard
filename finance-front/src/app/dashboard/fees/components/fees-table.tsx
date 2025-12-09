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
import { formatDate, formatMoney, formatPercent } from '@/lib/formatters';
import { Fee } from '@/types/fees';
import { PencilRuler, Trash } from 'lucide-react';
import { useState } from 'react';
import { FeesDeleteModal } from './fees-delete-modal';
import { FeesModal } from './fees-modal';

interface IFeesTable {
  fetchData: () => void;
  fees: Fee[];
}

export const FeesTable = ({ fees, fetchData }: IFeesTable) => {
  const [openEditModal, setOpenEditModal] = useState<boolean>(false);
  const [openDeleteModal, setOpenDeleteModal] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<number>();

  return (
    <>
      <div className="rounded-lg border border-slate-300 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-200 text-xs">
            <TableRow>
              <TableHead className="text-slate-700">DATA CRIAÇÃO</TableHead>
              <TableHead className="text-slate-700">NOME</TableHead>
              <TableHead className="text-slate-700">TIPO</TableHead>
              <TableHead className="text-slate-700">VALOR</TableHead>
              <TableHead className="text-slate-700">PLATAFORMAS</TableHead>
              <TableHead className="text-slate-700">OFERTA</TableHead>
              <TableHead className="text-slate-700">AÇÕES</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {fees.map((data) => (
              <TableRow
                key={data.id}
                className="text-slate-700 font-medium bg-slate-100"
              >
                <TableCell className="py-2">
                  {formatDate(data.createdAt)}
                </TableCell>
                <TableCell className="py-2">{data.name}</TableCell>
                <TableCell className="py-2">
                  {data.type === 'PERCENTAGE'
                    ? 'Porcentagem da venda'
                    : 'Fixo por venda'}
                </TableCell>

                <TableCell className="py-2">
                  {data.type === 'PERCENTAGE'
                    ? formatPercent(data.value)
                    : formatMoney(data.value)}
                </TableCell>

                <TableCell className="py-2">
                  {data.platforms.slice(0, 5).map((p, idx) => (
                    <Badge
                      className="bg-slate-200 mr-2 text-slate-700"
                      key={idx}
                    >
                      {p.label}
                    </Badge>
                  ))}

                  {data.platforms.length > 5 && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge className="bg-slate-200 text-slate-700 cursor-pointer">
                            + {data.platforms.length - 5}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent className="flex flex-col gap-1">
                          {data.platforms.slice(5).map((extra, idx) => (
                            <span key={idx}>{extra.label}</span>
                          ))}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                </TableCell>

                <TableCell
                  className={`py-2 ${data.offer === '' ? 'opacity-40' : ''}`}
                >
                  {data.offer === '' ? 'Sem oferta' : data.offer}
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

      <FeesDeleteModal
        id={selectedId}
        open={openDeleteModal}
        setOpen={setOpenDeleteModal}
        fetchData={fetchData}
      />

      <FeesModal
        id={selectedId}
        open={openEditModal}
        fetchData={fetchData}
        setOpen={setOpenEditModal}
      />
    </>
  );
};
