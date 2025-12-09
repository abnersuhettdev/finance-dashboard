/* eslint-disable @typescript-eslint/no-explicit-any */
import { EditableField } from '@/components/editable-field';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { formatPercent } from '@/lib/formatters';
import { getDreById, updateDre } from '@/services/dre.service';
import { DRE } from '@/types/dre';
import { Check, Loader } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { EditableGroup, EditableItem } from './editable-group';

export const DetailsPage = ({
  id,
  monthRef,
  onBack,
}: {
  id: number;
  monthRef: string;
  onBack: () => void;
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [dre, setDre] = useState<Partial<DRE> | undefined>();

  const handleSaveField = (
    field: keyof DRE,
    value: number | string,
    itemId?: number
  ) => {
    setDre((prev) => {
      if (!prev) return prev;

      const currentField = prev[field] as any;

      if (itemId && Array.isArray(currentField)) {
        const updatedArray = currentField.map((item: any) =>
          item.id === itemId ? { ...item, value: value } : item
        );

        return {
          ...prev,
          [field]: updatedArray,
        };
      }

      return {
        ...prev,
        [field]: value,
      };
    });
  };

  const handleSaveChanges = async () => {
    if (!dre?.id) {
      toast.error('DRE inválida');
      return;
    }

    try {
      setLoading(true);

      const response = await updateDre(dre.id, dre);
      setDre(response.dre);
      toast.success('DRE salva com sucesso!');
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || 'Erro ao salvar DRE');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getDreById(id);

        setDre(data.dre);
      } catch (err) {
        console.error(err);
        toast.error('Erro ao buscar DRE');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  return (
    <div className="relative text-slate-700">
      {loading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70">
          <Loader className="w-16 h-16 animate-spin text-purple-500" />
        </div>
      )}
      <h2 className="text-xl font-bold">
        Detalhes da DRE ― <span className="font-normal">{monthRef}</span>
      </h2>
      <div className="flex flex-col gap-4 text-xs mt-4 uppercase font-semibold">
        <EditableItem
          border
          label="ROAS GERENCIAL"
          value={dre?.managementRoas || 0}
          onSave={(v) => handleSaveField('managementRoas', v)}
          isMoneyField={false}
        />
        <EditableGroup
          items={[
            {
              label: 'RECEITA TOTAL MENSAL',
              value: dre?.totalMonthlyRevenue || 0,
              fieldColor: 'bg-slate-200',
              onSave: (v) => handleSaveField('totalMonthlyRevenue', v),
            },
            {
              label: 'RECEITA DE SERVIÇOS',
              value: dre?.servicesRevenue || 0,
              onSave: (v) => handleSaveField('servicesRevenue', v),
              bold: false,
            },
            {
              label: 'Receita de Produtos',
              value: dre?.productsRevenue || 0,
              onSave: (v) => handleSaveField('productsRevenue', v),
              bold: false,
            },
            {
              label: 'Receita de Assinaturas',
              value: dre?.membershipsRevenue || 0,
              onSave: (v) => handleSaveField('membershipsRevenue', v),
              bold: false,
            },
          ]}
        />
        <hr className="h-0.5 w-full bg-slate-200" />
        <Accordion type="single" collapsible defaultValue="deducoes">
          <AccordionItem value="deducoes">
            <AccordionTrigger className="text-base font-semibold cursor-pointer px-2 py-0 flex justify-between">
              <span className="flex-1">(-) Deduções</span>
              <EditableField
                isNegative
                value={dre?.deductions ?? 0}
                fieldColor="bg-slate-50"
                className="flex-1"
                editable={false}
              />
            </AccordionTrigger>
            <Accordion type="multiple">
              <AccordionContent className="mt-4 text-xs flex flex-col gap-4 py-0">
                {[
                  {
                    title: 'Reembolsos',
                    items: [
                      {
                        label: 'Reembolsos',
                        value: dre?.totalReimbursements || 0,
                        isNegative: true,
                        fieldColor: 'bg-slate-200',
                        onSave: (v: number) =>
                          handleSaveField('totalReimbursements', v),
                      },
                      ...(dre?.reimbursementsByPlatform || []).map((p) => ({
                        label: p.platformLabel,
                        value: p.value || 0,
                        isNegative: true,
                        onSave: (v: number) =>
                          handleSaveField('reimbursementsByPlatform', v, p.id),
                      })),
                    ],
                  },
                  {
                    title: 'Chargebacks',
                    items: [
                      {
                        label: 'Chargebacks',
                        value: dre?.totalChargebacks || 0,
                        isNegative: true,
                        fieldColor: 'bg-slate-200',
                        onSave: (v: number) =>
                          handleSaveField('totalChargebacks', v),
                      },
                      ...(dre?.chargebacksByPlatform || []).map((p) => ({
                        label: p.platformLabel,
                        value: p.value || 0,
                        isNegative: true,
                        onSave: (v: number) =>
                          handleSaveField('chargebacksByPlatform', v, p.id),
                      })),
                    ],
                  },
                  {
                    title: 'Afiliados / Co-produtor',
                    items: [
                      {
                        label: 'Afiliados',
                        value: dre?.totalCommissions || 0,
                        isNegative: true,
                        fieldColor: 'bg-slate-200',
                        onSave: (v: number) =>
                          handleSaveField('totalCommissions', v),
                      },
                      {
                        label: 'Co-produtor',
                        value: dre?.coProducerCommissions ?? 0,
                        isNegative: true,
                        onSave: (v: number) =>
                          handleSaveField('coProducerCommissions', v),
                      },
                      {
                        label: 'Afiliado',
                        value: dre?.affiliatedCommissions ?? 0,
                        isNegative: true,
                        onSave: (v: number) =>
                          handleSaveField('affiliatedCommissions', v),
                      },
                    ],
                  },
                  {
                    title: 'Taxa de gateway',
                    items: [
                      {
                        label: 'Taxa de gateway',
                        value: dre?.totalGatewayFee ?? 0,
                        isNegative: true,
                        fieldColor: 'bg-slate-200',
                        onSave: (v: number) =>
                          handleSaveField('totalGatewayFee', v),
                      },
                      ...(dre?.gatewayFeesByPlatform || []).map((p) => ({
                        label: p.platformLabel,
                        value: p.value || 0,
                        isNegative: true,
                        onSave: (v: number) =>
                          handleSaveField('gatewayFeesByPlatform', v, p.id),
                      })),
                    ],
                  },
                  {
                    title: 'Comissões / CMV',
                    items: [
                      {
                        label: 'Comissões',
                        value: dre?.comissions || 0,
                        isNegative: true,
                        fieldColor: 'bg-slate-200',
                        onSave: (v: number) => handleSaveField('comissions', v),
                      },
                      {
                        label: 'CMV',
                        value: dre?.cmv || 0,
                        isNegative: true,
                        fieldColor: 'bg-slate-200',
                        onSave: (v: number) => handleSaveField('cmv', v),
                      },
                    ],
                  },
                ].map((group) => (
                  <AccordionItem key={group.title} value={group.title}>
                    <AccordionTrigger className="text-sm font-medium cursor-pointer px-2 py-1 flex justify-between">
                      <span>{group.title}</span>
                    </AccordionTrigger>
                    <AccordionContent className="mt-2 flex flex-col gap-2 text-xs">
                      <EditableGroup items={group.items} />
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </AccordionContent>
            </Accordion>
          </AccordionItem>
        </Accordion>
        <hr className="h-0.5 w-full bg-slate-200" />
        <div className="text-base font-semibold cursor-pointer px-2 py-0 flex items-center justify-between normal-case">
          <span className="flex-1">Receita Líquida</span>
          <EditableField
            value={dre?.netRevenue || 0}
            fieldColor="bg-slate-50"
            className="flex-1"
            onSave={(v) => handleSaveField('netProfit', v)}
            editable={false}
          />
        </div>
        <hr className="h-0.5 w-full bg-slate-200" />
        <Accordion type="single" collapsible defaultValue="costs">
          <AccordionItem value="costs">
            <AccordionTrigger className="text-base font-semibold cursor-pointer px-2 py-0 flex justify-between">
              <span className="flex-1">(-) Custos</span>
              <EditableField
                value={dre?.totalCosts || 0}
                fieldColor="bg-slate-50"
                className="flex-1"
                isMoneyField={true}
                isNegative
                onSave={(v) => handleSaveField('totalCosts', v)}
                editable={false}
              />
            </AccordionTrigger>
            <AccordionContent className="mt-4 text-xs flex flex-col gap-4 py-0">
              <EditableGroup
                items={[
                  ...(dre?.costsByCategory || []).map((c) => ({
                    label: c.name,
                    value: c.value || 0,
                    isNegative: true,
                    onSave: (v: number) =>
                      handleSaveField('costsByCategory', v, c.id),
                  })),
                ]}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <hr className="h-0.5 w-full bg-slate-200" />
        <div className="text-base cursor-pointer px-2 py-0 flex items-center justify-between normal-case">
          <span className="flex-1 text-slate-400 font-normal">
            <span className="text-slate-700 font-semibold">Lucro Bruto</span> ―
            margem de {formatPercent(dre?.grossProfitMargin || 0)}
          </span>
          <EditableField
            value={dre?.grossProfit || 0}
            fieldColor="bg-slate-50"
            className="flex-1"
            onSave={(v) => handleSaveField('grossProfit', v)}
          />
        </div>
        <hr className="h-0.5 w-full bg-slate-200" />
        <Accordion type="single" collapsible defaultValue="despesas">
          <AccordionItem value="despesas">
            <AccordionTrigger className="text-base font-semibold cursor-pointer px-2 py-0 flex justify-between">
              <span className="flex-1">(-) Despesas</span>
              <EditableField
                value={dre?.categoryExpenses ?? 0}
                isNegative
                fieldColor="bg-slate-50"
                className="flex-1"
                onSave={(v) => handleSaveField('categoryExpenses', v)}
              />
            </AccordionTrigger>
            <AccordionContent className="mt-4 text-xs flex flex-col gap-4 py-0">
              <EditableGroup
                items={[
                  ...(dre?.expensesByCategory || []).map((c) => ({
                    label: c.name,
                    value: c.value || 0,
                    isNegative: true,
                    onSave: (v: number) =>
                      handleSaveField('expensesByCategory', v, c.id),
                  })),
                ]}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <hr className="h-0.5 w-full bg-slate-200" />
        <div className="text-base cursor-pointer px-2 py-0 flex items-center justify-between normal-case">
          <span className="flex-1 text-slate-400 font-normal">
            <span className="text-slate-700 font-semibold">EBIT</span> ― margem
            de {formatPercent(dre?.ebitMargin || 0)}
          </span>
          <EditableField
            value={dre?.ebit || 0}
            fieldColor="bg-slate-50"
            className="flex-1"
            onSave={(v) => handleSaveField('ebit', v)}
          />
        </div>
        <hr className="h-0.5 w-full bg-slate-200" />
        <Accordion type="single" collapsible defaultValue="netAndExpenses">
          <AccordionItem value="netAndExpenses">
            <AccordionTrigger className="text-base font-semibold cursor-pointer px-2 py-0 flex justify-between">
              <span className="flex-1">(+-) Receita/Despesa Financeira</span>
              <EditableField
                value={dre?.revenueAndFinancialExpense || 0}
                isNegative={
                  dre?.revenueAndFinancialExpense
                    ? dre?.revenueAndFinancialExpense < 0
                    : false
                }
                fieldColor="bg-slate-50"
                className="flex-1"
                onSave={(v) => handleSaveField('revenueAndFinancialExpense', v)}
              />
            </AccordionTrigger>
            <AccordionContent className="mt-4 text-xs flex flex-col gap-4 py-0">
              <EditableGroup
                items={[
                  {
                    label: 'Receita financeira',
                    value: dre?.financialRevenue || 0,
                    isNegative:
                      dre?.financialRevenue && dre?.financialRevenue < 0
                        ? true
                        : false,
                    onSave: (v) => handleSaveField('financialRevenue', v),
                  },
                  {
                    label: 'Estorno',
                    value: dre?.reversal || 0,
                    isNegative: true,
                    onSave: (v) => handleSaveField('reversal', v),
                  },
                  {
                    label: 'Despesa financeira',
                    value: dre?.financialExpense ?? 0,
                    isNegative: true,
                    onSave: (v) => handleSaveField('financialExpense', v),
                  },
                ]}
              />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
        <hr className="h-0.5 w-full bg-slate-200" />
        <div className="text-base cursor-pointer px-2 py-0 flex items-center justify-between normal-case">
          <span className="flex-1 text-slate-400 font-normal">
            <span className="text-slate-700 font-semibold">Lucro Líquido</span>{' '}
            ― margem de {formatPercent(dre?.netProfitMargin || 0)}
          </span>
          <EditableField
            value={dre?.netProfit || 0}
            fieldColor="bg-slate-50"
            className="flex-1"
            onSave={(v) => handleSaveField('netProfit', v)}
          />
        </div>
        <hr className="h-0.5 w-full bg-slate-200" />
        <div className="text-base font-semibold cursor-pointer px-2 py-0 flex items-center justify-between normal-case">
          <span className="flex-1">(-) Participações no Lucro</span>
          <EditableField
            value={dre?.profitSharing || 0}
            isNegative
            fieldColor="bg-slate-50"
            className="flex-1"
            onSave={(v) => handleSaveField('profitSharing', v)}
          />
        </div>
        <hr className="h-0.5 w-full bg-slate-200" />
        <div className="text-base cursor-pointer px-2 py-0 flex items-center justify-between normal-case">
          <span className="flex-1 text-slate-400 font-normal">
            <span className="text-slate-700 font-semibold">
              Lucro Líquido após Participações
            </span>{' '}
            ― margem de {formatPercent(dre?.netProfitAfterSharingMargin || 0)}
          </span>
          <EditableField
            value={dre?.netProfitAfterSharing || 0}
            fieldColor="bg-slate-50"
            className="flex-1"
            onSave={(v) => handleSaveField('netProfitAfterSharing', v)}
          />
        </div>
        <div className="flex justify-end gap-3">
          <Button
            className="bg-slate-200 text-slate-700 hover:bg-slate-300 cursor-pointer"
            onClick={() => {
              onBack();
            }}
          >
            Voltar
          </Button>
          <Button
            className="bg-purple-500 hover:bg-purple-600 cursor-pointer"
            onClick={handleSaveChanges}
          >
            <Check />
            Salvar Alterações
          </Button>
        </div>
      </div>
    </div>
  );
};
