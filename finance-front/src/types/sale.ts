import { Platform } from './platform';

export type Sale = {
  id: number;

  transactionId: string;
  product?: string;
  status: string;
  platformId: number;
  createdAt: string;
  platform: Platform;

  customerName?: string;
  customerDoc?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerCEP?: string;
  customerAddress?: string;
  customerNumber?: string;
  customerAddressComplement?: string;
  customerNeighbourhood?: string;
  customerCity?: string;
  customerState?: string;
  customerCountry?: string;

  saleValue: number;
  feesValue: number;
  producerComission: number;
  coProducerComission: number;
  affiliatedComission: number;
  returnedValue: number;
  netValue: number;

  utm_source?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  src?: string;
};
