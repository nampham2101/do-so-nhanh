/** API status values — see docs/API.md */
export type CheckStatus =
  | 'win'
  | 'lose'
  | 'drawing'
  | 'pending'
  | 'not_scheduled'
  | 'not_found'
  | 'invalid_date'
  | 'error';

export type PrizeKey =
  | 'giai_tam'
  | 'giai_bay'
  | 'giai_sau'
  | 'giai_nam'
  | 'giai_tu'
  | 'giai_ba'
  | 'giai_nhi'
  | 'giai_nhat'
  | 'giai_dac_biet';

export interface CheckTicketRequest {
  province: string;
  date: string;
  ticket: string;
}

export interface PrizeNumbers {
  giai_tam: string[];
  giai_bay: string[];
  giai_sau: string[];
  giai_nam: string[];
  giai_tu: string[];
  giai_ba: string[];
  giai_nhi: string[];
  giai_nhat: string[];
  giai_dac_biet: string[];
}

export interface WinInfo {
  prize: PrizeKey;
  prize_label: string;
  prize_amount: number;
  prize_amount_label: string;
}

export interface CheckTicketResponse {
  status: CheckStatus;
  province?: string;
  province_label?: string;
  date?: string;
  ticket?: string;
  prize?: PrizeKey;
  prize_label?: string;
  prize_amount?: number;
  prize_amount_label?: string;
  message?: string;
  retry_after_seconds?: number;
}

export interface CachedLotteryResult {
  province_slug: string;
  draw_date: string;
  prizes: PrizeNumbers;
  source_url: string | null;
  scraped_at: string;
}

export interface ParseResult {
  complete: boolean;
  prizes?: PrizeNumbers;
  drawDate?: string;
}
