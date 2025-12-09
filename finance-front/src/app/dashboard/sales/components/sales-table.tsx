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
import { formatDateTime, formatMoney } from '@/lib/formatters';
import { Sale } from '@/types/sale';
import { TextSearch } from 'lucide-react';
import { useState } from 'react';
import { SalesDetailModal } from './sales-detail-modal';

interface ISalesTable {
  sales: Sale[];
}

export const SalesTable = ({ sales }: ISalesTable) => {
  const [open, setOpen] = useState<boolean>(false);
  const [id, setId] = useState<number | undefined>();

  return (
    <>
      <div className="rounded-lg border border-slate-300 overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-200 text-xs">
            <TableRow>
              <TableHead className="text-slate-700">DATA</TableHead>
              <TableHead className="text-slate-700">ID DA TRANSAÇÃO</TableHead>
              <TableHead className="text-slate-700">PLATAFORMA</TableHead>
              <TableHead className="text-slate-700">VALOR DA VENDA</TableHead>
              <TableHead className="text-slate-700">TAXAS</TableHead>
              <TableHead className="text-slate-700">COM. PRODUTOR</TableHead>
              <TableHead className="text-slate-700">COM. CO PRODUTOR</TableHead>
              <TableHead className="text-slate-700">COM. AFILIADO</TableHead>
              <TableHead className="text-slate-700">VALOR LÍQUIDO</TableHead>
              <TableHead className="text-slate-700">STATUS</TableHead>
              <TableHead className="text-slate-700">AÇÕES</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sales.map((data) => (
              <TableRow
                key={data.id}
                className="text-slate-700 font-medium bg-slate-100"
              >
                <TableCell className="py-2">
                  {data.platform.key === 'cartpandaAffiliate'
                    ? formatDateTime(data.createdAt, true)
                    : formatDateTime(data.createdAt)}
                </TableCell>
                <TableCell className="py-2">{data.transactionId}</TableCell>
                <TableCell className="py-2">{data.platform.label}</TableCell>
                <TableCell className="py-2">
                  <span
                    className={`${
                      data.status === 'CHARGEBACK' ||
                      data.status === 'REIMBURSED'
                        ? 'line-through opacity-50'
                        : ''
                    }`}
                  >
                    {formatMoney(data.saleValue)}
                  </span>
                  {(data.status === 'CHARGEBACK' ||
                    data.status === 'REIMBURSED') && (
                    <span className="ml-3 text-rose-600">
                      {'- '}
                      {formatMoney(data.returnedValue)}
                    </span>
                  )}
                </TableCell>
                <TableCell
                  className={`py-2 ${
                    data.status === 'CHARGEBACK' || data.status === 'REIMBURSED'
                      ? 'line-through opacity-50'
                      : ''
                  }`}
                >
                  {formatMoney(data.feesValue)}
                </TableCell>
                <TableCell
                  className={`py-2 ${
                    data.status === 'CHARGEBACK' || data.status === 'REIMBURSED'
                      ? 'line-through opacity-50'
                      : ''
                  }`}
                >
                  {formatMoney(data.producerComission)}
                </TableCell>

                <TableCell
                  className={`py-2 ${
                    data.status === 'CHARGEBACK' || data.status === 'REIMBURSED'
                      ? 'line-through opacity-50'
                      : ''
                  }`}
                >
                  {formatMoney(data.coProducerComission)}
                </TableCell>

                <TableCell
                  className={`py-2 ${
                    data.status === 'CHARGEBACK' || data.status === 'REIMBURSED'
                      ? 'line-through opacity-50'
                      : ''
                  }`}
                >
                  {formatMoney(data.affiliatedComission)}
                </TableCell>

                <TableCell
                  className={`py-2 ${
                    data.status === 'CHARGEBACK' || data.status === 'REIMBURSED'
                      ? 'line-through opacity-50'
                      : ''
                  }`}
                >
                  {formatMoney(data.netValue)}
                </TableCell>

                <TableCell className={`py-2`}>
                  <Badge
                    className={`${
                      data.status === 'PAID'
                        ? 'bg-green-600'
                        : data.status === 'REIMBURSED'
                        ? 'bg-amber-500'
                        : 'bg-rose-600'
                    }`}
                  >
                    {data.status === 'PAID'
                      ? 'Pago'
                      : data.status === 'REIMBURSED'
                      ? 'Reembolsado'
                      : 'Chargeback'}
                  </Badge>
                </TableCell>

                <TableCell className={`py-2`}>
                  <Button
                    onClick={() => {
                      setOpen(true);
                      setId(data.id);
                    }}
                    className="text-slate-700 w-8 h-8 bg-slate-200 hover:bg-slate-300 cursor-pointer"
                  >
                    <TextSearch />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <SalesDetailModal open={open} setOpen={setOpen} id={id} />
    </>
  );
};
