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
  formatMoney,
  formatMonthYearString,
  formatPercent,
} from '@/lib/formatters';
import { DRE } from '@/types/dre';
import { TextSearch } from 'lucide-react';

export const DresTable = ({
  onOpenDetails,
  data,
}: {
  onOpenDetails: (id: number, monthRef: string) => void;
  data: DRE[];
}) => {
  return (
    <>
      <div className="rounded-lg border border-slate-300">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-200 text-xs">
              <TableRow>
                <TableHead className="text-slate-700">MÊS REF</TableHead>
                <TableHead className="text-slate-700">ROAS GERENCIAL</TableHead>
                <TableHead className="text-slate-700 min-w-52">
                  RECEITA TOTAL GER.
                </TableHead>
                <TableHead className="text-slate-700 min-w-52">
                  (-) DEDUÇÕES
                </TableHead>
                <TableHead className="text-slate-700 min-w-52">
                  RECEITA LÍQUIDA
                </TableHead>
                <TableHead className="text-slate-700 min-w-52">
                  (-) CUSTOS
                </TableHead>
                <TableHead className="text-slate-700 min-w-58">
                  LUCRO BRUTO
                </TableHead>
                <TableHead className="text-slate-700 min-w-52">
                  (-) DESPESAS
                </TableHead>
                <TableHead className="text-slate-700 min-w-58">EBIT</TableHead>
                <TableHead className="text-slate-700 min-w-52">
                  (+-) RECEITA FINANCEIRA
                </TableHead>
                <TableHead className="text-slate-700 min-w-58">
                  LUCRO LÍQUIDO
                </TableHead>
                <TableHead className="text-slate-700 min-w-52">
                  (-) DIST. DE LUCRO
                </TableHead>
                <TableHead className="text-slate-700 min-w-58">
                  LUCRO LÍQUIDO + DISTR.
                </TableHead>
                <TableHead className="text-slate-700">AÇÕES</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((dre) => {
                return (
                  <TableRow
                    key={dre.id}
                    className="text-slate-700 font-medium bg-slate-100"
                  >
                    <TableCell className="py-2">
                      {formatMonthYearString(dre.year!, dre.month!)}
                    </TableCell>
                    <TableCell className="py-2">{dre.managementRoas}</TableCell>
                    <TableCell className="py-2">
                      {formatMoney(dre.totalMonthlyRevenue!)}
                    </TableCell>
                    <TableCell className="py-2">
                      {formatMoney(dre.deductions || 0)}
                    </TableCell>
                    <TableCell className="py-2">
                      {formatMoney(dre.netProfit!)}
                    </TableCell>
                    <TableCell className="py-2">
                      {formatMoney(dre.totalCosts || 0)}
                    </TableCell>
                    <TableCell className="py-2">
                      {formatMoney(dre.grossProfit!)}
                      <span className="text-slate-400 ml-1">
                        ― {formatPercent(dre.grossProfitMargin!)} mg.
                      </span>
                    </TableCell>
                    <TableCell className="py-2">
                      {formatMoney(dre?.categoryExpenses || 0)}
                    </TableCell>
                    <TableCell className="py-2">
                      {formatMoney(dre.ebit!)}
                      <span className="text-slate-400 ml-1">
                        ― {formatPercent(dre.ebitMargin!)} mg.
                      </span>
                    </TableCell>
                    <TableCell className="py-2">
                      {formatMoney(dre.financialRevenue!)}
                    </TableCell>
                    <TableCell className="py-2">
                      {formatMoney(dre.netProfit!)}
                      <span className="text-slate-400 ml-1">
                        ― {formatPercent(dre.netProfitMargin!)} mg.
                      </span>
                    </TableCell>
                    <TableCell className="py-2">
                      {formatMoney(dre.profitSharing!)}
                    </TableCell>
                    <TableCell className="py-2">
                      {formatMoney(dre.netProfitAfterSharing!)}
                      <span className="text-slate-400 ml-1">
                        ― {formatPercent(dre.netProfitAfterSharingMargin!)}
                        mg.
                      </span>
                    </TableCell>
                    <TableCell className="py-2">
                      <Button
                        onClick={() =>
                          onOpenDetails(
                            dre.id,
                            formatMonthYearString(dre.year!, dre.month!)
                          )
                        }
                        className="text-slate-700 w-8 h-8 bg-slate-200 hover:bg-slate-300 cursor-pointer"
                      >
                        <TextSearch />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </>
  );
};
