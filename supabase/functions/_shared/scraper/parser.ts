import type { ParseResult, PrizeNumbers } from '../types.ts';

const EMPTY_PLACEHOLDERS = new Set(['', '-', '—', '...', '…']);

function emptyPrizes(): PrizeNumbers {
  return {
    giai_tam: [],
    giai_bay: [],
    giai_sau: [],
    giai_nam: [],
    giai_tu: [],
    giai_ba: [],
    giai_nhi: [],
    giai_nhat: [],
    giai_dac_biet: [],
  };
}

/** Kiểm tra mọi giải đã có số hợp lệ */
export function isPrizesComplete(prizes: PrizeNumbers): boolean {
  for (const numbers of Object.values(prizes)) {
    if (numbers.length === 0) return false;
    if (numbers.some((n) => EMPTY_PLACEHOLDERS.has(n.trim()))) return false;
  }
  return true;
}

/**
 * Parse HTML minhngoc → prizes cho một tỉnh + ngày.
 * TODO: implement selector logic; viết test với __fixtures__ trước.
 */
export function parseMinhngocHtml(_html: string, _expectedDate: string): ParseResult {
  const prizes = emptyPrizes();
  return { complete: false, prizes };
}
