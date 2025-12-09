export function extractTransactionId(
  platformKey: string,
  payload: any
): string | undefined {
  try {
    switch (platformKey) {
      case 'disrupty':
        return payload?.transaction?.id;
      case 'cartpandaProducer':
      case 'cartpandaAffiliate':
        return 'id' + payload?.order_id;
      case 'perfectPay':
        return 'id' + payload?.code;
      default:
        return undefined;
    }
  } catch {
    return undefined;
  }
}
