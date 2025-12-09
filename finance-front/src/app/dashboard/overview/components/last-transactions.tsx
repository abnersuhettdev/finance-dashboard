import { Badge } from '@/components/ui/badge';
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
import { formatDateTime, formatMoney } from '@/lib/formatters';
import { Statement } from '@/types/statements';
import { TriangleAlert } from 'lucide-react';

interface ILastTransactionsTable {
  lastTransactionsData: Statement[];
}

export function LastTransactionsTable({
  lastTransactionsData,
}: ILastTransactionsTable) {
  return (
    <div className="rounded-lg border border-slate-300 overflow-hidden">
      <Table>
        <TableHeader className="bg-slate-200 text-xs">
          <TableRow>
            <TableHead className="text-slate-700">DATA</TableHead>
            <TableHead className="text-slate-700">CONTA BANCÁRIA</TableHead>
            <TableHead className="text-slate-700">VALOR</TableHead>
            <TableHead className="text-slate-700">DESCRIÇÃO</TableHead>
            <TableHead className="text-slate-700">CATEGORIA</TableHead>
            <TableHead className="text-slate-700">CENTRO DE CUSTO</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {lastTransactionsData.map((transaction) => (
            <TableRow
              key={transaction.id}
              className={`text-slate-700 font-medium bg-slate-100 `}
            >
              <TableCell className="py-2 flex items-center gap-2">
                {transaction.isDuplicate && (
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
                {formatDateTime(transaction.date, true)}
              </TableCell>
              <TableCell className="py-2">
                {transaction.bankAccount === 'SIMPLE_ACCOUNT'
                  ? 'Conta simples'
                  : 'Portão3'}
              </TableCell>
              <TableCell
                className={`py-2 ${
                  transaction.value < 0 ? 'text-rose-500' : 'text-green-600'
                }`}
              >
                {formatMoney(transaction.value)}
              </TableCell>
              <TableCell className="py-1">{transaction.description}</TableCell>
              <TableCell className="py-1">
                {transaction.categories.slice(0, 2).map((p, idx) => (
                  <Badge className="bg-slate-200 mr-2 text-slate-700" key={idx}>
                    {p.name}
                  </Badge>
                ))}

                {transaction.categories.length > 2 && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Badge className="ml-2 bg-slate-200 text-slate-700 cursor-pointer">
                          + {transaction.categories.length - 2}
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent className="flex flex-col gap-1">
                        {transaction.categories.slice(2).map((extra, idx) => (
                          <span key={idx}>{extra.name}</span>
                        ))}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </TableCell>

              <TableCell className="py-1">
                {transaction.sections.slice(0, 2).map((p, idx) => (
                  <Badge className="bg-slate-200 mr-2 text-slate-700" key={idx}>
                    {p.name}
                  </Badge>
                ))}

                {transaction.sections.length > 2 && (
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Badge className="ml-2 bg-slate-200 text-slate-700 cursor-pointer">
                          + {transaction.sections.length - 2}
                        </Badge>
                      </TooltipTrigger>
                      <TooltipContent className="flex flex-col gap-1">
                        {transaction.sections.slice(2).map((extra, idx) => (
                          <span key={idx}>{extra.name}</span>
                        ))}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
