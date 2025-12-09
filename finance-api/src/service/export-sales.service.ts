import { Platform, Sales } from '@prisma/client';
import ExcelJS from 'exceljs';
import z from 'zod';
import { prisma } from '../lib/prisma.client';
import { exportSalesQuerySchema } from '../validator/sales';

type SalesExportQuery = z.infer<typeof exportSalesQuerySchema>;

export function buildSalesWhere({
  fromDate,
  toDate,
  platforms,
  status,
}: SalesExportQuery) {
  const where: any = {};

  if (fromDate || toDate) {
    where.createdAt = {};
    if (fromDate) where.createdAt.gte = new Date(fromDate);
    if (toDate) where.createdAt.lte = new Date(toDate);
  }

  if (platforms?.length) {
    where.platformId = { in: platforms };
  }

  if (status?.length) {
    where.status = { in: status };
  }

  return where;
}

function mapSaleToRow(sale: {
  id: number;
  transactionId: string;
  createdAt: Date;
  platform?: { label?: string | null } | null;
  status: string;
  product?: string | null;
  customerName?: string | null;
  customerDoc?: string | null;
  customerEmail?: string | null;
  customerPhone?: string | null;
  customerCEP?: string | null;
  customerAddress?: string | null;
  customerNumber?: string | null;
  customerAddressComplement?: string | null;
  customerNeighbourhood?: string | null;
  customerCity?: string | null;
  customerState?: string | null;
  customerCountry?: string | null;
  saleValue: number;
  producerComission: number;
  coProducerComission: number;
  affiliatedComission: number;
  feesValue: number;
  netValue: number;
  utm_source?: string | null;
  utm_campaign?: string | null;
  utm_term?: string | null;
  utm_content?: string | null;
  src?: string | null;
  productsAmount?: number | null;
}) {
  return {
    data: sale.createdAt,
    transacao: sale.transactionId,
    plataforma: sale.platform?.label ?? '',
    status:
      sale.status === 'PAID'
        ? 'Pago'
        : sale.status === 'REIMBURSED'
        ? 'Reembolsado'
        : 'Chargeback',
    nome: sale.customerName ?? '',
    documento: sale.customerDoc ?? '',
    email: sale.customerEmail ?? '',
    telefone: sale.customerPhone ?? '',
    cep: sale.customerCEP ?? '',
    endereco: sale.customerAddress ?? '',
    numero: sale.customerNumber ?? '',
    complemento: sale.customerAddressComplement ?? '',
    bairro: sale.customerNeighbourhood ?? '',
    cidade: sale.customerCity ?? '',
    estado: sale.customerState ?? '',
    pais: sale.customerCountry ?? '',
    produto: sale.product ?? '',
    qtdProdutos: sale.productsAmount ?? '',
    valorBruto: sale.saleValue ?? 0,
    comissaoProdutor: sale.producerComission ?? 0,
    comissaoCoprodutor: sale.coProducerComission ?? 0,
    comissaoAfiliado: sale.affiliatedComission ?? 0,
    taxas: sale.feesValue ?? 0,
    valorLiquido: sale.netValue ?? 0,
    utm_source: sale.utm_source ?? '',
    utm_campaign: sale.utm_campaign ?? '',
    utm_term: sale.utm_term ?? '',
    utm_content: sale.utm_content ?? '',
    src: sale.src ?? '',
  };
}

export const DEFAULT_COLUMNS: Partial<ExcelJS.Column>[] = [
  {
    header: 'Data',
    key: 'data',
    width: 20,
    style: { numFmt: 'yyyy-mm-dd hh:mm' },
  },
  { header: 'Transação', key: 'transacao', width: 24 },
  { header: 'Plataforma', key: 'plataforma', width: 18 },
  { header: 'Status', key: 'status', width: 16 },
  { header: 'Nome', key: 'nome', width: 24 },
  { header: 'Documento', key: 'documento', width: 20 },
  { header: 'Email', key: 'email', width: 28 },
  { header: 'Telefone', key: 'telefone', width: 18 },
  { header: 'CEP', key: 'cep', width: 12 },
  { header: 'Endereço', key: 'endereco', width: 28 },
  { header: 'Número', key: 'numero', width: 10 },
  { header: 'Complemento', key: 'complemento', width: 20 },
  { header: 'Bairro', key: 'bairro', width: 18 },
  { header: 'Cidade', key: 'cidade', width: 18 },
  { header: 'Estado', key: 'estado', width: 10 },
  { header: 'País', key: 'pais', width: 14 },
  { header: 'Produto', key: 'produto', width: 24 },
  { header: 'Qtd de Produtos', key: 'qtdProdutos', width: 16 },
  {
    header: 'Valor Bruto',
    key: 'valorBruto',
    width: 14,
    style: { numFmt: '"R$"#,##0.00' },
  },
  {
    header: 'Comissão Produtor',
    key: 'comissaoProdutor',
    width: 18,
    style: { numFmt: '"R$"#,##0.00' },
  },
  {
    header: 'Comissão Coprodutor',
    key: 'comissaoCoprodutor',
    width: 18,
    style: { numFmt: '"R$"#,##0.00' },
  },
  {
    header: 'Comissão Afiliado',
    key: 'comissaoAfiliado',
    width: 18,
    style: { numFmt: '"R$"#,##0.00' },
  },
  {
    header: 'Taxas',
    key: 'taxas',
    width: 14,
    style: { numFmt: '"R$"#,##0.00' },
  },
  {
    header: 'Valor Líquido',
    key: 'valorLiquido',
    width: 16,
    style: { numFmt: '"R$"#,##0.00' },
  },
  { header: 'utm_source', key: 'utm_source', width: 18 },
  { header: 'utm_campaign', key: 'utm_campaign', width: 18 },
  { header: 'utm_term', key: 'utm_term', width: 18 },
  { header: 'utm_content', key: 'utm_content', width: 18 },
  { header: 'src', key: 'src', width: 14 },
];

export async function streamAllSalesToWorksheet(
  worksheet: ExcelJS.Worksheet,
  where: any,
  batchSize = 5000
) {
  let lastId: number | null = null;

  for (;;) {
    const batch: (Sales & { platform: Platform | null })[] =
      await prisma.sales.findMany({
        where,
        include: { platform: true },
        orderBy: { id: 'asc' },
        take: batchSize,
        ...(lastId
          ? {
              cursor: { id: lastId },
              skip: 1,
            }
          : {}),
      });

    if (batch.length === 0) break;

    for (const sale of batch) {
      const row = worksheet.addRow(mapSaleToRow(sale));
      (row as any).commit?.(); // commit só existe no streaming writer
    }

    lastId = batch[batch.length - 1].id;
    if (batch.length < batchSize) break;
  }
}
