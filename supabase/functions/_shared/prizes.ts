import type { PrizeKey } from './types.ts';

export interface PrizeConfig {
  key: PrizeKey;
  label: string;
  amount: number;
  amountLabel: string;
  suffixLength: number;
}

/** Thứ tự ưu tiên: index 0 = cao nhất */
export const PRIZE_ORDER: PrizeKey[] = [
  'giai_dac_biet',
  'giai_nhat',
  'giai_nhi',
  'giai_ba',
  'giai_tu',
  'giai_nam',
  'giai_sau',
  'giai_bay',
  'giai_tam',
];

export const PRIZE_CONFIG: Record<PrizeKey, Omit<PrizeConfig, 'key'>> = {
  giai_tam: { label: 'Giải tám', amount: 100_000, amountLabel: '100 nghìn', suffixLength: 2 },
  giai_bay: { label: 'Giải bảy', amount: 200_000, amountLabel: '200 nghìn', suffixLength: 3 },
  giai_sau: { label: 'Giải sáu', amount: 400_000, amountLabel: '400 nghìn', suffixLength: 4 },
  giai_nam: { label: 'Giải năm', amount: 1_000_000, amountLabel: '1 triệu', suffixLength: 4 },
  giai_tu: { label: 'Giải tư', amount: 3_000_000, amountLabel: '3 triệu', suffixLength: 5 },
  giai_ba: { label: 'Giải ba', amount: 10_000_000, amountLabel: '10 triệu', suffixLength: 5 },
  giai_nhi: { label: 'Giải nhì', amount: 15_000_000, amountLabel: '15 triệu', suffixLength: 5 },
  giai_nhat: { label: 'Giải nhất', amount: 30_000_000, amountLabel: '30 triệu', suffixLength: 5 },
  giai_dac_biet: {
    label: 'Giải đặc biệt',
    amount: 2_000_000_000,
    amountLabel: '2 tỷ',
    suffixLength: 6,
  },
};

export function getPrizeInfo(key: PrizeKey) {
  const config = PRIZE_CONFIG[key];
  return {
    prize: key,
    prize_label: config.label,
    prize_amount: config.amount,
    prize_amount_label: config.amountLabel,
  };
}
