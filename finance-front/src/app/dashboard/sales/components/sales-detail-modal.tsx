import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  formatDateTime,
  formatMoney,
  formatPhoneNumber,
  formatPostalCode,
} from '@/lib/formatters';
import { getSaleById } from '@/services/sales.service';
import { Sale } from '@/types/sale';
import { Loader } from 'lucide-react';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface ISalesDetailModal {
  id?: number;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
}

export const SalesDetailModal = ({ id, open, setOpen }: ISalesDetailModal) => {
  const [sale, setSale] = useState<Sale | undefined>();
  const [loading, setLoading] = useState<boolean>(false);

  const getData = async () => {
    setLoading(true);
    try {
      const result = await getSaleById(id!);
      setSale(result.sale);
    } catch (err) {
      console.error(err);
      toast.error('Erro ao buscar venda');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      if (id) {
        getData();
      }
    }
  }, [id, open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[80vh] overflow-y-auto">
        <div className="relative">
          {loading && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70">
              <Loader className="w-16 h-16 animate-spin text-purple-500" />
            </div>
          )}
          <DialogHeader>
            <DialogTitle className="text-slate-700">
              Venda #{sale?.transactionId}
            </DialogTitle>
          </DialogHeader>

          <div
            className={`mt-4 bg-slate-100 text-xs text-slate-700 border border-slate-300 rounded-md flex flex-col `}
          >
            <div className={'flex font-semibold rounded-md'}>
              <div
                className={`flex-1 p-2 bg-slate-200 rounded-l-md rounded-b-none`}
              >
                DATA DA VENDA
              </div>
              <div
                className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2`}
              >
                {sale ? formatDateTime(sale.createdAt) : 'Não informado'}
              </div>
            </div>

            <div className={'flex font-semibold  rounded-md'}>
              <div className={`flex-1 p-2 bg-slate-200`}>PLATAFORMA</div>
              <div
                className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2`}
              >
                {sale?.platform.label}
              </div>
            </div>

            <div className={'flex font-semibold  rounded-md'}>
              <div className={`flex-1 p-2 bg-slate-200 `}>STATUS</div>
              <div
                className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2`}
              >
                <Badge
                  className={`${
                    sale?.status === 'PAID'
                      ? 'bg-green-600'
                      : sale?.status === 'REIMBURSED'
                      ? 'bg-amber-500'
                      : 'bg-rose-600'
                  }`}
                >
                  {sale?.status === 'PAID'
                    ? 'Pago'
                    : sale?.status === 'REIMBURSED'
                    ? 'Reembolsado'
                    : 'Chargeback'}
                </Badge>
              </div>
            </div>

            <div className={'flex font-semibold  rounded-md'}>
              <div className={`flex-1 p-2 bg-slate-200 rounded-bl-md`}>
                PRODUTO
              </div>
              <div
                className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                  sale?.product ? '' : 'text-slate-400'
                }`}
              >
                {sale?.product ? sale.product : 'Não informado'}
              </div>
            </div>
          </div>

          <Accordion type="multiple" className="w-full mt-1 text-slate-700">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-base font-semibold cursor-pointer px-2 flex justify-between">
                <span className="flex-1">Dados do Cliente</span>
              </AccordionTrigger>
              <AccordionContent className=" text-xs flex flex-col gap-4 ">
                <div
                  className={` bg-slate-100 border border-slate-300 rounded-md flex flex-col `}
                >
                  <div className={'flex font-semibold rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>NOME</div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.customerName ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale?.customerName
                        ? sale?.customerName
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>DOCUMENTO</div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.customerDoc ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale?.customerDoc ? sale?.customerDoc : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>E-MAIL</div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.customerEmail ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale?.customerEmail
                        ? sale?.customerEmail
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>TELEFONE</div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.customerPhone ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale?.customerPhone
                        ? formatPhoneNumber(
                            sale?.customerPhone.startsWith('+')
                              ? sale?.customerPhone
                              : '+' + sale?.customerPhone
                          )
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>
                      CEP\ZIP CODE
                    </div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.customerCEP ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale?.customerCEP
                        ? formatPostalCode(
                            sale?.customerCEP,
                            sale.customerCountry
                              ? sale.customerCountry
                              : sale.customerPhone?.startsWith('+55')
                              ? 'BR'
                              : undefined
                          )
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>ENDEREÇO</div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.customerAddress ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale?.customerAddress
                        ? sale?.customerAddress
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>NÚMERO</div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.customerNumber ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale?.customerNumber
                        ? sale?.customerNumber
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>COMPLEMENTO</div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.customerAddressComplement ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale?.customerAddressComplement
                        ? sale?.customerAddressComplement
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>BAIRRO</div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.customerNeighbourhood ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale?.customerNeighbourhood
                        ? sale?.customerNeighbourhood
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>CIDADE</div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.customerCity ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale?.customerCity
                        ? sale?.customerCity
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>ESTADO</div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.customerState ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale?.customerState
                        ? sale?.customerState
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200 rounded-bl-md`}>
                      PAÍS
                    </div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.customerCountry ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale?.customerCountry
                        ? sale?.customerCountry
                        : 'Não informado'}
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2">
              <AccordionTrigger className="text-base font-semibold cursor-pointer px-2 flex justify-between">
                <span className="flex-1">Receita</span>
              </AccordionTrigger>
              <AccordionContent className=" text-xs flex flex-col gap-4 ">
                <div
                  className={`bg-slate-100 border border-slate-300 rounded-md flex flex-col `}
                >
                  <div className={'flex font-semibold  rounded-md'}>
                    <div
                      className={`flex-1 p-2 bg-slate-200 rounded-l-md rounded-b-none`}
                    >
                      VALOR BRUTO
                    </div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.saleValue ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale ? formatMoney(sale.saleValue) : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>
                      COMISSÃO PRODUTOR
                    </div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.producerComission ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale
                        ? formatMoney(sale.producerComission)
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>
                      COMISSÃO COPRODUTOR
                    </div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.coProducerComission ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale
                        ? formatMoney(sale.coProducerComission)
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>
                      COMISSÃO AFILIADO
                    </div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.affiliatedComission ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale
                        ? formatMoney(sale.affiliatedComission)
                        : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>TAXAS</div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.feesValue ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale ? formatMoney(sale.feesValue) : 'Não informado'}
                    </div>
                  </div>

                  <div className={'flex font-semibold  rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200 rounded-bl-md`}>
                      VALOR LÍQUIDO
                    </div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.netValue ? '' : 'text-slate-400'
                      }`}
                    >
                      {sale ? formatMoney(sale.netValue) : 'Não informado'}
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3">
              <AccordionTrigger className="text-base font-semibold cursor-pointer px-2 flex justify-between">
                <span className="flex-1">Parâmetros da venda</span>
              </AccordionTrigger>
              <AccordionContent className="text-xs flex flex-col gap-4">
                <div
                  className={`bg-slate-100 border border-slate-300 rounded-md flex flex-col overflow-x-auto`}
                >
                  <div className={'flex font-semibold rounded-md'}>
                    <div
                      className={`flex-1 p-2 bg-slate-200 rounded-l-md rounded-b-none`}
                    >
                      UTM_SOURCE
                    </div>
                    <div
                      className={`flex flex-1 min-w-0 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.utm_source ? '' : 'text-slate-400'
                      }`}
                    >
                      <span className="whitespace-nowrap max-w-52 pr-2">
                        {sale?.utm_source ?? 'Não informado'}
                      </span>
                    </div>
                  </div>

                  <div className={'flex font-semibold rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>
                      UTM_CAMPAIGN
                    </div>
                    <div
                      className={`flex flex-1 min-w-0 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.utm_campaign ? '' : 'text-slate-400'
                      }`}
                    >
                      <span className="whitespace-nowrap max-w-52 pr-2">
                        {sale?.utm_campaign ?? 'Não informado'}
                      </span>
                    </div>
                  </div>

                  <div className={'flex font-semibold rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>UTM_TERM</div>
                    <div
                      className={`flex flex-1 min-w-0 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.utm_term ? '' : 'text-slate-400'
                      }`}
                    >
                      <span className="whitespace-nowrap max-w-52">
                        {sale?.utm_term ?? 'Não informado'}
                      </span>
                    </div>
                  </div>

                  <div className={'flex font-semibold rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200`}>UTM_CONTENT</div>
                    <div
                      className={`flex flex-1 min-w-0 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.utm_content ? '' : 'text-slate-400'
                      }`}
                    >
                      <span className="whitespace-nowrap max-w-52">
                        {sale?.utm_content ?? 'Não informado'}
                      </span>
                    </div>
                  </div>

                  <div className={'flex font-semibold rounded-md'}>
                    <div className={`flex-1 p-2 bg-slate-200 rounded-bl-md`}>
                      SRC
                    </div>
                    <div
                      className={`flex flex-1 bg-slate-100 rounded-r-md items-center pl-2 ${
                        sale?.src ? '' : 'text-slate-400'
                      }`}
                    >
                      <span className="whitespace-nowrap max-w-52">
                        {sale?.src ?? 'Não informado'}
                      </span>
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </DialogContent>
    </Dialog>
  );
};
