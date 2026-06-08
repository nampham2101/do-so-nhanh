import type { CheckTicketRequest } from './types.ts';

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TICKET_RE = /^\d{6}$/;
const TZ = 'Asia/Ho_Chi_Minh';

export type ValidationResult =
  | { ok: true; data: CheckTicketRequest }
  | { ok: false; message: string };

function todayInVietnam(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date());
}

export function validateCheckTicketRequest(
  body: unknown,
  knownProvinces: ReadonlySet<string>,
): ValidationResult {
  if (!body || typeof body !== 'object') {
    return { ok: false, message: 'Body không hợp lệ' };
  }

  const { province, date, ticket } = body as Record<string, unknown>;

  if (typeof province !== 'string' || !province.trim()) {
    return { ok: false, message: 'Thiếu hoặc sai tỉnh' };
  }

  const slug = province.trim().toLowerCase();
  if (!knownProvinces.has(slug)) {
    return { ok: false, message: 'Tỉnh không được hỗ trợ' };
  }

  if (typeof date !== 'string' || !DATE_RE.test(date)) {
    return { ok: false, message: 'Ngày phải có định dạng YYYY-MM-DD' };
  }

  const parsed = new Date(`${date}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { ok: false, message: 'Ngày không hợp lệ' };
  }

  if (date > todayInVietnam()) {
    return { ok: false, message: 'Ngày trên vé không hợp lệ hoặc chưa đến ngày quay' };
  }

  if (typeof ticket !== 'string' || !TICKET_RE.test(ticket)) {
    return { ok: false, message: 'Vé phải đúng 6 chữ số' };
  }

  return {
    ok: true,
    data: { province: slug, date, ticket },
  };
}

export function isInvalidDateError(message: string): boolean {
  return message.includes('chưa đến ngày quay') || message.includes('Ngày không hợp lệ');
}
