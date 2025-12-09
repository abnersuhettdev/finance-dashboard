import { Platform } from '@prisma/client';
import { prisma } from '../lib/prisma.client';
import { calcReleaseAt } from '../utils/dates';
import { createOrUpdateDre } from './dre.service';
import { updateMonthlyOverview } from './overview.service';

interface IGetSalesParams {
  fromDate?: Date;
  toDate?: Date;
  platforms?: number[];
  status?: ('PAID' | 'REIMBURSED' | 'CHARGEBACK')[];
  limit: number;
  offset: number;
}

export const getSales = async ({
  fromDate,
  toDate,
  platforms,
  status,
  limit,
  offset,
}: IGetSalesParams) => {
  const where: any = {};

  if (fromDate || toDate) {
    where.createdAt = {};

    if (fromDate) {
      const start = new Date(fromDate);
      where.createdAt.gte = start;
    }

    if (toDate) {
      const end = new Date(toDate);
      where.createdAt.lte = end;
    }
  }

  if (platforms?.length) {
    where.platformId = { in: platforms };
  }

  if (status?.length) {
    where.status = { in: status };
  }

  const [sales, total] = await Promise.all([
    prisma.sales.findMany({
      where,
      include: { platform: true },
      orderBy: { createdAt: 'desc' },
      skip: offset,
      take: limit,
    }),
    prisma.sales.count({ where }),
  ]);

  return [sales, total];
};

export const getSaleById = async (id: number) => {
  const sale = await prisma.sales.findUnique({
    where: { id },
    include: { platform: true },
  });

  if (!sale) {
    throw new Error('Venda não encontrada');
  }

  return sale;
};

export async function processDisrupty(platform: Platform, payload: any) {
  const transactionStatus = payload.transaction?.status;

  switch (transactionStatus) {
    case 'paid':
      await createDisruptyRecord(platform, payload, 'PAID');
      break;
    case 'refunded':
      await createDisruptyRecord(platform, payload, 'REIMBURSED');
      break;
    case 'chargeback':
      await createDisruptyRecord(platform, payload, 'CHARGEBACK');
      break;
    default:
      console.log(
        `[Disrupty] Evento ignorado com status: ${transactionStatus}`
      );
  }
}

async function createDisruptyRecord(
  platform: Platform,
  payload: any,
  status: 'PAID' | 'REIMBURSED' | 'CHARGEBACK'
) {
  const transaction = payload.transaction;
  const offer = payload.offer;
  const affiliate = payload.affiliate;
  const customer = payload.customer;
  const tracking = payload.tracking;
  const product = payload.offer.title;
  const items = payload.items;

  if (!transaction || !offer) throw new Error('Payload inválido');

  const existingSale = await prisma.sales.findFirst({
    where: { transactionId: transaction.id },
  });

  const saleValue = Number(offer.price) / 100;

  const amount = Number(transaction.amount) / 100;
  const netAmount = Number(transaction.net_amount) / 100;
  const platformFee = amount * 0.0523;
  const totalFees = amount - netAmount;
  const netAfterFees = amount - totalFees;

  let producerComission: number;
  let coProducerComission: number;
  let affiliatedComission: number;

  if (affiliate?.id) {
    const AFFILIATE_PERCENT = 0.2;
    const COPROD_PERCENT = 0.31;

    const base = netAfterFees;

    affiliatedComission = base * AFFILIATE_PERCENT;

    const remainingAfterAffiliate = base - affiliatedComission;

    coProducerComission = remainingAfterAffiliate * COPROD_PERCENT;
    producerComission = base - affiliatedComission - coProducerComission;
  } else {
    producerComission = netAfterFees;
    coProducerComission = 0;
    affiliatedComission = 0;
  }

  const returnedValue = status === 'PAID' ? 0 : netAfterFees;

  const retentionActive = !!platform.retentionActive;
  const days = platform.daysAmount ?? 0;
  const onlyBusiness = !!platform.onlyBusinessDays;

  if (existingSale) {
    if (existingSale.status === status) {
      console.log(
        `[createDisruptyRecord] Transação ${transaction.id} já registrada com status ${status}, nada a fazer.`
      );
      return existingSale;
    }

    const createdAt = existingSale.createdAt;
    const releaseAt = calcReleaseAt(
      createdAt,
      retentionActive,
      days,
      onlyBusiness
    );

    const updated = await prisma.sales.update({
      where: { id: existingSale.id },
      data: {
        status,
        returnedValue,
        retentionActiveAtSale: retentionActive,
        retentionDaysAtSale: days,
        retentionBusinessDaysAtSale: onlyBusiness,
        releaseAt,
      },
    });

    await updateMonthlyOverview(existingSale.createdAt);
    await createOrUpdateDre(
      existingSale.createdAt.getFullYear(),
      existingSale.createdAt.getMonth() + 1
    );

    console.log(
      `[createDisruptyRecord][${status}] Transação ${transaction.id} atualizada (ID: ${updated.id})`
    );
    return updated;
  }

  const rawSaleDate = new Date(payload.created_at);
  const saleDate = rawSaleDate;

  const createdAt = saleDate;
  const releaseAt = calcReleaseAt(
    createdAt,
    retentionActive,
    days,
    onlyBusiness
  );

  const sale = await prisma.sales.create({
    data: {
      transactionId: transaction.id,
      createdAt: saleDate,
      platformId: platform.id,
      status,
      product,
      productsAmount: items.length,

      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      customerDoc: customer.document,
      customerCEP: customer.zip_code,
      customerAddress: customer.street_name,
      customerNumber: customer.number,
      customerAddressComplement: customer.complement,
      customerNeighbourhood: customer.neighborhood,
      customerCity: customer.city,
      customerCountry: customer.country,
      customerState: customer.state,

      saleValue,
      feesValue: totalFees,
      producerComission,
      coProducerComission,
      affiliatedComission,
      netValue: producerComission,
      returnedValue,

      src: tracking.src,
      utm_source: tracking.utm_source,
      utm_campaign: tracking.utm_campaign,
      utm_content: tracking.utm_content,
      utm_term: tracking.utm_term,

      retentionActiveAtSale: retentionActive,
      retentionDaysAtSale: days,
      retentionBusinessDaysAtSale: onlyBusiness,
      releaseAt,
    },
  });

  await updateMonthlyOverview(saleDate);
  await createOrUpdateDre(saleDate.getFullYear(), saleDate.getMonth() + 1);

  console.log(`[createDisruptyRecord][${status}] Registro salvo: ${sale.id}`);

  return sale;
}

export async function processCartpandaAffiliate(
  platform: Platform,
  payload: any
) {
  const {
    order_id,
    total_price,
    amount_net,
    amount_affiliate,
    product_name,
    email,
    fn,
    ln,
    phone_number,
    country,
    src,
    utm_source,
    utm_campaign,
    utm_content,
    utm_term,
  } = payload;

  if (!order_id || !amount_affiliate) {
    throw new Error('[CartpandaAffiliate] Payload inválido');
  }

  const transactionId = String(order_id);
  const saleValue = Number(amount_affiliate);
  const netValue = Number(amount_affiliate);
  const affiliatedComission = Number(amount_affiliate);
  const producerComission = netValue - affiliatedComission;
  const totalFees = saleValue - netValue;

  const status = 'PAID';

  const retentionActive = !!platform.retentionActive;
  const days = platform.daysAmount ?? 0;
  const onlyBusiness = !!platform.onlyBusinessDays;

  const existingSale = await prisma.sales.findFirst({
    where: { transactionId },
  });

  if (existingSale) {
    if (existingSale.status === status) {
      console.log(
        `[CartpandaAffiliate] Transação ${transactionId} já registrada com status ${status}`
      );
      return existingSale;
    }

    const createdAt = existingSale.createdAt;
    const releaseAt = calcReleaseAt(
      createdAt,
      retentionActive,
      days,
      onlyBusiness
    );

    const updated = await prisma.sales.update({
      where: { id: existingSale.id },
      data: {
        status,
        transactionId,
        platformId: platform.id,
        product: product_name,

        customerName: fn + ' ' + ln,
        customerEmail: email,
        customerPhone: phone_number,
        customerCountry: country,

        returnedValue: 0,
        feesValue: totalFees,
        producerComission,
        coProducerComission: 0,
        affiliatedComission,
        netValue: affiliatedComission,
        saleValue,

        src,
        utm_source,
        utm_campaign,
        utm_content,
        utm_term,

        retentionActiveAtSale: retentionActive,
        retentionDaysAtSale: days,
        retentionBusinessDaysAtSale: onlyBusiness,
        releaseAt,
      },
    });

    await updateMonthlyOverview(existingSale.createdAt);
    await createOrUpdateDre(
      existingSale.createdAt.getFullYear(),
      existingSale.createdAt.getMonth() + 1
    );

    console.log(
      `[CartpandaAffiliate][${status}] Transação ${transactionId} atualizada (ID: ${updated.id})`
    );
    return updated;
  }

  const saleDate = new Date();

  const createdAt = saleDate;
  const releaseAt = calcReleaseAt(
    createdAt,
    retentionActive,
    days,
    onlyBusiness
  );

  const sale = await prisma.sales.create({
    data: {
      transactionId,
      createdAt: saleDate,
      platform: { connect: { id: platform.id } },
      product: product_name,
      status,

      customerName: fn + ' ' + ln,
      customerEmail: email,
      customerPhone: phone_number,
      customerCountry: country,

      saleValue,
      feesValue: totalFees,
      producerComission,
      coProducerComission: 0,
      affiliatedComission,
      netValue: affiliatedComission,
      returnedValue: 0,

      src,
      utm_source,
      utm_campaign,
      utm_content,
      utm_term,

      retentionActiveAtSale: retentionActive,
      retentionDaysAtSale: days,
      retentionBusinessDaysAtSale: onlyBusiness,
      releaseAt,
    },
  });

  await updateMonthlyOverview(saleDate);
  await createOrUpdateDre(saleDate.getFullYear(), saleDate.getMonth() + 1);

  console.log(
    `[CartpandaAffiliate][${status}] Registro salvo: ${sale.id} (Transaction: ${transactionId})`
  );

  return sale;
}

export async function processCartpandaProducer(
  platform: Platform,
  payload: any
) {
  // Ainda não implementado
}

function mapPerfectPayStatus(
  saleStatusEnum: any
): 'PAID' | 'REIMBURSED' | 'CHARGEBACK' | null {
  const statusNumber =
    typeof saleStatusEnum === 'string'
      ? parseInt(saleStatusEnum, 10)
      : Number(saleStatusEnum);

  switch (statusNumber) {
    case 2: // approved
    case 8: // authorized
    case 10: // completed
      return 'PAID';
    case 7: // refunded
      return 'REIMBURSED';
    case 9: // charged_back
      return 'CHARGEBACK';
    default:
      return null;
  }
}

export async function processPerfectPay(platform: Platform, payload: any) {
  const status = mapPerfectPayStatus(payload.sale_status_enum);

  if (!status) {
    console.log(
      `[PerfectPay] Evento ignorado com status sale_status_enum=${payload.sale_status_enum}`
    );
    return;
  }

  const transactionId = String(payload.code || '');
  if (!transactionId) {
    throw new Error('[PerfectPay] Payload sem código da venda (code)');
  }

  const saleValue = Number(payload.sale_amount || 0);

  const commissions = Array.isArray(payload.commission)
    ? payload.commission
    : [];

  const sumCommissionByType = (types: number[]) =>
    commissions
      .filter((c: any) =>
        types.includes(Number(c.affiliation_type_enum ?? c.affiliation_type))
      )
      .reduce(
        (acc: number, c: any) => acc + Number(c.commission_amount || 0),
        0
      );

  // affiliation_type_enum:
  // 1 => producer, 2 => co_producer, 5 => affiliate
  const rawProducer = sumCommissionByType([1]);
  const rawCoProd = sumCommissionByType([2]);
  const rawAffiliate = sumCommissionByType([5]);

  const netFromGateway = rawProducer + rawCoProd + rawAffiliate;

  // TAXAS DO GATEWAY = BRUTO - LÍQUIDO
  const feesValue = saleValue - netFromGateway;
  const AFFILIATE_PERCENT = 0.2;
  const COPROD_PERCENT = 0.31;

  const base = netFromGateway;

  const hasAffiliate = rawAffiliate > 0;
  const hasCoProd = rawCoProd > 0;

  let producerComission = 0;
  let coProducerComission = 0;
  let affiliatedComission = 0;

  if (hasAffiliate && hasCoProd) {
    affiliatedComission = base * AFFILIATE_PERCENT;

    const remainingAfterAffiliate = base - affiliatedComission;
    coProducerComission = remainingAfterAffiliate * COPROD_PERCENT;

    producerComission = base - affiliatedComission - coProducerComission;
  } else if (hasAffiliate) {
    affiliatedComission = base * AFFILIATE_PERCENT;
    producerComission = base - affiliatedComission;
  } else if (hasCoProd) {
    coProducerComission = base * COPROD_PERCENT;
    producerComission = base - coProducerComission;
  } else {
    producerComission = base;
  }

  const netValue = producerComission;
  const returnedValue = status === 'PAID' ? 0 : netValue;

  const retentionActive = !!platform.retentionActive;
  const days = platform.daysAmount ?? 0;
  const onlyBusiness = !!platform.onlyBusinessDays;

  const existingSale = await prisma.sales.findFirst({
    where: { transactionId },
  });

  const customer = payload.customer || {};
  const metadata = payload.metadata || {};
  const product = payload.product || {};
  const plan = payload.plan || {};

  if (existingSale) {
    if (existingSale.status === status) {
      console.log(
        `[PerfectPay] Transação ${transactionId} já registrada com status ${status}`
      );
      return existingSale;
    }

    const createdAt = existingSale.createdAt;
    const releaseAt = calcReleaseAt(
      createdAt,
      retentionActive,
      days,
      onlyBusiness
    );

    const updated = await prisma.sales.update({
      where: { id: existingSale.id },
      data: {
        status,
        saleValue: saleValue || existingSale.saleValue,
        feesValue,
        producerComission,
        coProducerComission,
        affiliatedComission,
        netValue,
        returnedValue,
        retentionActiveAtSale: retentionActive,
        retentionDaysAtSale: days,
        retentionBusinessDaysAtSale: onlyBusiness,
        releaseAt,
      },
    });

    await updateMonthlyOverview(existingSale.createdAt);
    await createOrUpdateDre(
      existingSale.createdAt.getFullYear(),
      existingSale.createdAt.getMonth() + 1
    );

    console.log(
      `[PerfectPay][${status}] Transação ${transactionId} atualizada (ID: ${updated.id})`
    );

    return updated;
  }

  // NOVA VENDA
  const rawSaleStr = payload.date_approved || payload.date_created;

  const [datePart, timePart] = rawSaleStr.split(' ');
  const [year, month, day] = datePart.split('-').map(Number);
  const [hour, minute, second] = timePart.split(':').map(Number);

  // interpretar como UTC
  const saleDate = new Date(
    Date.UTC(year, month - 1, day, hour, minute, second)
  );

  const createdAt = saleDate;
  const releaseAt = calcReleaseAt(
    createdAt,
    retentionActive,
    days,
    onlyBusiness
  );

  const sale = await prisma.sales.create({
    data: {
      transactionId,
      createdAt: saleDate,
      platformId: platform.id,
      status,

      product: product.name || plan.name || '',
      productsAmount: Number(plan.quantity || payload.quantity || 1),

      // CUSTOMER
      customerName: customer.full_name,
      customerEmail: customer.email,
      customerPhone: `${customer.phone_area_code || ''}${
        customer.phone_number || ''
      }`,
      customerDoc: customer.identification_number,
      customerCEP: customer.zip_code,
      customerAddress: customer.street_name,
      customerNumber: customer.street_number,
      customerAddressComplement: customer.complement,
      customerNeighbourhood: customer.district,
      customerCity: customer.city,
      customerCountry: customer.country,
      customerState: customer.state,

      // VALORES
      saleValue,
      feesValue,
      producerComission,
      coProducerComission,
      affiliatedComission,
      netValue,
      returnedValue,

      // UTM / METADATA
      src: metadata.src,
      utm_source: metadata.utm_source,
      utm_campaign: metadata.utm_campaign,
      utm_content: metadata.utm_content,
      utm_term: metadata.utm_term,

      // RETENÇÃO
      retentionActiveAtSale: retentionActive,
      retentionDaysAtSale: days,
      retentionBusinessDaysAtSale: onlyBusiness,
      releaseAt,
    },
  });

  await updateMonthlyOverview(saleDate);
  await createOrUpdateDre(saleDate.getFullYear(), saleDate.getMonth() + 1);

  console.log(
    `[PerfectPay][${status}] Registro salvo: ${sale.id} (Transaction: ${transactionId})`
  );

  return sale;
}
