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
import { formatDate } from '@/lib/formatters';
import { Section } from '@/types/section';
import { PencilRuler, Trash } from 'lucide-react';
import { useState } from 'react';
import { SectionsDeleteModal } from './sections-delete-modal';
import { SectionsModal } from './sections-modal';

interface ISectionsTable {
  sections: Section[];
  fetchData: () => void;
}

export const SectionsTable = ({ fetchData, sections }: ISectionsTable) => {
  const [openEditModal, setOpenEditModal] = useState<boolean>(false);
  const [openDeleteModal, setOpenDeleteModal] = useState<boolean>(false);
  const [selectedId, setSelectedId] = useState<number>();

  return (
    <>
      <div className="rounded-lg border border-slate-300 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-200 text-xs">
            <TableRow>
              <TableHead className="text-slate-700">DATA</TableHead>
              <TableHead className="text-slate-700">NOME</TableHead>
              <TableHead className="text-slate-700">CATEGORIAS</TableHead>
              <TableHead className="text-slate-700">AÇÕES</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sections.map((data) => (
              <TableRow
                key={data.id}
                className="text-slate-700 font-medium bg-slate-100"
              >
                <TableCell className="py-2">
                  {formatDate(data.createdAt)}
                </TableCell>
                <TableCell className="py-2">{data.name}</TableCell>
                <TableCell className="py-2">
                  {data.categories.slice(0, 5).map((p, idx) => (
                    <Badge
                      className="bg-slate-200 mr-2 text-slate-700"
                      key={idx}
                    >
                      {p.name}
                    </Badge>
                  ))}

                  {data.categories.length > 5 && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Badge className="bg-slate-200 text-slate-700 cursor-pointer">
                            + {data.categories.length - 5}
                          </Badge>
                        </TooltipTrigger>
                        <TooltipContent className="flex flex-col gap-1">
                          {data.categories.slice(5).map((extra, idx) => (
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

      <SectionsDeleteModal
        id={selectedId}
        open={openDeleteModal}
        setOpen={setOpenDeleteModal}
        fetchData={fetchData}
      />

      <SectionsModal
        id={selectedId}
        open={openEditModal}
        setOpen={setOpenEditModal}
        fetchData={fetchData}
      />
    </>
  );
};
