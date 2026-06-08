import { getPrizeInfo, PRIZE_ORDER, PRIZE_CONFIG } from './prizes.ts';
import type { PrizeNumbers, WinInfo } from './types.ts';

function ticketSuffix(ticket: string, length: number): string {
  return ticket.slice(-length);
}

/**
 * So vé khớp đuôi — dò như vé thật.
 * Trả giải cao nhất nếu trúng nhiều giải.
 */
export function matchTicket(prizes: PrizeNumbers, ticket: string): WinInfo | null {
  for (const prizeKey of PRIZE_ORDER) {
    const { suffixLength } = PRIZE_CONFIG[prizeKey];
    const suffix = ticketSuffix(ticket, suffixLength);
    const numbers = prizes[prizeKey];

    if (numbers.some((n) => n === suffix || n.padStart(suffixLength, '0') === suffix)) {
      return getPrizeInfo(prizeKey);
    }
  }

  return null;
}
