/* eslint-disable prefer-const */
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

export function formatMoney(value: number): string {
  let [intPart, decPart = ''] = value.toString().split('.');

  decPart = decPart.padEnd(2, '0').slice(0, 2);

  const intFormatted = new Intl.NumberFormat('pt-BR').format(Number(intPart));

  let formatted = `R$ ${intFormatted},${decPart}`;

  if (formatted.startsWith('-')) {
    formatted = formatted.replace('-', '- ');
  }

  return formatted;
}

export function formatPercent(value: number): string {
  return (
    new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value) + '%'
  );
}

export const formatDateTime = (
  date: string | Date,
  useSaoPauloTimezone: boolean = false
) => {
  if (useSaoPauloTimezone) {
    const d = new Date(date);

    const formatter = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const parts = formatter.formatToParts(d);
    const day = parts.find((p) => p.type === 'day')?.value;
    const month = parts.find((p) => p.type === 'month')?.value;
    const year = parts.find((p) => p.type === 'year')?.value;
    const hour = parts.find((p) => p.type === 'hour')?.value;
    const minute = parts.find((p) => p.type === 'minute')?.value;

    return `${day}/${month}/${year} ${hour}:${minute}`;
  }

  const iso = typeof date === 'string' ? date : date.toISOString();

  const [fullDate, fullTime] = iso.split('T');
  const [year, month, day] = fullDate.split('-');

  const [time] = fullTime.split('.');
  const [hour, minute] = time.split(':');

  return `${day}/${month}/${year} ${hour}:${minute}`;
};

export const formatDate = (date: string | Date) => {
  const d = new Date(date);
  return d.toLocaleDateString('pt-BR');
};

export function formatMonthYearString(year: number, month: number) {
  const date = new Date(year, month - 1, 1);
  const monthName = format(date, 'MMMM', { locale: ptBR });
  const capitalizedMonth =
    monthName.charAt(0).toUpperCase() + monthName.slice(1);
  return `${capitalizedMonth}/${year}`;
}

export function formatPhoneNumber(raw?: string): string {
  if (!raw) return 'Não informado';

  try {
    const cleaned = raw.replace(/[^\d+]/g, '');

    const phone = parsePhoneNumberFromString(cleaned);

    if (!phone) return cleaned;

    if (phone.country === 'BR') {
      return '+55 ' + phone.formatNational();
    }

    return phone.formatInternational();
  } catch (error) {
    console.error('Erro ao formatar número:', error);
    return raw;
  }
}

export function formatPostalCode(raw?: string, country?: string): string {
  if (!raw) return 'Não informado';

  const clean = raw.replace(/\s+/g, '').replace(/[^\dA-Za-z-]/g, '');
  const countryCode = country?.toUpperCase() ?? 'BR';

  if (countryCode === 'BR') {
    const digits = clean.replace(/\D/g, '');
    if (digits.length === 8) {
      return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    }
    return digits;
  }

  if (countryCode === 'US') {
    const digits = clean.replace(/\D/g, '');
    if (digits.length === 9) {
      return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    }
    if (digits.length === 5) {
      return digits;
    }
    return clean;
  }

  return clean.toUpperCase();
}
