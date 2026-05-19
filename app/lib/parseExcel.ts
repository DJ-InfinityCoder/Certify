import * as XLSX from 'xlsx';

export async function parseExcel(file: File): Promise<Record<string, string>[]> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];

  // Convert to JSON — header row becomes keys
  const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
    defval: '',
  });

  // Normalize all values to strings
  return raw.map((row) => {
    const normalized: Record<string, string> = {};
    for (const [key, value] of Object.entries(row)) {
      normalized[key] = String(value ?? '').trim();
    }
    return normalized;
  });
}

export function getColumnHeaders(data: Record<string, string>[]): string[] {
  if (data.length === 0) return [];
  return Object.keys(data[0]);
}

export function generateCertificateId(
  format: string,
  serialNumber: number,
  padLength: number = 4
): string {
  const padded = String(serialNumber).padStart(padLength, '0');
  return format.replace('{SRNO}', padded);
}
