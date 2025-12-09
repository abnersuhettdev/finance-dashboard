import { parse as csvParse } from 'csv-parse/sync';
import { XMLParser } from 'fast-xml-parser';
import * as XLSX from 'xlsx';

/** CSV */
export const parseCsv = (buffer: Buffer) => {
  const text = buffer.toString('utf8');
  const rows: any[] = csvParse(text, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    relax_quotes: true,
  });

  return rows.map((row) => {
    const normalized: Record<string, any> = {};
    for (const key in row) {
      const cleanKey = key
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/["']/g, '')
        .trim();

      normalized[cleanKey] = row[key];
    }

    let dateStr = normalized['date'] || normalized['data'] || '';
    const date = parseDateString(dateStr);

    let value = normalized['valor'] || normalized['value'] || 0;
    if (typeof value === 'string')
      value = parseFloat(value.replace(/\./g, '').replace(',', '.'));

    return {
      date,
      description: normalized['descricao'] || normalized['description'] || '',
      value,
    };
  });
};

/** XLSX */
export const parseXlsx = (buffer: Buffer) => {
  const workbook = XLSX.read(buffer, { type: 'buffer', raw: true });
  const parsedData: any[] = [];

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json<any>(sheet, {
      defval: '',
      header: 1,
      raw: false,
    });

    if (
      sheetName.includes('Transações') ||
      sheetName.includes('cartão') ||
      data.some((row: any[]) =>
        row.some(
          (cell: any) =>
            typeof cell === 'string' &&
            (cell.includes('Data de realização') || cell.includes('Observação'))
        )
      )
    ) {
      const transactions = parseCardTransactions(data);
      parsedData.push(...transactions);
    } else if (
      sheetName.includes('Extrato') ||
      sheetName.includes('Movimentação') ||
      data.some((row: any[]) =>
        row.some(
          (cell: any) =>
            typeof cell === 'string' &&
            (cell.includes('Data hora') ||
              cell.includes('Histórico') ||
              cell.includes('Crédito R$') ||
              cell.includes('Débito R$'))
        )
      )
    ) {
      const statements = parseBankStatement(data);
      parsedData.push(...statements);
    } else {
      const generic = parseGenericFormat(data);
      parsedData.push(...generic);
    }
  }

  return parsedData;
};

function parseBrazilianCurrency(value: any): number {
  if (!value && value !== 0) return 0;

  if (typeof value === 'number') {
    return value;
  }

  const str = value.toString().trim();

  if (!str) return 0;

  if (str.includes(',') && !str.includes('.')) {
    const cleaned = str.replace(',', '.');
    const result = parseFloat(cleaned) || 0;

    return result;
  }

  if (str.includes('.') && str.includes(',')) {
    const withoutDots = str.replace(/\./g, '');
    const withDotDecimal = withoutDots.replace(',', '.');
    const result = parseFloat(withDotDecimal) || 0;

    return result;
  }

  if (str.includes('.') && !str.includes(',')) {
    const result = parseFloat(str) || 0;
    return result;
  }

  const result = parseFloat(str.replace(/\./g, '')) || 0;
  return result;
}

const parseBankStatement = (data: any[][]) => {
  const transactions: any[] = [];

  let headerRowIndex = -1;
  for (let i = 0; i < Math.min(20, data.length); i++) {
    if (
      data[i].includes('Data hora') ||
      data[i].includes('Histórico') ||
      data[i].some(
        (cell: string) =>
          cell && (cell.includes('Crédito R$') || cell.includes('Débito R$'))
      )
    ) {
      headerRowIndex = i;
      break;
    }
  }

  if (headerRowIndex === -1) {
    return transactions;
  }

  const headers = data[headerRowIndex].map((h: string) =>
    h ? h.toString().toLowerCase().trim() : ''
  );

  for (let i = headerRowIndex + 1; i < data.length; i++) {
    const row = data[i];
    if (
      !row ||
      row.length === 0 ||
      !row.some((cell) => cell && cell.toString().trim())
    )
      continue;

    const rowData: any = {};
    headers.forEach((header: string, index: number) => {
      if (header && row[index] !== undefined) {
        rowData[header] = row[index];
      }
    });

    const dateTimeStr = rowData['data hora'] || rowData['data'] || '';
    const description =
      rowData['histórico'] ||
      rowData['descrição'] ||
      rowData['observação'] ||
      '';
    const creditStr = rowData['crédito r$'] || rowData['crédito'] || '0';
    const debitStr = rowData['débito r$'] || rowData['débito'] || '0';

    let amount = 0;

    if (creditStr && creditStr.toString().trim()) {
      const creditValue = parseBrazilianCurrency(creditStr);
      if (creditValue > 0) {
        amount = creditValue;
      }
    }

    if (debitStr && debitStr.toString().trim() && amount === 0) {
      const debitValue = parseBrazilianCurrency(debitStr);
      if (debitValue > 0) {
        amount = -debitValue;
      }
    }

    const date = parseDateString(dateTimeStr);

    if (date && amount !== 0) {
      const cleanDescription = description.toString().trim();

      if (
        cleanDescription !== 'Transferência de limite' ||
        cleanDescription !== 'Resgate de limite'
      ) {
        transactions.push({
          date,
          description: cleanDescription,
          value: amount,
          type: 'bank_statement',
          rawData: rowData,
        });
      }
    }
  }

  return transactions;
};

const parseCardTransactions = (data: any[][]) => {
  const transactions: any[] = [];

  let headerRowIndex = -1;
  for (let i = 0; i < Math.min(20, data.length); i++) {
    if (
      data[i].includes('Data de realização da transação') ||
      data[i].includes('Observação') ||
      data[i].includes('Estabelecimento') ||
      data[i].some((cell: string) => cell && cell.includes('Saída'))
    ) {
      headerRowIndex = i;
      break;
    }
  }

  if (headerRowIndex === -1) {
    return transactions;
  }

  const headers = data[headerRowIndex].map((h: string) =>
    h ? h.toString().toLowerCase().trim() : ''
  );

  for (let i = headerRowIndex + 1; i < data.length; i++) {
    const row = data[i];
    if (
      !row ||
      row.length === 0 ||
      !row.some((cell) => cell && cell.toString().trim())
    )
      continue;

    const rowData: any = {};
    headers.forEach((header: string, index: number) => {
      if (header && row[index] !== undefined) {
        rowData[header] = row[index];
      }
    });

    const dateStr =
      rowData['data de realização da transação'] || rowData['data'];
    const description =
      rowData['estabelecimento'] ||
      rowData['observação'] ||
      rowData['descrição'] ||
      '';
    const amountStr =
      rowData['saída'] || rowData['valor'] || rowData['débito'] || '0';

    let amount = parseBrazilianCurrency(amountStr);

    if (amount >= 0) continue;

    const date = parseDateString(dateStr);

    if (date && amount !== 0) {
      const cleanDescription = description.toString().trim();
      if (
        cleanDescription !== 'Transferência de limite' ||
        cleanDescription !== 'Resgate de limite'
      ) {
        transactions.push({
          date,
          description: cleanDescription,
          value: amount,
          type: 'card_transaction',
          rawData: rowData,
        });
      }
    }
  }

  return transactions;
};

const parseGenericFormat = (data: any[][]) => {
  const transactions: any[] = [];

  let headerRowIndex = -1;
  for (let i = 0; i < Math.min(10, data.length); i++) {
    const row = data[i];
    if (
      row &&
      row.some(
        (cell: any) =>
          typeof cell === 'string' &&
          (cell.toLowerCase().includes('data') ||
            cell.toLowerCase().includes('valor') ||
            cell.toLowerCase().includes('descrição'))
      )
    ) {
      headerRowIndex = i;
      break;
    }
  }

  if (headerRowIndex === -1) return transactions;

  const headers = data[headerRowIndex].map((h: string) =>
    h ? h.toString().toLowerCase().trim() : ''
  );

  for (let i = headerRowIndex + 1; i < data.length; i++) {
    const row = data[i];
    if (!row || row.length === 0) continue;

    const rowData: any = {};
    headers.forEach((header: string, index: number) => {
      if (header && row[index] !== undefined) {
        rowData[header] = row[index];
      }
    });

    const dateStr = rowData['data'] || rowData['date'] || '';
    const description =
      rowData['descrição'] ||
      rowData['descricao'] ||
      rowData['description'] ||
      '';
    const amountStr = rowData['valor'] || rowData['value'] || '0';

    let amount = parseBrazilianCurrency(amountStr);

    const date = parseDateString(dateStr);

    if (date && amount !== 0) {
      const cleanDescription = description.toString().trim();
      if (
        cleanDescription !== 'Transferência de limite' ||
        cleanDescription !== 'Resgate de limite'
      ) {
        transactions.push({
          date,
          description: cleanDescription,
          value: amount,
          type: 'generic',
          rawData: rowData,
        });
      }
    }
  }

  return transactions;
};

function parseDateString(dateStr: string | Date): Date | null {
  if (!dateStr) return null;

  if (dateStr instanceof Date) {
    return isNaN(dateStr.getTime()) ? null : dateStr;
  }

  const str = dateStr.toString().trim();

  const dateTimeMatch = str.match(
    /(\d{1,2})\/(\d{1,2})\/(\d{4})[\sT](\d{1,2}):(\d{1,2}):(\d{1,2})/
  );
  if (dateTimeMatch) {
    const [, day, month, year, hours, minutes, seconds] = dateTimeMatch;
    const date = new Date(
      parseInt(year),
      parseInt(month) - 1,
      parseInt(day),
      parseInt(hours),
      parseInt(minutes),
      parseInt(seconds)
    );
    return isNaN(date.getTime()) ? null : date;
  }

  const dateTimeShortMatch = str.match(
    /(\d{1,2})\/(\d{1,2})\/(\d{4})[\sT](\d{1,2}):(\d{1,2})/
  );
  if (dateTimeShortMatch) {
    const [, day, month, year, hours, minutes] = dateTimeShortMatch;
    const date = new Date(
      parseInt(year),
      parseInt(month) - 1,
      parseInt(day),
      parseInt(hours),
      parseInt(minutes)
    );
    return isNaN(date.getTime()) ? null : date;
  }

  const dateMatch = str.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (dateMatch) {
    const [, day, month, year] = dateMatch;
    const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    return isNaN(date.getTime()) ? null : date;
  }

  const directDate = new Date(str);
  return isNaN(directDate.getTime()) ? null : directDate;
}

export const parseOfxOrOfc = (buffer: Buffer) => {
  const content = buffer.toString('utf8');

  const ofxStart = content.indexOf('<OFX>');
  if (ofxStart === -1) return [];

  const ofxBody = content.slice(ofxStart);

  const sanitized = ofxBody.replace(
    /<(\w+)>([^\n<]+)/g,
    (_, tag, value) => `<${tag}>${value.replace(/\[.*\]/, '')}</${tag}>`
  );

  const parser = new XMLParser({ ignoreAttributes: false });
  const json = parser.parse(sanitized);

  const bankTx =
    json?.OFX?.BANKMSGSRSV1?.STMTTRNRS?.STMTRS?.BANKTRANLIST?.STMTTRN || [];
  const ccTx =
    json?.OFX?.CREDITCARDMSGSRSV1?.CCSTMTTRNRS?.CCSTMTRS?.BANKTRANLIST
      ?.STMTTRN || [];

  const transactions = [...bankTx, ...ccTx];

  return transactions
    .map((tx: any) => ({
      date: formatOfxDate(tx.DTPOSTED),
      description: tx.MEMO || tx.NAME || '',
      value: parseFloat(tx.TRNAMT || '0'),
    }))
    .filter(
      (tx) =>
        tx.description !== 'Transferência de limite' ||
        tx.description !== 'Resgate de limite'
    );
};

function formatOfxDate(ofxDate: string | number): Date | null {
  if (!ofxDate) return null;

  const str = String(ofxDate).padEnd(14, '0');
  const year = parseInt(str.slice(0, 4), 10);
  const month = parseInt(str.slice(4, 6), 10) - 1;
  const day = parseInt(str.slice(6, 8), 10);
  const hour = parseInt(str.slice(8, 10), 10);
  const minute = parseInt(str.slice(10, 12), 10);

  if ([year, month, day, hour, minute].some(isNaN)) return null;

  return new Date(year, month, day, hour, minute);
}
